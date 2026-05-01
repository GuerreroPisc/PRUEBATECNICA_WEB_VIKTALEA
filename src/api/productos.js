import client from './client'

export const getProductos = (params) => client.get('/productos', { params })
export const getProducto = (id) => client.get(`/productos/${id}`)
export const createProducto = (data) => client.post('/productos', data)
export const updateProducto = (id, data) => client.put(`/productos/${id}`, data)
export const desactivarProducto = (id) => client.patch(`/productos/${id}/desactivar`)
export const activarProducto = (id) => client.patch(`/productos/${id}/activar`)
