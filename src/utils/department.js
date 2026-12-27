const RULES = [
  [/디자인/, null, 'pencil'],
  [/소프트|컴퓨터|웹|정보|인공지능|AI/i, '소프트웨어과', 'major-software'],
  [/기계|로봇|자동차/, '기계과', 'major-machine'],
  [/전자|반도체/, '전자과', 'major-electronics'],
  [/전기/, '전기과', 'major-electric'],
  [/회계|경영|금융/, '회계과', 'major-accounting'],
  [/조리|제과|식품/, '조리과', 'major-cooking'],
]

const match = (name = '') => RULES.find(([pattern]) => pattern.test(name))

export const departmentIcon = (name) => `/assets/illust/${match(name)?.[2] ?? 'school'}.png`

// 면접 질문이 준비된 전공 중 가장 가까운 것
export const interviewMajor = (name) => match(name)?.[1] ?? null
