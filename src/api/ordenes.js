import client from './client'

export const getOrdenes = (params) => client.get('/ordenes', { params })
export const getOrden = (id) => client.get(`/ordenes/${id}`)
export const createOrden = (data) => client.post('/ordenes', data)
