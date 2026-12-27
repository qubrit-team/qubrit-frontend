// 학급에 올리기: 내 문제집(기출/친구 문제), 방장은 공지·과제도
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import { createAssignment, fetchRoom, fetchRoomSets, postNotice, shareSet } from '../api/classrooms'
import { fetchMySets } from '../api/sets'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'

const year = new Date().getFullYear()
const TERMS = [year, year - 1].flatMap((y) =>
  ['2학기 기말고사', '2학기 중간고사', '1학기 기말고사', '1학기 중간고사'].map((t) => `${y} ${t}`))

function ClassUploadPage({ onNavigate, params }) {
  const { id, tab } = params
  const [room, setRoom] = useState(null)
  const [mySets, setMySets] = useState([])
  const [roomSets, setRoomSets] = useState([])
  const [mode, setMode] = useState('set')
  const [setId, setSetId] = useState('')
  const [kind, setKind] = useState(tab === 'friend' ? 'FRIEND' : 'EXAM')
  const [examTerm, setExamTerm] = useState(TERMS[0])
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchRoom(id), fetchMySets({ size: 50 }), fetchRoomSets(id, 'EXAM'), fetchRoomSets(id, 'FRIEND')])
      .then(([r, mine, exams, friends]) => {
        setRoom(r)
        setMySets(mine.items.filter((s) => s.status === 'PUBLISHED'))
        setRoomSets([...exams, ...friends])
      })
      .catch((err) => setError(describeError(err)))
  }, [id])

  const back = () => onNavigate('classRoom', { id, tab })
  const options = mode === 'task' ? roomSets.map((s) => [s.setId, s.title]) : mySets.map((s) => [s.id, s.title])
  const ready = mode === 'set' ? setId
    : mode === 'notice' ? content.trim()
      : setId && title.trim() && dueDate

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      if (mode === 'set') await shareSet(id, { setId: Number(setId), kind, examTerm: kind === 'EXAM' ? examTerm : null })
      else if (mode === 'notice') await postNotice(id, content.trim())
      else await createAssignment(id, { setId: Number(setId), title: title.trim(), dueDate })
      back()
    } catch (err) {
      setError(describeError(err))
      setBusy(false)
    }
  }

  const modes = [['set', '문제집'], ...(room?.owner ? [['notice', '공지'], ['task', '과제']] : [])]

  return (
    <div className="screen formScreen">
      <StepHeader onClose={back} />
      <h1 className="formTitle">학급에 올리기</h1>
      <p className="formSub">{room?.name}</p>
      <div className="darkGrid3">
        {modes.map(([key, label]) => (
          <button key={key} type="button" className={`darkTile ${mode === key ? 'isOn' : ''}`}
            onClick={() => { setMode(key); setSetId('') }}>{label}</button>
        ))}
      </div>

      {mode === 'notice' ? (
        <>
          <label className="formLabel" htmlFor="notice">공지 내용</label>
          <textarea id="notice" className="darkInput" rows="5" maxLength={500} value={content}
            onChange={(e) => setContent(e.target.value)} />
        </>
      ) : (
        <>
          <label className="formLabel" htmlFor="roomSet">{mode === 'task' ? '과제로 낼 학급 문제' : '내 문제집'}</label>
          <select id="roomSet" className="darkInput" value={setId} onChange={(e) => setSetId(e.target.value)}>
            <option value="">골라 주세요</option>
            {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          {options.length === 0 && (
            <p className="formSub">{mode === 'task' ? '먼저 학급에 문제를 올려 주세요.' : '아직 만든 문제집이 없어요.'}</p>
          )}
        </>
      )}

      {mode === 'set' && (
        <>
          <p className="formLabel">종류</p>
          <div className="darkGrid3">
            {[['EXAM', '학교 기출'], ['FRIEND', '친구 문제']].map(([key, label]) => (
              <button key={key} type="button" className={`darkTile ${kind === key ? 'isOn' : ''}`}
                onClick={() => setKind(key)}>{label}</button>
            ))}
          </div>
          {kind === 'EXAM' && (
            <>
              <label className="formLabel" htmlFor="term">시험</label>
              <select id="term" className="darkInput" value={examTerm} onChange={(e) => setExamTerm(e.target.value)}>
                {TERMS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </>
          )}
        </>
      )}

      {mode === 'task' && (
        <>
          <label className="formLabel" htmlFor="taskTitle">과제 제목</label>
          <input id="taskTitle" className="darkInput" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="formLabel" htmlFor="due">마감일</label>
          <input id="due" className="darkInput" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </>
      )}

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        <button type="button" className="primaryBtn" disabled={!ready || busy} onClick={submit}>올리기</button>
      </div>
    </div>
  )
}

export default ClassUploadPage
