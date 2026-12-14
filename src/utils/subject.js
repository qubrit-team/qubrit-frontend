// 좁은 칸에 쓰는 과목 줄임말
const SHORT_NAMES = { 데이터베이스: 'DB' }
export const shortSubject = (name) => SHORT_NAMES[name] ?? name
