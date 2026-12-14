// 학급 방: 피드 / 학교 기출 / 친구 문제 / 멤버
import { useCallback, useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import RoomFeed from '../components/RoomFeed'
import RoomSets from '../components/RoomSets'
import RoomMembers from '../components/RoomMembers'
import { fetchRoom } from '../api/classrooms'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/ClassRoomDetailPage.css'

const TABS = [['feed', '피드'], ['exam', '학교 기출'], ['friend', '친구 문제'], ['members', '멤버']]

function ClassRoomDetailPage({ onNavigate, params }) {
  const { id } = params
  const [tab, setTab] = useState(params.tab ?? 'feed')
  const [room, setRoom] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () => fetchRoom(id).then(setRoom).catch((err) => setError(describeError(err))),
    [id],
  )
  useEffect(() => { load() }, [load])

  // 문제 화면에서 뒤로 오면 같은 탭으로 돌아온다
  const origin = { from: 'classRoom', fromParams: { id, tab } }
  const openSet = (setId) => onNavigate('setDetail', { setId, ...origin })
  const solve = (setId) => onNavigate('solve', { setId, ...origin })

  return (
    <div className="screen formScreen classRoomDetailPage">
      <div className="roomTop">
        <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate('classroom')} />
        <button type="button" className="roomInviteBtn" onClick={() => onNavigate('classInvite', { id })}>+ 초대</button>
      </div>
      {error && <p className="formError" role="alert">{error}</p>}
      {room && (
        <>
          <header className="roomHead">
            <div>
              <p>{[room.school, ...room.subjects].filter(Boolean).join(' · ')}</p>
              <h1>{room.name}</h1>
              <p>멤버 {room.memberCount} · 방장 {room.ownerNickname}</p>
            </div>
            <img src="/assets/illust/school.png" alt="" width="84" height="84" />
          </header>
          <div className="roomTabs" role="tablist">
            {TABS.map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
                {label}{key === 'members' && room.requestCount > 0 && <i aria-label="참여 요청 있음" />}
              </button>
            ))}
          </div>
          {tab === 'feed' && <RoomFeed room={room} onSolve={solve} onOpenSet={openSet} />}
          {tab === 'exam' && <RoomSets key="exam" roomId={id} kind="EXAM" onSolve={solve} onOpenSet={openSet} />}
          {tab === 'friend' && <RoomSets key="friend" roomId={id} kind="FRIEND" onSolve={solve} onOpenSet={openSet} />}
          {tab === 'members' && <RoomMembers room={room} onChanged={load} />}
          {(room.canUpload || room.owner) && (
            <button type="button" className="roomUploadBtn" onClick={() => onNavigate('classUpload', { id, tab })}>+ 올리기</button>
          )}
        </>
      )}
    </div>
  )
}

export default ClassRoomDetailPage
