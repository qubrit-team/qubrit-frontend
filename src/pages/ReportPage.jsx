// 오류 신고
import { useState } from 'react'
import StepHeader from '../components/StepHeader'
import RadioOption from '../components/RadioOption'
import { sendReport } from '../api/comments'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/ReportPage.css'

const REASONS = [
  ['WRONG_ANSWER', '정답 오류', '정답이 잘못 표시됐어요'],
  ['WRONG_EXPLANATION', '해설 오류', '해설이 틀렸거나 정답과 맞지 않아요'],
  ['COPYRIGHT', '저작권 침해', '허락 없이 가져온 자료예요'],
  ['INAPPROPRIATE', '부적절한 내용 · 스팸', '욕설, 광고처럼 학습과 무관해요'],
  ['OTHER', '기타', '아래에 자세히 적어 주세요'],
]

function ReportPage({ onNavigate, params }) {
  const { targetType, targetId, title, setId, back } = params
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const close = () => (back ? onNavigate('comments', back) : onNavigate('setDetail', { setId }))

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      await sendReport({ targetType, targetId, reason, description: description.trim() || null })
      setDone(true)
    } catch (err) {
      setError(describeError(err))
    }
    setBusy(false)
  }

  return (
    <div className="screen formScreen">
      <StepHeader onClose={close} />
      <img className="reportFlag" src="/assets/illust/flag.png" alt="" width="78" height="78" />
      <h1 className="formTitle">{done ? '신고를 접수했어요' : '신고하기'}</h1>
      <p className="formSub">{title}</p>

      {!done && (
        <>
          <p className="formLabel">어떤 문제가 있나요?</p>
          <div className="reportReasons">
            {REASONS.map(([key, label, desc]) => (
              <RadioOption key={key} name="reason" title={label} desc={desc}
                checked={reason === key} onChange={() => setReason(key)} />
            ))}
          </div>
          <label className="formLabel" htmlFor="reportDesc">자세한 내용 <small>· 선택</small></label>
          <textarea id="reportDesc" className="darkInput" rows="4" maxLength={500} value={description}
            onChange={(e) => setDescription(e.target.value)} />
          <span className="formCount">{description.length} / 500</span>
        </>
      )}

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        {done
          ? <button type="button" className="primaryBtn" onClick={close}>확인</button>
          : <button type="button" className="primaryBtn" disabled={!reason || busy} onClick={submit}>신고 접수하기</button>}
      </div>
    </div>
  )
}

export default ReportPage
