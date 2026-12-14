import { request, getToken } from './http'

export function fetchMaterials({ classroomId = '', subject = '', type = '', favorite = false, q = '', page = 0, size = 20 } = {}) {
  const params = new URLSearchParams({ subject, type, q, page, size })
  if (classroomId) params.set('classroomId', classroomId)
  if (favorite) params.set('favorite', 'true')
  return request(`/api/materials?${params}`)
}

export const fetchMaterial = (id) => request(`/api/materials/${id}`)
export const fetchMaterialSets = (id) => request(`/api/materials/${id}/sets`)
export const deleteMaterial = (id) => request(`/api/materials/${id}`, { method: 'DELETE' })
export const setFavorite = (id, favorite) =>
  request(`/api/materials/${id}/favorite`, { method: favorite ? 'PUT' : 'DELETE' })

export function uploadMaterial({ file, title, subject, description = '', classroomId = '' }) {
  const body = new FormData()
  body.append('file', file)
  body.append('title', title)
  body.append('subject', subject)
  if (description) body.append('description', description)
  if (classroomId) body.append('classroomId', classroomId)
  return request('/api/materials', { method: 'POST', body })
}

// 파일 받기는 인증 헤더가 필요해서 <a href> 대신 fetch로 받는다
export async function downloadMaterial(id) {
  const base = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
  const res = await fetch(`${base}/api/materials/${id}/download`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!res.ok) throw new Error('download failed')
  return res.blob()
}

export const generateFromMaterial = (id, body) =>
  request(`/api/materials/${id}/generate`, { method: 'POST', body: JSON.stringify(body) })
export const generateFromTopic = (body) =>
  request('/api/ai/generate', { method: 'POST', body: JSON.stringify(body) })
