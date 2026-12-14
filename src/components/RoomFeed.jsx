import { useEffect, useState } from 'react'
import { fetchRoomFeed } from '../api/classrooms'
import { describeError } from '../api/http'
import { timeAgo } from '../utils/time'
import '../styles/components/RoomFeed.css'

const ICONS = { EXAMS: 'book', FRIEND_SET: 'pencil', WEEKLY_AVERAGE: 'trophy' }

function feedText(item) {
  if (item.type === 'EXAMS') {
    return {
      title: <><b>학교 기출 {item.count}개</b>가 올라왔어요</>,
      sub: [item.title, item.count > 1 && `외 ${item.count - 1}`, timeAgo(item.at)].filter(Boolean).join(' · '),
    }
  }
  if (item.type === 'FRIEND_SET') {
    return {
      title: <><b>{item.nickname}</b>님이 ‘{item.title}’를 만들었어요</>,
      sub: `친구 문제 · 풀이 ${item.count ?? 0}명 · ${timeAgo(item.at)}`,
    }
  }
  return {
    title: <>이번 주 반 평균 정답률 <b>{item.average}%</b></>,
    sub: item.delta == null ? '' : `지난주보다 ${item.delta > 0 ? '+' : ''}${item.delta}%p`,
  }
}

// 피드 탭: 공지, 과제, 새 소식
function RoomFeed({ room, onSolve, onOpenSet }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const { notice, assignment } = room

  useEffect(() => {
    let ignore = false
    fetchRoomFeed(room.id)
      .then((res) => !ignore && setItems(res))
      .catch((err) => !ignore && setError(describeError(err)))
    return () => { ignore = true }
  }, [room.id])

  return (
    <div className="roomFeed">
      {notice && (
        <p className="roomNotice"><span>공지</span>{notice.content}</p>
      )}
      {assignment && (
        <section className="roomTask">
          <p><span className="roomTaskBadge">과제 D-{assignment.dday}</span> 방장이 냈어요</p>
          <h2>{assignment.title}</h2>
          <div className="roomTaskProgress">
            <progress value={assignment.completedCount} max={room.memberCount} aria-label="완료한 멤버" />
            <b>{assignment.completedCount}/{room.memberCount}명 완료</b>
          </div>
          <button type="button" className="primaryBtn" onClick={() => onSolve(assignment.setId)}>
            {assignment.done ? '다시 풀기' : '지금 풀기'}
          </button>
        </section>
      )}

      <h2 className="roomFeedTitle">새 소식</h2>
      {error && <p className="formError" role="alert">{error}</p>}
      {items?.length === 0 && <p className="roomEmpty">아직 새 소식이 없어요</p>}
      <ul>
        {items?.map((item, i) => {
          const { title, sub } = feedText(item)
          return (
            <li key={i}>
              <button type="button" className="roomNews" disabled={!item.setId} onClick={() => onOpenSet(item.setId)}>
                <span className="roomSetIcon"><img src={`/assets/illust/${ICONS[item.type]}.png`} alt="" width="34" height="34" /></span>
                <span className="roomSetText"><span>{title}</span><small>{sub}</small></span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default RoomFeed
