import '../styles/components/ChoiceEditor.css'

const MAX_CHOICES = 6

// 객관식 보기 입력. 원을 누르면 정답으로 표시한다
function ChoiceEditor({ choices, onChange }) {
  const markCorrect = (index) => onChange(choices.map((c, i) => ({ ...c, correct: i === index })))
  const edit = (index, content) => onChange(choices.map((c, i) => (i === index ? { ...c, content } : c)))
  const remove = (index) => onChange(choices.filter((_, i) => i !== index))

  return (
    <div className="choiceEditor">
      {choices.map((c, i) => (
        <div key={i} className={`choiceRow ${c.correct ? 'isCorrect' : ''}`}>
          <button type="button" className="choiceMark" aria-pressed={c.correct}
            aria-label={`${i + 1}번 보기를 정답으로`} onClick={() => markCorrect(i)} />
          <input value={c.content} maxLength={500} placeholder="보기를 입력해주세요"
            aria-label={`${i + 1}번 보기`} onChange={(e) => edit(i, e.target.value)} />
          {choices.length > 2 && (
            <button type="button" className="choiceRemove" aria-label={`${i + 1}번 보기 삭제`} onClick={() => remove(i)}>×</button>
          )}
        </div>
      ))}
      {choices.length < MAX_CHOICES && (
        <button type="button" className="choiceAdd" onClick={() => onChange([...choices, { content: '', correct: false }])}>
          + 보기 추가
        </button>
      )}
    </div>
  )
}

export default ChoiceEditor
