// 문제집 코멘트: 정렬/종류별로 보고, 답글·좋아요·신고
import { useCallback, useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import Chip from '../components/Chip'
import CommentItem from '../components/CommentItem'
import { deleteComment, fetchComments, likeComment, postComment } from '../api/comments'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/CommentsPage.css'

const TABS = [
  { key: 'latest', label: '최신순', sort: 'latest', type: '' },
  { key: 'likes', label: '추천순', sort: 'likes', type: '' },
  { key: 'QUESTION', label: '질문', sort: 'latest', type: 'QUESTION' },
  { key: 'ERROR', label: '오류 제보', sort: 'latest', type: 'ERROR' },
]

function CommentsPage({ onNavigate, params }) {
  const { setId, from, fromParams } = params
  const [tab, setTab] = useState(TABS[0])
  const [items, setItems] = useState(null)
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(
    () => fetchComments(setId, tab)
      .then((res) => { setItems(res); setError('') })
      .catch((err) => setError(describeError(err))),
    [setId, tab],
  )
  useEffect(() => { load() }, [load])

  const run = async (action) => {
    setBusy(true)
    try {
      await action()
      await load()
    } catch (err) {
      setError(describeError(err))
    }
    setBusy(false)
  }

  const submit = (e) => {
    e.preventDefault()
    const content = text.trim()
    if (!content) return
    run(async () => {
      await postComment(setId, { content, type: tab.type || 'GENERAL', parentId: replyTo?.id ?? null })
      setText('')
      setReplyTo(null)
    })
  }

  const actions = {
    onLike: (c) => run(() => likeComment(c.id)),
    onDelete: (c) => window.confirm('코멘트를 삭제할까요?') && run(() => deleteComment(c.id)),
    onReport: (c) => onNavigate('report', {
      targetType: 'COMMENT', targetId: c.id, title: `${c.nickname}님의 코멘트`, setId, back: params,
    }),
  }

  return (
    <div className="screen formScreen commentsPage">
      <div className="commentsHead">
        <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate('setDetail', { setId, from, fromParams })} />
        <h1>코멘트</h1>
      </div>
      <div className="commentsTabs">
        {TABS.map((t) => <Chip key={t.key} selected={tab.key === t.key} onClick={() => setTab(t)}>{t.label}</Chip>)}
      </div>

      {error && <p className="formError" role="alert">{error}</p>}
      {items?.length === 0 && <p className="commentsEmpty">첫 코멘트를 남겨 보세요</p>}
      <ul className="commentsList">
        {items?.map((c) => (
          <li key={c.id}>
            <CommentItem comment={c} {...actions} onReply={setReplyTo} />
            {c.replies.length > 0 && (
              <div className="commentsReplies">
                {c.replies.map((r) => <CommentItem key={r.id} comment={r} {...actions} />)}
              </div>
            )}
          </li>
        ))}
      </ul>

      <form className="commentsForm" onSubmit={submit}>
        {replyTo && (
          <p>{replyTo.nickname}님에게 답글 <button type="button" onClick={() => setReplyTo(null)}>취소</button></p>
        )}
        <div>
          <input className="darkInput" value={text} maxLength={500} placeholder="코멘트를 남겨주세요"
            aria-label="코멘트" onChange={(e) => setText(e.target.value)} />
          <button type="submit" aria-label="등록" disabled={busy || !text.trim()}>↑</button>
        </div>
      </form>
    </div>
  )
}

export default CommentsPage
