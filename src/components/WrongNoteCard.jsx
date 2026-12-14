import { useState } from 'react'
import CodeBlock from './CodeBlock'
import { saveWrongNoteMemo } from '../api/study'
import { describeError } from '../api/http'
import '../styles/components/WrongNoteCard.css'

const MEMO_MAX = 300

// 오답 한 문제: 내 답·정답·해설·원인 메모, 다시 풀기/복습 완료
function WrongNoteCard({ note, busy, onRetry, onResolve }) {
  const [memo, setMemo] = useState(note.memo ?? '')
  const [saved, setSaved] = useState(note.memo ?? '')
  const [status, setStatus] = useState('')

  const save = async () => {
    if (memo === saved) return
    try {
      await saveWrongNoteMemo(note.id, memo)
      setSaved(memo)
      setStatus('메모를 저장했어요')
    } catch (err) {
      setStatus(describeError(err))
    }
  }

  return (
    <li className="wrongCard">
      <p className="wrongCardHead">
        <span className="wrongCardBadge">{note.wrongCount > 1 ? `반복 오답 ${note.wrongCount}회` : '오답'}</span>
        <span className="wrongCardFrom">{note.subject} · {note.setTitle}</span>
      </p>
      {note.passage && <CodeBlock text={note.passage} />}
      <p className="wrongCardContent">{note.content}</p>
      <div className="wrongCardAnswers">
        <p className="isMine">내 답 <strong>{note.myAnswer ?? '-'}</strong></p>
        <p>정답 <strong>{note.correctAnswer}</strong></p>
      </div>
      {note.explanation && <p className="wrongCardExplain"><strong>해설</strong> · {note.explanation}</p>}
      <label className="wrongCardMemoLabel" htmlFor={`memo${note.id}`}>오답 원인 메모</label>
      <textarea id={`memo${note.id}`} className="wrongCardMemo" rows={2} maxLength={MEMO_MAX} value={memo}
        placeholder="왜 틀렸는지 적어 두세요" onChange={(e) => { setMemo(e.target.value); setStatus('') }} onBlur={save} />
      {status && <p className="wrongCardStatus" role="status">{status}</p>}
      <div className="wrongCardActions">
        <button type="button" className="wrongCardRetry" disabled={busy} onClick={onRetry}>다시 풀기</button>
        {note.resolved
          ? <span className="wrongCardDone">복습 완료됨</span>
          : <button type="button" className="wrongCardResolve" disabled={busy} onClick={onResolve}>복습 완료</button>}
      </div>
    </li>
  )
}

export default WrongNoteCard
