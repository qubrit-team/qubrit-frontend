// 학급 생성 완료 / 친구 초대: 코드·링크·QR·이메일
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import InviteCodePanel from '../components/InviteCodePanel'
import { fetchRoom, inviteByEmail, renewJoinCode } from '../api/classrooms'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/ClassInvite.css'

function ClassInvitePage({ onNavigate, params }) {
  const { id, created } = params
  const [room, setRoom] = useState(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    fetchRoom(id).then((r) => !ignore && setRoom(r)).catch((err) => !ignore && setError(describeError(err)))
    return () => { ignore = true }
  }, [id])

  const run = async (action) => {
    setError('')
    setMessage('')
    try {
      await action()
    } catch (err) {
      setError(describeError(err))
    }
  }

  const expired = room?.codeExpiresAt && new Date(room.codeExpiresAt) < new Date()
  const invite = (e) => {
    e.preventDefault()
    run(async () => {
      await inviteByEmail(id, email.trim())
      setMessage('초대를 보냈어요')
      setEmail('')
    })
  }

  return (
    <div className="screen formScreen invitePage">
      <StepHeader onClose={() => onNavigate('classRoom', { id })} />
      <img className="inviteArt" src="/assets/illust/school.png" alt="" width="133" height="133" />
      <h1 className="inviteName">{created ? '학급이 만들어졌어요!' : '친구를 초대해요'}</h1>
      {room && <p className="inviteMeta">{room.name} 친구들을 초대해 보세요</p>}

      {room?.joinCode && !expired && (
        <InviteCodePanel code={room.joinCode} roomName={room.name}
          note={`7일 뒤 만료${room.joinMode === 'APPROVAL' ? ' · 방장 승인 후 참여' : ''}`} />
      )}
      {expired && <p className="inviteDivider">초대 코드가 만료됐어요</p>}
      {room?.owner && (
        <button type="button" className="secondaryBtn inviteRenew"
          onClick={() => run(async () => {
            await renewJoinCode(id)
            setRoom(await fetchRoom(id))
          })}>
          코드 새로 만들기
        </button>
      )}

      {room && (
        <>
          <p className="inviteDivider">이메일로 초대</p>
          <form className="inviteCodeForm" onSubmit={invite}>
            <input className="darkInput isEmail" type="email" value={email} placeholder="friend@school.kr"
              aria-label="초대할 이메일" onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" className="secondaryBtn" disabled={!email.trim()}>초대</button>
          </form>
        </>
      )}

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        {message && <p className="formNote" role="status">{message}</p>}
        <button type="button" className="primaryBtn" onClick={() => onNavigate('classRoom', { id })}>학급 방으로 가기</button>
      </div>
    </div>
  )
}

export default ClassInvitePage
