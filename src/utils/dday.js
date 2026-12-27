const DAYS = ['일', '월', '화', '수', '목', '금', '토']

export const ddayLabel = (n) => (n === 0 ? 'D-DAY' : `D-${n}`)

// '2026-11-09' → { month: '11월', day: 9, text: '11.9 (월)' }
export function dateParts(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return { month: `${m}월`, day: d, text: `${m}.${d} (${DAYS[new Date(y, m - 1, d).getDay()]})` }
}
