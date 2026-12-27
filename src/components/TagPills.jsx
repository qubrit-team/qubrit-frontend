import '../styles/components/TagPills.css'

function TagPills({ items }) {
  if (items.length === 0) return null
  return (
    <ul className="tagPills">
      {items.map((t) => <li key={t}>#{t}</li>)}
    </ul>
  )
}

export default TagPills
