import { request } from './http'

// 공개 문제 세트 검색. sort: 'latest' | 'popular' | 'trust'
export function searchSets({
  subject = '', q = '', sort = 'latest', page = 0, size = 20,
  department = '', grade = '', difficulty = [], minTrust = 0, type = [], tag = [], excludeSolved = false,
} = {}) {
  const params = new URLSearchParams({ scope: 'public', subject, q, sort, page, size })
  if (department) params.set('department', department)
  if (grade) params.set('grade', grade)
  if (minTrust > 0) params.set('minTrust', minTrust)
  if (excludeSolved) params.set('excludeSolved', 'true')
  difficulty.forEach((v) => params.append('difficulty', v))
  type.forEach((v) => params.append('type', v))
  tag.forEach((v) => params.append('tag', v))
  return request(`/api/sets?${params}`)
}

// 세트 상세(풀이자에게는 정답/해설이 빠진 문제 목록)
export const fetchSet = (id) => request(`/api/sets/${id}`)

// 내가 만든 세트
export function fetchMySets({ page = 0, size = 20 } = {}) {
  const params = new URLSearchParams({ scope: 'mine', page, size })
  return request(`/api/sets?${params}`)
}

export const createSet = (body) => request('/api/sets', { method: 'POST', body: JSON.stringify(body) })
export const updateSet = (id, body) => request(`/api/sets/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const publishSet = (id) => request(`/api/sets/${id}/publish`, { method: 'POST' })

export const addQuestion = (setId, body) =>
  request(`/api/sets/${setId}/questions`, { method: 'POST', body: JSON.stringify(body) })
export const updateQuestion = (id, body) =>
  request(`/api/questions/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const deleteQuestion = (id) => request(`/api/questions/${id}`, { method: 'DELETE' })
export const deleteSet = (id) => request(`/api/sets/${id}`, { method: 'DELETE' })
export const fetchTags = () => request('/api/sets/tags')

export const voteQuestion = (questionId, vote, reason = null) =>
  request(`/api/questions/${questionId}/votes`, { method: 'POST', body: JSON.stringify({ vote, reason }) })
