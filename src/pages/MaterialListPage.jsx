// 자료실. params.picking이면 AI 출제에 쓸 자료를 고른다
import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import SearchBar from '../components/SearchBar'
import Chip from '../components/Chip'
import MaterialRow from '../components/MaterialRow'
import { fetchMaterials, setFavorite } from '../api/materials'
import { fetchMyClassrooms } from '../api/classrooms'
import { fetchSubjects } from '../api/subjects'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/MaterialPage.css'

const PAGE_SIZE = 20
const DEBOUNCE_MS = 300

function MaterialListPage({ onNavigate, params }) {
  const { picking = false, from = 'my' } = params
  const [rooms, setRooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [classroomId, setClassroomId] = useState(params.classroomId ?? '')
  const [subject, setSubject] = useState('')
  const [type, setType] = useState('')
  const [favorite, setFavoriteOnly] = useState(false)
  const [input, setInput] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [result, setResult] = useState({ items: [], total: 0, loaded: false })
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSubjects().then(setSubjects).catch(() => {})
    fetchMyClassrooms().then(setRooms).catch(() => {})
  }, [])
  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), DEBOUNCE_MS)
    return () => clearTimeout(t)
  }, [input])
  useEffect(() => {
    let ignore = false
    fetchMaterials({ classroomId, subject, type, favorite, q, page, size: PAGE_SIZE })
      .then((res) => {
        if (ignore) return
        setResult((prev) => ({
          items: page === 0 ? res.items : [...prev.items, ...res.items], total: res.totalItems, loaded: true,
        }))
        setError('')
      })
      .catch((err) => !ignore && setError(describeError(err)))
    return () => { ignore = true }
  }, [classroomId, subject, type, favorite, q, page])

  const filter = (apply) => () => {
    setPage(0)
    apply()
  }
  const toggleFavorite = async (material) => {
    try {
      await setFavorite(material.id, !material.favorite)
      setResult((prev) => ({
        ...prev,
        items: prev.items.map((m) => (m.id === material.id ? { ...m, favorite: !m.favorite } : m)),
      }))
    } catch (err) {
      setError(describeError(err))
    }
  }
  const origin = { picking, from, classroomId }
  const open = (material) => (picking
    ? onNavigate('createAi', { material })
    : onNavigate('materialDetail', { id: material.id, back: origin }))

  return (
    <div className="screen formScreen materialPage">
      <div className="materialTop">
        <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate(picking ? 'create' : from)} />
        <select aria-label="학급" value={classroomId}
          onChange={(e) => { setPage(0); setClassroomId(e.target.value) }}>
          <option value="">전체 자료</option>
          {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>
      <h1 className="materialTitle">{picking ? '자료 고르기' : '자료실'}</h1>
      <SearchBar value={input} onChange={(v) => { setPage(0); setInput(v) }} placeholder="자료 제목, 업로더 검색" />

      <div className="materialChips">
        <Chip selected={!subject && !type && !favorite}
          onClick={filter(() => { setSubject(''); setType(''); setFavoriteOnly(false) })}>전체</Chip>
        {subjects.map((s) => (
          <Chip key={s} selected={subject === s} onClick={filter(() => setSubject(subject === s ? '' : s))}>{s}</Chip>
        ))}
        <Chip selected={type === 'pdf'} onClick={filter(() => setType(type === 'pdf' ? '' : 'pdf'))}>PDF</Chip>
        <Chip selected={favorite} onClick={filter(() => setFavoriteOnly(!favorite))}>즐겨찾기</Chip>
      </div>
      <p className="materialSort">최신 업로드순</p>

      {error && <p className="formError" role="alert">{error}</p>}
      {result.loaded && result.items.length === 0 && <p className="materialEmpty">자료가 없어요</p>}
      <ul className="materialList">
        {result.items.map((m) => (
          <MaterialRow key={m.id} material={m} onOpen={() => open(m)} onToggleFavorite={() => toggleFavorite(m)} />
        ))}
      </ul>
      {result.items.length < result.total && (
        <button type="button" className="secondaryBtn" onClick={() => setPage((p) => p + 1)}>더 보기</button>
      )}

      <button type="button" className="materialUpload"
        onClick={() => onNavigate('materialUpload', { back: origin, classroomId })}>↑ 자료 올리기</button>
    </div>
  )
}

export default MaterialListPage
