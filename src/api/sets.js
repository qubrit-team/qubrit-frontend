import { request } from './http'

// 공개 문제 세트 검색. sort: 'latest' | 'popular' | 'trust'
export function searchSets({ subject = '', q = '', sort = 'latest', page = 0, size = 20 } = {}) {
  const params = new URLSearchParams({ scope: 'public', subject, q, sort, page, size })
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
