import '../styles/components/MicDialog.css'

// 음성으로 답하기 전에 마이크 권한을 안내한다
function MicDialog({ onAllow, onText, onClose }) {
  return (
    <div className="micBackdrop" onClick={onClose}>
      <div className="micDialog" role="dialog" aria-modal="true" aria-label="마이크 권한 안내" onClick={(e) => e.stopPropagation()}>
        <img src="/assets/illust/mic.png" alt="" width="96" />
        <h2>마이크를 켜야 답할 수 있어요</h2>
        <p>말한 답은 글자로 바꿔 기록하고,<br />녹음 파일은 저장하지 않아요.</p>
        <ol>
          <li>조용한 곳에서 이어폰 마이크를 쓰면 더 정확해요</li>
          <li>권한은 브라우저 설정에서 언제든 끌 수 있어요</li>
        </ol>
        <button type="button" className="micAllow" onClick={onAllow}>마이크 허용하기</button>
        <button type="button" className="micText" onClick={onText}>글로 답하기</button>
      </div>
    </div>
  )
}

export default MicDialog
