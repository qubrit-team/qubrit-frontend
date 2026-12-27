import { useCallback, useEffect, useState } from 'react'
import { answerJoinRequest, fetchJoinRequests, fetchRoomMembers } from '../api/classrooms'
import { describeError } from '../api/http'
import { timeAgo } from '../utils/time'
import '../styles/components/RoomMembers.css'

const summary = (m) => (m.examCount > 0 || m.setCount > 0
  ? `문제 ${m.setCount}${m.examCount > 0 ? ` · 기출 ${m.examCount}` : ''} 올림`
  : `문제 ${m.setCount} · 풀이 ${m.solveCount}`)

// 멤버 탭. 방장에게는 참여 요청도 보인다
function RoomMembers({ room, onChanged }) {
  const [members, setMembers] = useState(null)
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(
    () => Promise.all([fetchRoomMembers(room.id), room.owner ? fetchJoinRequests(room.id) : []])
      .then(([m, r]) => { setMembers(m); setRequests(r) })
      .catch((err) => setError(describeError(err))),
    [room.id, room.owner],
  )
  useEffect(() => { load() }, [load])

  const answer = async (id, accept) => {
    setError('')
    try {
      await answerJoinRequest(room.id, id, accept)
      await load()
      onChanged()
    } catch (err) {
      setError(describeError(err))
    }
  }

  return (
    <div className="roomMembers">
      {error && <p className="formError" role="alert">{error}</p>}
      {requests.length > 0 && (
        <>
          <h2>참여 요청 {requests.length}</h2>
          <ul>
            {requests.map((r) => (
              <li key={r.id}>
                <span className="memberAvatar">{r.nickname.slice(0, 1)}</span>
                <span className="roomSetText">
                  <strong>{r.nickname}</strong>
                  <small>{r.via === 'LINK' ? '링크로 신청' : '코드로 신청'} · {timeAgo(r.requestedAt)}</small>
                </span>
                <button type="button" onClick={() => answer(r.id, false)}>거절</button>
                <button type="button" className="isPrimary" onClick={() => answer(r.id, true)}>수락</button>
              </li>
            ))}
          </ul>
        </>
      )}
      <h2>멤버 {members?.length ?? room.memberCount}</h2>
      <ul>
        {members?.map((m) => (
          <li key={m.userId}>
            <span className="memberAvatar">{m.nickname.slice(0, 1)}</span>
            <span className="roomSetText">
              <strong>{m.nickname}</strong>
              <small>{summary(m)}</small>
            </span>
            {m.topCreator && <span className="memberBadge">이번 주 출제왕</span>}
            {m.owner && <span className="memberBadge">방장</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RoomMembers
