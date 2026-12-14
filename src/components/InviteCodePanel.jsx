import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { inviteLink } from '../utils/invite'
import '../styles/components/InviteCodePanel.css'

// 초대 코드 + 코드/링크 복사, QR, 공유
function InviteCodePanel({ code, note, roomName }) {
  const [qr, setQr] = useState('')
  const [showQr, setShowQr] = useState(false)
  const [toast, setToast] = useState('')
  const link = inviteLink(code)

  useEffect(() => {
    QRCode.toDataURL(link, { width: 440, margin: 2 }).then(setQr).catch(() => setQr(''))
  }, [link])

  const copy = async (text, message) => {
    try {
      await navigator.clipboard.writeText(text)
      setToast(message)
    } catch {
      setToast(text)
    }
  }

  const share = async () => {
    if (!navigator.share) return copy(link, '링크를 복사했어요')
    try {
      await navigator.share({ title: roomName, text: `${roomName} 초대 코드 ${code}`, url: link })
    } catch (err) {
      if (err.name !== 'AbortError') setToast('공유할 수 없어요')
    }
  }

  return (
    <div className="invitePanel">
      <p className="invitePanelLabel">초대 코드</p>
      <p className="invitePanelCode">{code}</p>
      {note && <p className="invitePanelNote">{note}</p>}
      <div className="invitePanelActions">
        <button type="button" onClick={() => copy(code, '코드를 복사했어요')}>코드 복사</button>
        <button type="button" onClick={() => copy(link, '링크를 복사했어요')}>링크 복사</button>
        <button type="button" aria-expanded={showQr} onClick={() => setShowQr((v) => !v)}>QR 코드</button>
        <button type="button" onClick={share}>공유하기</button>
      </div>
      {showQr && qr && <img className="invitePanelQr" src={qr} alt="초대 링크 QR 코드" width="220" height="220" />}
      {toast && <p className="invitePanelNote" role="status">{toast}</p>}
    </div>
  )
}

export default InviteCodePanel
