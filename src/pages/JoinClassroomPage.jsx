// 초대 코드/링크로 학급 참여
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import { joinClassroom, previewClassroom } from '../api/classrooms'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/ClassInvite.css'

function JoinClassroomPage({ onNavigate, params }) {
  const [code, setCode] = useState(params.code ?? '')
  const [found, setFound] = useState(null) // { code, room }
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const lookup = async (value) => {
    setError('')
    setFound(null)
    try {
      setFound({ code: value, room: await previewClassroom(value) })
    } catch (err) {
      setError(describeError(err))
    }
  }

  // 링크로 들어오면 바로 학급 정보를 보여준다
  useEffect(() => {
    if (!params.code) return undefined
    let ignore = false
    previewClassroom(params.code)
      .then((room) => !ignore && setFound({ code: params.code, room }))
      .catch((err) => !ignore && setError(describeError(err)))
    return () => { ignore = true }
  }, [params.code])

  const submit = async (e) => {
    e.preventDefault()
    if (code.trim()) await lookup(code.trim())
  }

  const join = async () => {
    setBusy(true)
    setError('')
    try {
      const via = params.via === 'LINK' && found.code === params.code ? 'LINK' : 'CODE'
      const res = await joinClassroom(found.code, via)
      // 승인제 학급은 202 + 대기 안내, 바로 참여면 학급 정보가 온다
      if (res?.memberCount != null) onNavigate('classRoom', { id: res.id })
      else setPending(true)
    } catch (err) {
      setError(describeError(err))
    }
    setBusy(false)
  }

  const room = found?.room

  return (
    <div className="screen formScreen invitePage">
      <StepHeader onClose={() => onNavigate('classroom')} />
      <img className="inviteArt" src="/assets/illust/school.png" alt="" width="133" height="133" />

      {room ? (
        <>
          <p className="inviteFrom">{room.ownerNickname}님이 초대했어요</p>
          <h1 className="inviteName">{room.name}</h1>
          <p className="inviteMeta">
            {[room.school, room.grade && `${room.grade}학년`, room.subjects?.join('·')].filter(Boolean).join(' · ')}
          </p>
          <dl className="inviteStats">
            <div><dt>멤버</dt><dd>{room.memberCount}</dd></div>
            <div><dt>학교 기출</dt><dd>{room.examCount}</dd></div>
            <div><dt>친구 문제</dt><dd>{room.friendCount}</dd></div>
          </dl>
        </>
      ) : (
        <h1 className="inviteName">학급 참여하기</h1>
      )}

      <p className="inviteDivider">{params.code ? '다른 코드가 있다면' : '초대 코드를 입력해 주세요'}</p>
      <form className="inviteCodeForm" onSubmit={submit}>
        <input className="darkInput" value={code} maxLength={12} placeholder="HB2-3M" aria-label="초대 코드 입력"
          onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button type="submit" className="secondaryBtn" disabled={!code.trim()}>확인</button>
      </form>

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        {pending && <p className="formNote" role="status">참여를 신청했어요. 방장이 수락하면 들어갈 수 있어요.</p>}
        <p className="formNote">참여하면 내 닉네임과 풀이 기록이 학급 멤버에게 보여요</p>
        {room?.joined ? (
          <button type="button" className="primaryBtn" onClick={() => onNavigate('classRoom', { id: room.id })}>학급 방으로 가기</button>
        ) : (
          <button type="button" className="primaryBtn" disabled={!room || busy || pending} onClick={join}>학급 참여하기</button>
        )}
      </div>
    </div>
  )
}

export default JoinClassroomPage
