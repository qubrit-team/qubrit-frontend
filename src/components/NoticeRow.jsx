import { timeAgo } from '../utils/time'
import '../styles/components/FeedRow.css'

function NoticeRow({ notice, onClick }) {
  return (
    <button type="button" className="feedRow" onClick={onClick}>
      <span className="noticeBadge"><img src="/assets/home/megaphone.svg" alt="" width="38" height="38" /></span>
      <span className="feedBody">
        <span className="feedTitle feedTitleNotice">{notice.classroomName} · {notice.content}</span>
        <span className="feedMeta">학급 공지 · {timeAgo(notice.createdAt)}</span>
      </span>
      <img src="/assets/home/chevron.svg" alt="" width="18" height="18" />
    </button>
  )
}

export default NoticeRow
