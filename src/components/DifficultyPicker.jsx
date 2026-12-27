import '../styles/components/DifficultyPicker.css'

const LEVELS = [['EASY', '하'], ['MEDIUM', '중'], ['HARD', '상']]

function DifficultyPicker({ value, onChange }) {
  return (
    <div className="difficultyPicker" role="radiogroup" aria-label="난이도">
      {LEVELS.map(([key, label]) => (
        <button key={key} type="button" role="radio" aria-checked={value === key}
          className={`darkPill ${value === key ? 'isOn' : ''}`} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default DifficultyPicker
