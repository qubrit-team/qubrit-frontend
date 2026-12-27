import { useState } from 'react'
import { voteQuestion } from '../api/sets'
import { describeError } from '../api/http'
import '../styles/components/QuestionVote.css'

const REASONS = [
  ['WRONG_ANSWER', '정답이 틀렸어요'], ['AMBIGUOUS', '질문이 모호해요'],
  ['TOO_EASY', '너무 쉬워요'], ['TOO_HARD', '너무 어려워요'], ['OTHER', '기타'],
]

// 문항 평가. 좋아요 비율이 세트의 신뢰도가 된다
function QuestionVote({ questionId, number, initial }) {
  const [vote, setVote] = useState(initial ?? null)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')

  const send = async (next, reason) => {
    setError('')
    try {
      await voteQuestion(questionId, next, reason)
      setVote(next)
      setAsking(false)
    } catch (err) {
      setError(describeError(err))
    }
  }

  return (
    <div className="questionVote">
      <div className="questionVoteRow">
        <span>{number}번 문제는 어땠나요?</span>
        <button type="button" aria-pressed={vote === 'UP'} onClick={() => send('UP')}>좋아요</button>
        <button type="button" aria-pressed={vote === 'DOWN'} onClick={() => setAsking(true)}>아쉬워요</button>
      </div>
      {asking && (
        <div className="questionVoteReasons">
          {REASONS.map(([key, label]) => (
            <button key={key} type="button" onClick={() => send('DOWN', key)}>{label}</button>
          ))}
        </div>
      )}
      {error && <p className="questionVoteError" role="alert">{error}</p>}
    </div>
  )
}

export default QuestionVote
