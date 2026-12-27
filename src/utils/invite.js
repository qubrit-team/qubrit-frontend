// 초대 링크(?join=코드)로 들어오면 로그인 뒤에도 이어지도록 잠깐 보관한다
const KEY = 'qubrit.pendingJoin'

export const inviteLink = (code) => `${window.location.origin}/?join=${encodeURIComponent(code)}`

export function rememberInvite() {
  const code = new URLSearchParams(window.location.search).get('join')
  if (!code) return
  try {
    sessionStorage.setItem(KEY, code)
  } catch {
    // 저장소를 쓸 수 없으면 링크 참여만 건너뛴다
  }
  window.history.replaceState(null, '', window.location.pathname)
}

export function takeInvite() {
  try {
    const code = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return code
  } catch {
    return null
  }
}
