import { request } from './http'

export const fetchInterviewMajors = () => request('/api/interviews/majors')
export const startInterview = (body) => request('/api/interviews', { method: 'POST', body: JSON.stringify(body) })
export const saveAnswer = (id, position, body) =>
  request(`/api/interviews/${id}/answers/${position}`, { method: 'PUT', body: JSON.stringify(body) })
export const finishInterview = (id) => request(`/api/interviews/${id}/finish`, { method: 'POST' })
export const fetchInterviews = () => request('/api/interviews')
export const fetchInterview = (id) => request(`/api/interviews/${id}`)
