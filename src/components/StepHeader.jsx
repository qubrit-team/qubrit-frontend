import '../styles/components/StepHeader.css'

// 작성 흐름 상단: 닫기(또는 뒤로) 버튼 + 오른쪽 단계 표시
function StepHeader({ back = false, onClose, note, children }) {
  return (
    <header className="stepHeader">
      <button type="button" className="stepHeaderBtn" aria-label={back ? '뒤로가기' : '닫기'} onClick={onClose}>
        <img src={back ? '/assets/backBtnWhite.svg' : '/assets/search/close.svg'} alt="" width="22" height="22" />
      </button>
      {note && <span className="stepHeaderNote">{note}</span>}
      <span className="stepHeaderRight">{children}</span>
    </header>
  )
}

export default StepHeader
