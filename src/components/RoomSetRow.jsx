import '../styles/components/RoomSetRow.css'

// 학급 기출/친구 문제 한 줄. 오른쪽: 풀기 / 진행도 / 다시 풀기 / 준비 중
function RoomSetRow({ item, title, sub, onOpen, onSolve }) {
  const { ready, answeredCount, done, questionCount, dday } = item
  return (
    <li className="roomSetRow">
      <button type="button" className="roomSetMain" disabled={!ready} onClick={onOpen}>
        <span className="roomSetIcon"><img src="/assets/illust/book.png" alt="" width="34" height="34" /></span>
        <span className="roomSetText">
          <strong>{title}</strong>
          <small>{sub}{dday != null && !done && <b> · 과제 D-{dday}</b>}</small>
        </span>
      </button>
      {!ready ? <span className="roomSetState">준비 중</span>
        : answeredCount != null ? (
          <button type="button" className="roomSetProgress" onClick={onSolve} aria-label="이어 풀기">
            <b>{answeredCount}</b>/{questionCount}
          </button>
        ) : done ? (
          <button type="button" className="roomSetAgain" onClick={onSolve} aria-label="다시 풀기">▶</button>
        ) : (
          <button type="button" className="roomSetSolve" onClick={onSolve}>풀기</button>
        )}
    </li>
  )
}

export default RoomSetRow
