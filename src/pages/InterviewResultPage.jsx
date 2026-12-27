// 면접 연습 결과: 질문과 내 답, 걸린 시간
import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import { fetchInterview } from '../api/interviews'
import { describeError } from '../api/http'
import { LEVELS, TYPE_LABEL } from '../utils/interview'
import '../styles/DarkForm.css'
import '../styles/InterviewPage.css'

function InterviewResultPage({ onNavigate, params }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchInterview(params.id).then(setData).catch((err) => setError(describeError(err)))
  }, [params.id])

  const back = () => onNavigate(params.from === 'history' ? 'interviewHistory' : 'interview', params.fromParams)

  return (
    <div className="screen formScreen interviewPage">
      <BackButton src="/assets/backBtnWhite.svg" onClick={back} />
      <h1 className="formTitle">연습 결과</h1>
      {error && <p className="formError" role="alert">{error}</p>}
      {data && (
        <>
          <p className="formSub">
            {data.major} · {TYPE_LABEL[data.type]} · {LEVELS[data.level]} · 답변 {data.answeredCount}/{data.questions.length}
          </p>
          <ol className="interviewList">
            {data.questions.map((q) => (
              <li key={q.position}>
                <strong>{q.question}</strong>
                <p>{q.answer ?? '답하지 않았어요'}</p>
                {q.answer && <small>{q.seconds}초</small>}
              </li>
            ))}
          </ol>
          <p className="formSub">AI 피드백은 아직 준비 중이에요</p>
          <div className="formFooter">
            <button type="button" className="primaryBtn" onClick={() => onNavigate('interview')}>다시 연습하기</button>
          </div>
        </>
      )}
    </div>
  )
}

export default InterviewResultPage
