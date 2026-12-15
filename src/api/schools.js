import { request } from './http'

// 학교 이름 검색: [{ id, name, region }]
export const searchSchools = (query) => request(`/api/schools?query=${encodeURIComponent(query)}`)

export const requestSchool = (name) =>
  request('/api/schools/requests', { method: 'POST', body: JSON.stringify({ name }) })

export const fetchDepartments = (name) => request(`/api/schools/departments?name=${encodeURIComponent(name)}`)
