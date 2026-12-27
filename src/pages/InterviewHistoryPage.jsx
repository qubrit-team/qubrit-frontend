// 면접 기록 (마이 > 면접 기록)
import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import { fetchInterviews } from '../api/interviews'
import { describeError } from '../api/http'
import { shortDate } from '../utils/time'
import { LEVELS, TYPE_LABEL } from '../utils/interview'
import '../styles/DarkForm.css'
import '../styles/InterviewPage.css'

function InterviewHistoryPage({ onNavigate, params }) {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const from = params.from ?? 'my'

  useEffect(() => {
    fetchInterviews().then(setList).catch((err) => setError(describeError(err)))
  }, [])

  return (
    <div className="screen formScreen interviewPage">
      <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate(from)} />
      <h1 className="formTitle">면접 기록</h1>
      {error && <p className="formError" role="alert">{error}</p>}
      {list?.length === 0 && <p className="formSub">아직 연습한 기록이 없어요</p>}
      <ul className="interviewList">
        {list?.map((i) => (
          <li key={i.id}>
            <button type="button" onClick={() => onNavigate('interviewResult', { id: i.id, from: 'history', fromParams: { from } })}>
              <strong>{i.major} · {TYPE_LABEL[i.type]} · {LEVELS[i.level]}</strong>
              <small>{shortDate(i.createdAt)} · 답변 {i.answeredCount}/{i.questions.length}</small>
            </button>
          </li>
        ))}
      </ul>
      {from === 'my' && (
        <div className="formFooter">
          <button type="button" className="primaryBtn" onClick={() => onNavigate('interview')}>새로 연습하기</button>
        </div>
      )}
    </div>
  )
}

export default InterviewHistoryPage
