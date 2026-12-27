import '../styles/components/StepProgress.css'

function StepProgress({ step, total }) {
  return (
    <div className="stepProgress" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={total}>
      {Array.from({ length: total }, (_, i) => <span key={i} className={i < step ? 'isOn' : ''} />)}
    </div>
  )
}

export default StepProgress
