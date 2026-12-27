import { useEffect, useRef, useState } from 'react'
import { listen } from '../utils/speech'

const ANSWER_MAX = 2000
const ERRORS = {
  'not-allowed': '마이크 권한이 없어요. 글로 답해 주세요',
  'no-speech': '소리를 듣지 못했어요. 다시 말하거나 글로 적어 주세요',
  'audio-capture': '마이크를 찾지 못했어요. 글로 답해 주세요',
}

// 질문 하나: 남은 시간, 말하기/쓰기. 질문이 바뀌면 key 로 새로 만든다
function InterviewQuestion({ question, limit, voice, last, busy, onDone }) {
  const [answer, setAnswer] = useState(question.answer ?? '')
  const [seconds, setSeconds] = useState(0)
  const [listening, setListening] = useState(false)
  const [message, setMessage] = useState('')
  const recognition = useRef(null)
  const left = Math.max(limit - seconds, 0)

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => Math.min(s + 1, limit)), 1000)
    return () => {
      clearInterval(t)
      recognition.current?.abort()
    }
  }, [limit])

  // 시간이 끝나면 마이크를 끈다
  useEffect(() => {
    if (left === 0) recognition.current?.stop()
  }, [left])

  const toggle = () => {
    if (listening) {
      recognition.current?.stop()
      return
    }
    setMessage('')
    const base = answer.trim()
    try {
      recognition.current = listen({
        onText: (text) => setAnswer(`${base} ${text}`.trim().slice(0, ANSWER_MAX)),
        onError: (code) => code !== 'aborted' && setMessage(ERRORS[code] ?? '음성을 인식하지 못했어요. 글로 적어 주세요'),
        onEnd: () => setListening(false),
      })
      setListening(true)
    } catch {
      setMessage('음성 인식을 시작하지 못했어요. 글로 적어 주세요')
    }
  }

  return (
    <>
      <p className={`interviewTime ${left <= 10 ? 'isLow' : ''}`} role="timer">
        {left > 0 ? `남은 시간 ${left}초` : '시간이 끝났어요'}
      </p>
      <h1 className="interviewQuestion">{question.question}</h1>
      <textarea className="interviewAnswer" aria-label="내 답변" maxLength={ANSWER_MAX} value={answer}
        placeholder={voice ? '마이크를 누르고 말하면 여기에 적혀요' : '답변을 입력해 주세요'}
        onChange={(e) => setAnswer(e.target.value)} />
      {message && <p className="formError" role="alert">{message}</p>}
      <div className="formFooter">
        {voice && (
          <button type="button" className={`secondaryBtn ${listening ? 'isListening' : ''}`} aria-pressed={listening}
            disabled={left === 0} onClick={toggle}>
            {listening ? '듣는 중 · 눌러서 멈추기' : '말하기 시작'}
          </button>
        )}
        <button type="button" className="primaryBtn" disabled={busy}
          onClick={() => { recognition.current?.abort(); onDone({ answer: answer.trim(), seconds }) }}>
          {last ? '연습 끝내기' : '다음 질문'}
        </button>
      </div>
    </>
  )
}

export default InterviewQuestion
