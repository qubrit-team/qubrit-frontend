// 가입 직후 3단계: 학교 → 학과·학년 → 관심 과목·학급 코드
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import StepProgress from '../components/StepProgress'
import SchoolStep from '../components/SchoolStep'
import { saveProfile } from '../api/me'
import { fetchSubjects } from '../api/subjects'
import { joinClassroom } from '../api/classrooms'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/OnboardingPage.css'

const MAJORS = [
  ['소프트웨어과', 'software'], ['기계과', 'machine'], ['전자과', 'electronics'],
  ['전기과', 'electric'], ['회계과', 'accounting'], ['조리과', 'cooking'],
]
const COMMON_SUBJECTS = ['국어', '수학', '영어', 'NCS 직업기초', '전공 면접']

function OnboardingPage({ onNavigate }) {
  const [step, setStep] = useState(1)
  const [school, setSchool] = useState('')
  const [department, setDepartment] = useState('')
  const [grade, setGrade] = useState(null)
  const [classNo, setClassNo] = useState('')
  const [majorSubjects, setMajorSubjects] = useState([])
  const [subjects, setSubjects] = useState([])
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    fetchSubjects().then(setMajorSubjects).catch(() => {})
  }, [])

  const toggle = (s) => setSubjects((cur) => (cur.includes(s) ? cur.filter((v) => v !== s) : [...cur, s]))
  const ready = step === 1 ? school : step === 2 ? department && grade && Number(classNo) > 0 : true

  const finish = async () => {
    setBusy(true)
    setError('')
    try {
      await saveProfile({ school, department, grade, classNo: Number(classNo), subjects })
      if (code.trim()) {
        const room = await joinClassroom(code.trim())
        if (!room) {
          setNotice('학급 참여를 신청했어요. 방장이 수락하면 들어갈 수 있어요.')
          setBusy(false)
          return
        }
      }
      onNavigate('home')
    } catch (err) {
      setError(describeError(err))
      setBusy(false)
    }
  }

  const next = () => (notice ? onNavigate('home') : step < 3 ? setStep(step + 1) : finish())

  return (
    <div className="screen formScreen">
      <StepHeader back onClose={() => (step > 1 ? setStep(step - 1) : onNavigate('home'))}>
        <strong>{step}</strong> / 3
      </StepHeader>
      <StepProgress step={step} total={3} />

      {step === 1 && <SchoolStep value={school} onChange={setSchool} />}

      {step === 2 && (
        <>
          <h1 className="formTitle">{'학과와 학년을\n알려주세요'}</h1>
          <p className="formSub">{school}</p>
          <p className="formLabel">학과 · 전공</p>
          <div className="darkGrid3">
            {MAJORS.map(([name, icon]) => (
              <button key={name} type="button" aria-pressed={department === name}
                className={`darkTile onboardMajor ${department === name ? 'isOn' : ''}`} onClick={() => setDepartment(name)}>
                <img src={`/assets/illust/major-${icon}.png`} alt="" width="48" height="48" />
                {name}
              </button>
            ))}
          </div>
          <p className="formLabel">학년</p>
          <div className="darkGrid3">
            {[1, 2, 3].map((g) => (
              <button key={g} type="button" aria-pressed={grade === g}
                className={`darkPill ${grade === g ? 'isOn' : ''}`} onClick={() => setGrade(g)}>{g}학년</button>
            ))}
          </div>
          <label className="formLabel" htmlFor="classNo">반</label>
          <input id="classNo" className="darkInput" inputMode="numeric" maxLength={2} value={classNo}
            placeholder="3" onChange={(e) => setClassNo(e.target.value.replace(/\D/g, ''))} />
        </>
      )}

      {step === 3 && (
        <>
          <h1 className="formTitle">{'어떤 공부에\n관심 있나요?'}</h1>
          <p className="formSub">{department} {grade}학년 {classNo}반 · 나중에 바꿀 수 있어요</p>
          {[['전공 과목', majorSubjects], ['보통 교과 · 취업 준비', COMMON_SUBJECTS]].map(([label, list]) => (
            <div key={label}>
              <p className="formLabel">{label}</p>
              <div className="onboardChips">
                {list.map((s) => (
                  <button key={s} type="button" aria-pressed={subjects.includes(s)}
                    className={`darkPill ${subjects.includes(s) ? 'isOn' : ''}`} onClick={() => toggle(s)}>{s}</button>
                ))}
              </div>
            </div>
          ))}
          <label className="formLabel" htmlFor="joinCode">학급 참여 코드 <small>· 선택</small></label>
          <input id="joinCode" className="darkInput" maxLength={12} value={code}
            placeholder="선생님께 받은 6자리 코드" onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <p className="formSub">코드가 없으면 건너뛰고 나중에 학급 탭에서 입력해도 돼요</p>
        </>
      )}

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        {notice && <p className="formNote" role="status">{notice}</p>}
        <button type="button" className="primaryBtn" disabled={!ready || busy} onClick={next}>
          {notice ? '홈으로 가기' : step < 3 ? '다음' : '설정 완료하고 시작하기'}
        </button>
      </div>
    </div>
  )
}

export default OnboardingPage
