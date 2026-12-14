import { isBlank, questionError } from '../utils/draft'
import '../styles/components/QuestionSlots.css'

// 문항 번호 칸: 작성 완료 / 오류 있음 / 미작성. 순서 바꾸기 중에는 눌러서 앞으로 옮긴다
function QuestionSlots({ questions, current, onSelect, onAdd }) {
  return (
    <div className="questionSlots">
      {questions.map((q, i) => {
        const state = isBlank(q) ? 'isEmpty' : questionError(q) ? 'isError' : 'isDone'
        return (
          <button key={i} type="button" aria-current={i === current}
            className={`questionSlot ${state} ${i === current ? 'isCurrent' : ''}`} onClick={() => onSelect(i)}>
            {i + 1}
          </button>
        )
      })}
      {onAdd && <button type="button" className="questionSlot isAdd" aria-label="문항 추가" onClick={onAdd}>+</button>}
    </div>
  )
}

export default QuestionSlots
