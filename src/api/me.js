import { request } from './http'

export const fetchProfile = () => request('/api/me/profile')
export const saveProfile = (body) => request('/api/me/profile', { method: 'PUT', body: JSON.stringify(body) })
