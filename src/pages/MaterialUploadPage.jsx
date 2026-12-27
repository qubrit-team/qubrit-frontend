// 자료 올리기
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import { uploadMaterial } from '../api/materials'
import { fetchMyClassrooms } from '../api/classrooms'
import { fetchSubjects } from '../api/subjects'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/MaterialPage.css'

const ACCEPT = '.pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg'
const MAX_MB = 20

function MaterialUploadPage({ onNavigate, params }) {
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [classroomId, setClassroomId] = useState(params.classroomId ?? '')
  const [subjects, setSubjects] = useState([])
  const [rooms, setRooms] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSubjects().then(setSubjects).catch((err) => setError(describeError(err)))
    fetchMyClassrooms().then(setRooms).catch(() => {})
  }, [])

  const back = () => onNavigate('materials', params.back)

  const pick = (e) => {
    const next = e.target.files[0]
    if (!next) return
    if (next.size > MAX_MB * 1024 * 1024) {
      setError(`${MAX_MB}MB 이하 파일만 올릴 수 있어요.`)
      return
    }
    setError('')
    setFile(next)
    if (!title) setTitle(next.name.replace(/\.[^.]+$/, '').slice(0, 100))
  }

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const saved = await uploadMaterial({ file, title: title.trim(), subject, description: description.trim(), classroomId })
      onNavigate('materialDetail', { id: saved.id, back: params.back })
    } catch (err) {
      setError(describeError(err))
      setBusy(false)
    }
  }

  return (
    <div className="screen formScreen">
      <StepHeader onClose={back} />
      <h1 className="formTitle">자료 올리기</h1>

      <label className="materialDrop">
        {file ? file.name : 'PDF · 이미지 · 문서 파일 고르기'}
        <input type="file" accept={ACCEPT} onChange={pick} />
      </label>

      <label className="formLabel" htmlFor="mTitle">제목</label>
      <input id="mTitle" className="darkInput" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />

      <label className="formLabel" htmlFor="mSubject">과목</label>
      <select id="mSubject" className="darkInput" value={subject} onChange={(e) => setSubject(e.target.value)}>
        <option value="">골라 주세요</option>
        {subjects.map((s) => <option key={s}>{s}</option>)}
      </select>

      <label className="formLabel" htmlFor="mRoom">공개 범위</label>
      <select id="mRoom" className="darkInput" value={classroomId} onChange={(e) => setClassroomId(e.target.value)}>
        <option value="">전체 공개</option>
        {rooms.map((r) => <option key={r.id} value={r.id}>{r.name} 학급만</option>)}
      </select>

      <label className="formLabel" htmlFor="mDesc">설명 <small>· 선택, 출처를 함께 적어 주세요</small></label>
      <textarea id="mDesc" className="darkInput" rows="4" maxLength={500} value={description}
        onChange={(e) => setDescription(e.target.value)} />

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        <button type="button" className="primaryBtn" disabled={!file || !title.trim() || !subject || busy} onClick={submit}>
          {busy ? '올리는 중…' : '올리기'}
        </button>
      </div>
    </div>
  )
}

export default MaterialUploadPage
