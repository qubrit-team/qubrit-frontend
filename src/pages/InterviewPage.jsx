// AI 면접 연습 설정
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import MicDialog from '../components/MicDialog'
import { fetchInterviewMajors, startInterview } from '../api/interviews'
import { fetchProfile } from '../api/me'
import { describeError } from '../api/http'
import { askMicrophone, canRecognize } from '../utils/speech'
import { LEVELS, TYPE_LABEL } from '../utils/interview'
import { interviewMajor } from '../utils/department'
import '../styles/DarkForm.css'
import '../styles/InterviewPage.css'

const COUNTS = [3, 5, 7]
const TIMES = [60, 90, 120]

function Options({ label, options, value, onChange }) {
  return (
    <>
      <p className="formLabel">{label}</p>
      <div className="darkGrid3">
        {options.map(([key, text]) => (
          <button key={key} type="button" aria-pressed={value === key}
            className={`darkPill ${value === key ? 'isOn' : ''}`} onClick={() => onChange(key)}>{text}</button>
        ))}
      </div>
    </>
  )
}

function InterviewPage({ onNavigate }) {
  const [majors, setMajors] = useState([])
  const [major, setMajor] = useState('')
  const [type, setType] = useState('MAJOR')
  const [level, setLevel] = useState(1)
  const [count, setCount] = useState(5)
  const [time, setTime] = useState(90)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // 내 학과를 먼저 골라 둔다
    Promise.all([fetchInterviewMajors(), fetchProfile().catch(() => null)])
      .then(([list, profile]) => {
        setMajors(list)
        const mine = interviewMajor(profile?.department)
        setMajor(list.includes(mine) ? mine : list[0] ?? '')
      })
      .catch((err) => setError(describeError(err)))
  }, [])

  const start = async (voice) => {
    setAsking(false)
    setBusy(true)
    setError('')
    try {
      const interview = await startInterview({ major, type, level, count, secondsPerQuestion: time })
      onNavigate('interviewRun', { interview, voice })
    } catch (err) {
      setError(describeError(err))
      setBusy(false)
    }
  }

  const allow = async () => {
    try {
      await askMicrophone()
      start(true)
    } catch {
      setAsking(false)
      setError('마이크를 사용할 수 없어요. 브라우저 권한을 확인하거나 글로 답해 주세요')
    }
  }

  return (
    <div className="screen formScreen interviewPage">
      <StepHeader onClose={() => onNavigate('home')} />
      <h1 className="formTitle">AI 면접 연습</h1>
      <p className="formSub">조건을 고르면 준비된 질문으로 연습해요</p>

      <p className="formLabel">전공</p>
      <div className="darkGrid3">
        {majors.map((m) => (
          <button key={m} type="button" aria-pressed={major === m}
            className={`darkPill ${major === m ? 'isOn' : ''}`} onClick={() => setMajor(m)}>{m}</button>
        ))}
      </div>
      <Options label="질문 유형" options={Object.entries(TYPE_LABEL)} value={type} onChange={setType} />
      <Options label="난이도" options={LEVELS.map((t, i) => [i, t])} value={level} onChange={setLevel} />
      <Options label="질문 수" options={COUNTS.map((n) => [n, `${n}개`])} value={count} onChange={setCount} />
      <Options label="답변 시간" options={TIMES.map((n) => [n, `${n}초`])} value={time} onChange={setTime} />

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        <button type="button" className="secondaryBtn" onClick={() => onNavigate('interviewHistory', { from: 'interview' })}>
          지난 연습 보기
        </button>
        <button type="button" className="primaryBtn" disabled={!major || busy}
          onClick={() => (canRecognize() ? setAsking(true) : start(false))}>
          연습 시작하기
        </button>
      </div>
      {asking && <MicDialog onAllow={allow} onText={() => start(false)} onClose={() => setAsking(false)} />}
    </div>
  )
}

export default InterviewPage
