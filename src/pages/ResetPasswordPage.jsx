// 새 비밀번호 설정 (이메일 인증 뒤)
import { useState } from 'react'
import BackButton from '../components/BackButton'
import TextField from '../components/TextField'
import Button from '../components/Button'
import PasswordRules from '../components/PasswordRules'
import { resetPassword } from '../api/auth'
import { describeError } from '../api/http'
import { checkPassword } from '../utils/password'
import '../styles/ForgotPasswordPage.css'

function ResetPasswordPage({ onNavigate, params }) {
  const { email, code } = params
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const rules = checkPassword(password)
  const valid = rules.letterDigit && rules.length && rules.special
  const mismatch = confirm.length > 0 && confirm !== password

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await resetPassword(email, code, password)
      setDone(true)
    } catch (err) {
      setError(describeError(err))
    }
    setBusy(false)
  }

  const eye = (
    <button type="button" aria-label={show ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={show}
      onClick={() => setShow((v) => !v)}>
      <img src="/assets/login/eye.svg" alt="" width="20" height="20" />
    </button>
  )

  return (
    <form className="screen forgotPage" onSubmit={submit}>
      <BackButton src="/assets/signup/back.svg" onClick={() => onNavigate(done ? 'login' : 'forgot')} />
      <img className="forgotMascot" src="/assets/illust/surprised.png" alt="" width="63" height="80" />
      <h1 className="screenTitle">새 비밀번호를<br />설정해주세요</h1>
      <p className="screenDesc">{email}</p>

      {done ? (
        <p className="forgotDone" role="status">비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.</p>
      ) : (
        <>
          <TextField label="새 비밀번호" type={show ? 'text' : 'password'} maxLength={64} value={password}
            onChange={(e) => setPassword(e.target.value)} side={eye}>
            <PasswordRules password={password} />
          </TextField>
          <TextField label="새 비밀번호 확인" type={show ? 'text' : 'password'} value={confirm}
            onChange={(e) => setConfirm(e.target.value)} side={eye}
            status={mismatch ? 'error' : 'default'} message={mismatch ? '비밀번호가 일치하지 않아요' : undefined} />
        </>
      )}

      <div className="screenSpacer" />
      {error && <p className="fieldMsg forgotError" role="alert">{error}</p>}
      {done
        ? <Button onClick={() => onNavigate('login')}>로그인하러 가기</Button>
        : <Button type="submit" disabled={!valid || confirm !== password || busy}>변경하기</Button>}
    </form>
  )
}

export default ResetPasswordPage
