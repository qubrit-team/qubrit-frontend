import '../styles/components/Stepper.css'

function Stepper({ value, min, max, onChange, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="줄이기" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output>{value}</output>
      <button type="button" aria-label="늘리기" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}

export default Stepper
