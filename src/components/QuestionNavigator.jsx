import '../styles/components/QuestionNavigator.css'

// 문항 목록 시트: 번호를 눌러 이동하고, 남은 문제를 확인한 뒤 제출한다
function QuestionNavigator({ questions, current, answeredIds, busy, onSelect, onSubmit, onClose }) {
  const solved = questions.filter((q) => answeredIds.has(q.id)).length
  const left = questions.map((q, i) => (answeredIds.has(q.id) ? null : i)).filter((i) => i !== null)
  const leftLabel = left.slice(0, 5).map((i) => `${i + 1}번`).join(', ') + (left.length > 5 ? ' 등' : '')

  return (
    <div className="navigatorOverlay" onClick={onClose}>
      <div className="navigatorSheet" role="dialog" aria-label="문항 목록" onClick={(e) => e.stopPropagation()}>
        <div className="navigatorHead">
          <strong>문항 목록</strong>
          <strong>{solved}/{questions.length}</strong>
        </div>
        <p className="navigatorSub">지금까지 {solved}개 풀었어요</p>
        <div className="navigatorGrid">
          {questions.map((q, i) => (
            <button key={q.id} type="button" onClick={() => onSelect(i)}
              className={`navigatorCell ${i === current ? 'isCurrent' : ''} ${answeredIds.has(q.id) ? 'isAnswered' : ''}`}>
              {i + 1}
            </button>
          ))}
        </div>
        {left.length > 0 && (
          <div className="navigatorLeft">
            <span aria-hidden="true" className="navigatorMark">!</span>
            <span className="navigatorLeftText">
              <strong>{leftLabel}을 아직 안 풀었어요</strong>
              <small>제출하면 오답으로 처리돼요</small>
            </span>
            <button type="button" onClick={() => onSelect(left[0])}>이동</button>
          </div>
        )}
        <div className="navigatorActions">
          <button type="button" onClick={onClose}>계속 풀기</button>
          <button type="button" className="isPrimary" disabled={busy} onClick={onSubmit}>
            {left.length > 0 ? '그래도 제출하기' : '제출하기'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default QuestionNavigator
