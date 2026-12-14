import { useEffect, useState } from 'react'
import RoomSetRow from './RoomSetRow'
import Chip from './Chip'
import { fetchRoomSets } from '../api/classrooms'
import { describeError } from '../api/http'

const rowText = (item, kind) => {
  if (!item.ready) return { title: item.title, sub: `검수 중 · ${item.uploaderNickname}님이 올림` }
  const average = item.classAverage == null ? null : `반 평균 ${item.classAverage}%`
  const by = kind === 'FRIEND' ? `${item.uploaderNickname} · 풀이 ${item.solverCount}명` : null
  return { title: item.title, sub: [`${item.questionCount}문항`, average, by].filter(Boolean).join(' · ') }
}

// 학교 기출(시험별로 묶음) / 친구 문제 탭
function RoomSets({ roomId, kind, onSolve, onOpenSet }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')

  useEffect(() => {
    let ignore = false
    fetchRoomSets(roomId, kind)
      .then((res) => !ignore && setItems(res))
      .catch((err) => !ignore && setError(describeError(err)))
    return () => { ignore = true }
  }, [roomId, kind])

  if (error) return <p className="formError" role="alert">{error}</p>
  if (!items) return <p className="roomEmpty">불러오는 중…</p>

  const subjects = [...new Set(items.map((s) => s.subject))]
  const shown = items.filter((s) => (filter === 'UNSOLVED' ? !s.done : !filter || s.subject === filter))
  const groups = new Map()
  shown.forEach((s) => {
    const term = kind === 'EXAM' ? s.examTerm || '기타' : ''
    groups.set(term, [...(groups.get(term) ?? []), s])
  })

  return (
    <div>
      <div className="roomChips">
        <Chip selected={!filter} onClick={() => setFilter('')}>전체 {items.length}</Chip>
        {subjects.map((s) => <Chip key={s} selected={filter === s} onClick={() => setFilter(s)}>{s}</Chip>)}
        <Chip selected={filter === 'UNSOLVED'} onClick={() => setFilter('UNSOLVED')}>
          {kind === 'EXAM' ? '안 푼 기출' : '안 푼 문제'}
        </Chip>
      </div>
      {shown.length === 0 && <p className="roomEmpty">아직 올라온 문제가 없어요</p>}
      {[...groups].map(([term, rows]) => (
        <section key={term}>
          {term && (
            <h2 className="roomTerm">{term}<small>{rows[0].grade ? `${rows[0].grade}학년` : ''}</small></h2>
          )}
          <ul>
            {rows.map((item) => (
              <RoomSetRow key={item.setId} item={item} {...rowText(item, kind)}
                onOpen={() => onOpenSet(item.setId)} onSolve={() => onSolve(item.setId)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default RoomSets
