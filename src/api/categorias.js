import client from './client'

export const getCategorias = () => client.get('/categorias')
export const getCategoria = (id) => client.get(`/categorias/${id}`)
export const createCategoria = (data) => client.post('/categorias', data)
export const updateCategoria = (id, data) => client.put(`/categorias/${id}`, data)
export const desactivarCategoria = (id) => client.patch(`/categorias/${id}/desactivar`)
export const activarCategoria = (id) => client.patch(`/categorias/${id}/activar`)
