// 오답 노트 화면 (마이 > 오답 노트): 문제별 복습 카드
import { useEffect, useState } from 'react'
import MainLayout from '../components/MainLayout'
import BackButton from '../components/BackButton'
import WrongNoteCard from '../components/WrongNoteCard'
import { fetchWrongNotes, fetchWrongNoteSummary, resolveWrongNote, retryWrongNotes } from '../api/study'
import { describeError } from '../api/http'
import { mascotFor } from '../utils/mascot'
import '../styles/WrongNotePage.css'

const PAGE_SIZE = 20

// filter: { kind: 'all' | 'subject' | 'repeated' | 'done', subject }
const query = (filter) => ({
  subject: filter.kind === 'subject' ? filter.subject : '',
  repeated: filter.kind === 'repeated',
  resolved: filter.kind === 'done',
})

function WrongNotePage({ onNavigate }) {
  const [summary, setSummary] = useState(null)
  const [filter, setFilter] = useState({ kind: 'all' })
  const [list, setList] = useState(null) // { items, totalItems, page }
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchWrongNoteSummary().then(setSummary).catch(() => {})
  }, [version])

  useEffect(() => {
    let ignore = false
    fetchWrongNotes({ ...query(filter), size: PAGE_SIZE })
      .then((res) => !ignore && setList({ items: res.items, totalItems: res.totalItems, page: 0 }))
      .catch((err) => {
        if (ignore) return
        setList({ items: [], totalItems: 0, page: 0 })
        setError(describeError(err))
      })
    return () => { ignore = true }
  }, [filter, version])

  const choose = (next) => {
    setList(null)
    setError('')
    setFilter(next)
  }

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(describeError(err))
    }
    setBusy(false)
  }

  const more = () => run(async () => {
    const page = list.page + 1
    const res = await fetchWrongNotes({ ...query(filter), page, size: PAGE_SIZE })
    setList({ items: [...list.items, ...res.items], totalItems: res.totalItems, page })
  })

  const retry = (body) => run(async () => {
    const attempt = await retryWrongNotes(body)
    onNavigate('solve', { setId: attempt.setId, from: 'wrongNotes' })
  })

  const resolve = (id) => run(async () => {
    await resolveWrongNote(id)
    setVersion((v) => v + 1)
  })

  const chips = [
    { kind: 'all', label: '전체', count: summary?.unresolved },
    ...(summary?.subjects ?? []).map((s) => ({ kind: 'subject', subject: s.subject, label: s.subject, count: s.count })),
    { kind: 'repeated', label: '반복 오답', count: summary?.repeated },
    { kind: 'done', label: '복습 완료' },
  ]
  const sets = [...new Map((list?.items ?? []).map((n) => [n.setId, n])).values()]

  return (
    <MainLayout active="my" onNavigate={onNavigate} topBar={false} className="myScreen">
      <div className="wrongNotePage">
        <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate('my')} />
        <div>
          <h1 className="wrongNoteTitle">오답 노트</h1>
          {summary && (
            <p className="wrongNoteSummary">
              복습할 문제 <strong>{summary.unresolved}</strong> · 이번 주 복습 완료 {summary.resolvedThisWeek}
            </p>
          )}
        </div>
        <div className="wrongNoteChips">
          {chips.map((c) => {
            const on = filter.kind === c.kind && filter.subject === c.subject
            return (
              <button key={`${c.kind}${c.subject ?? ''}`} type="button" aria-pressed={on}
                className={on ? 'isOn' : ''} onClick={() => choose({ kind: c.kind, subject: c.subject })}>
                {c.label}{c.count != null && ` ${c.count}`}
              </button>
            )
          })}
        </div>

        {error && <p className="wrongNoteNotice wrongNoteError" role="alert">{error}</p>}
        {list?.items.length === 0 && !error && (
          <div className="wrongNoteEmpty">
            <img src="/assets/illust/wrong-note.png" alt="" width="96" />
            <p>{filter.kind === 'done' ? '아직 복습을 마친 문제가 없어요' : '복습할 오답이 없어요'}</p>
          </div>
        )}

        {filter.kind !== 'done' && filter.kind !== 'repeated' && list?.items.length > 1 && (
          <button type="button" className="wrongNoteAll" disabled={busy}
            onClick={() => retry({ subject: filter.subject })}>
            오답 모아 다시 풀기
          </button>
        )}

        <ul className="wrongNoteCards">
          {list?.items.map((n) => (
            <WrongNoteCard key={n.id} note={n} busy={busy}
              onRetry={() => retry({ wrongNoteId: n.id })} onResolve={() => resolve(n.id)} />
          ))}
        </ul>
        {list && list.items.length < list.totalItems && (
          <button type="button" className="wrongNoteMore" disabled={busy} onClick={more}>더 보기</button>
        )}

        {sets.length > 0 && (
          <ul className="wrongNoteSets">
            {sets.map((n) => (
              <li key={n.setId}>
                <img src={mascotFor(n.subject, n.setId)} alt="" width="48" height="48" />
                <span>
                  <strong>{n.setTitle}</strong>
                  <small>{n.subject}</small>
                </span>
                <button type="button" onClick={() => onNavigate('setDetail', { setId: n.setId, from: 'wrongNotes' })}>보기</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </MainLayout>
  )
}

export default WrongNotePage
