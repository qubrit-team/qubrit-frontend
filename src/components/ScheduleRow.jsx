import { dateParts, ddayLabel } from '../utils/dday'
import '../styles/components/FeedRow.css'

function ScheduleRow({ schedule, onDelete }) {
  const date = dateParts(schedule.date)
  return (
    <div className="feedRow">
      <div className="dateBadge"><span>{date.month}</span><b>{date.day}</b></div>
      <div className="feedBody">
        <p className="feedTitle">{schedule.title}</p>
        <p className="feedMeta"><b>{[date.text, schedule.period].filter(Boolean).join(' ')}</b></p>
      </div>
      <span className="feedDday">{ddayLabel(schedule.dday)}</span>
      {onDelete && <button type="button" className="feedDelete" onClick={onDelete}>삭제</button>}
    </div>
  )
}

export default ScheduleRow
