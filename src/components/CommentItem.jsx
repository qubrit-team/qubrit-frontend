import { timeAgo } from '../utils/time'
import '../styles/components/CommentItem.css'

const TYPE_LABEL = { QUESTION: '질문', ERROR: '오류 제보' }

function CommentItem({ comment, onLike, onReply, onReport, onDelete }) {
  const meta = [comment.nickname, comment.setOwner && '출제자', TYPE_LABEL[comment.type], timeAgo(comment.createdAt)]
  return (
    <div className="commentItem">
      <p className="commentMeta">{meta.filter(Boolean).join(' · ')}</p>
      <p className="commentBody">{comment.content}</p>
      <div className="commentActions">
        <button type="button" aria-pressed={comment.liked} onClick={() => onLike(comment)}>👍 {comment.likeCount}</button>
        {onReply && <button type="button" onClick={() => onReply(comment)}>답글</button>}
        {comment.mine
          ? <button type="button" onClick={() => onDelete(comment)}>삭제</button>
          : <button type="button" onClick={() => onReport(comment)}>신고</button>}
      </div>
    </div>
  )
}

export default CommentItem
