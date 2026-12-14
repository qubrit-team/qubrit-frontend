// 시험 일정·공지 (홈 > 알림, 일정 관리)
import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import ScheduleRow from '../components/ScheduleRow'
import NoticeRow from '../components/NoticeRow'
import { addSchedule, deleteSchedule, fetchNotices, fetchSchedules } from '../api/schedules'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/SchedulePage.css'

// 오늘 날짜(로컬)를 yyyy-mm-dd 로
const today = () => new Date().toLocaleDateString('sv-SE')

function SchedulePage({ onNavigate }) {
  const [schedules, setSchedules] = useState([])
  const [notices, setNotices] = useState([])
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [period, setPeriod] = useState('')
  const [version, setVersion] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSchedules().then(setSchedules).catch((err) => setError(describeError(err)))
    fetchNotices().then(setNotices).catch(() => {})
  }, [version])

  const run = async (action) => {
    setError('')
    try {
      await action()
      setVersion((v) => v + 1)
    } catch (err) {
      setError(describeError(err))
    }
  }

  const submit = (e) => {
    e.preventDefault()
    run(async () => {
      await addSchedule({ title: title.trim(), date, period: period.trim() })
      setTitle('')
      setDate('')
      setPeriod('')
    })
  }

  return (
    <div className="screen formScreen schedulePage">
      <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate('home')} />
      <h1 className="formTitle">일정 · 공지</h1>

      <p className="formLabel">다가오는 시험</p>
      {schedules.length === 0 && <p className="formSub">등록한 일정이 없어요</p>}
      <div className="scheduleList">
        {schedules.map((s) => (
          <ScheduleRow key={s.id} schedule={s} onDelete={() => run(() => deleteSchedule(s.id))} />
        ))}
      </div>

      <form className="scheduleForm" onSubmit={submit}>
        <p className="formLabel">일정 추가</p>
        <input className="darkInput" aria-label="일정 이름" placeholder="예) 기말고사" maxLength={50}
          value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="darkInput" aria-label="날짜" type="date" min={today()} value={date}
          onChange={(e) => setDate(e.target.value)} />
        <input className="darkInput" aria-label="교시" placeholder="교시 (선택) 예) 3교시" maxLength={20}
          value={period} onChange={(e) => setPeriod(e.target.value)} />
        <button type="submit" className="primaryBtn" disabled={!title.trim() || !date}>추가하기</button>
      </form>
      {error && <p className="formError" role="alert">{error}</p>}

      <p className="formLabel">학급 공지</p>
      {notices.length === 0 && <p className="formSub">새 공지가 없어요</p>}
      <div className="scheduleList">
        {notices.map((n) => (
          <NoticeRow key={`${n.classroomId}-${n.createdAt}`} notice={n}
            onClick={() => onNavigate('classRoom', { id: n.classroomId })} />
        ))}
      </div>
    </div>
  )
}

export default SchedulePage
