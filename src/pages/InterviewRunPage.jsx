// 면접 연습 진행: 질문마다 답을 저장하고 마지막에 끝낸다
import { useState } from 'react'
import StepHeader from '../components/StepHeader'
import InterviewQuestion from '../components/InterviewQuestion'
import { finishInterview, saveAnswer } from '../api/interviews'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/InterviewPage.css'

function InterviewRunPage({ onNavigate, params }) {
  const { interview, voice } = params
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const total = interview.questions.length
  const question = interview.questions[index]

  const done = async (body) => {
    setBusy(true)
    setError('')
    try {
      await saveAnswer(interview.id, question.position, body)
      if (index < total - 1) {
        setIndex(index + 1)
        setBusy(false)
        return
      }
      await finishInterview(interview.id)
      onNavigate('interviewResult', { id: interview.id, from: 'interview' })
    } catch (err) {
      setError(describeError(err))
      setBusy(false)
    }
  }

  return (
    <div className="screen formScreen interviewPage">
      <StepHeader onClose={() => window.confirm('연습을 그만둘까요?') && onNavigate('interview')}>
        <strong>{index + 1}</strong> / {total}
      </StepHeader>
      {error && <p className="formError" role="alert">{error}</p>}
      <InterviewQuestion key={question.position} question={question} limit={interview.secondsPerQuestion}
        voice={voice} last={index === total - 1} busy={busy} onDone={done} />
    </div>
  )
}

export default InterviewRunPage
