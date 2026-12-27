import { request } from './http'

export function fetchComments(setId, { sort = 'latest', type = '' } = {}) {
  const params = new URLSearchParams({ sort })
  if (type) params.set('type', type)
  return request(`/api/sets/${setId}/comments?${params}`)
}

export const postComment = (setId, { content, type = 'GENERAL', parentId = null }) =>
  request(`/api/sets/${setId}/comments`, { method: 'POST', body: JSON.stringify({ content, type, parentId }) })
export const deleteComment = (id) => request(`/api/comments/${id}`, { method: 'DELETE' })
export const likeComment = (id) => request(`/api/comments/${id}/like`, { method: 'POST' })
export const sendReport = (body) => request('/api/reports', { method: 'POST', body: JSON.stringify(body) })
