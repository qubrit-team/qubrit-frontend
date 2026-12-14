import { request } from './http'

export const fetchSchedules = () => request('/api/schedules')
export const addSchedule = (body) => request('/api/schedules', { method: 'POST', body: JSON.stringify(body) })
export const deleteSchedule = (id) => request(`/api/schedules/${id}`, { method: 'DELETE' })
// 내 학급의 최근 공지
export const fetchNotices = () => request('/api/notices')
