import StatGrid from './StatGrid'
import '../styles/components/StatCard.css'

// 제목이 붙은 수치 카드
function StatCard({ title, items }) {
  return (
    <section className="statCard">
      <h2>{title}</h2>
      <StatGrid items={items} />
    </section>
  )
}

export default StatCard
