import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProductos, createProducto, updateProducto, desactivarProducto, activarProducto } from '../api/productos'
import { getCategorias } from '../api/categorias'
import Modal from '../components/Modal'
import Badge from '../components/Badge'
import Pagination from '../components/Pagination'
import styles from './Page.module.css'
import { confirmDeactivate, toastSuccess, toastError } from '../lib/swal'

const INITIAL_FILTERS = { nombre: '', categoriaId: '', estado: '', page: 1, pageSize: 10 }

export default function ProductosPage() {
  const { isAdmin } = useAuth()
  const [data, setData] = useState({ items: [], totalCount: 0, totalPages: 1 })
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadCategorias = useCallback(async () => {
    try {
      const { data } = await getCategorias()
      setCategorias(data)
    } catch {}
  }, [])

  const load = useCallback(async (f = filters) => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (f.nombre) params.nombre = f.nombre
      if (f.categoriaId) params.categoriaId = f.categoriaId
      if (f.estado !== '') params.estado = f.estado === 'true'
      params.page = f.page
      params.pageSize = f.pageSize
      const { data } = await getProductos(params)
      setData(data)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCategorias()
    load(INITIAL_FILTERS)
  }, [])

  const applyFilters = () => {
    const updated = { ...filters, page: 1 }
    setFilters(updated)
    load(updated)
  }

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS)
    load(INITIAL_FILTERS)
  }

  const changePage = (p) => {
    const updated = { ...filters, page: p }
    setFilters(updated)
    load(updated)
  }

  const openCreate = () => {
    setForm({ nombre: '', descripcion: '', precio: '', stock: '', categoriaId: '' })
    setFormError('')
    setModal({ mode: 'create' })
  }

  const openEdit = (prod) => {
    setForm({
      nombre: prod.nombre,
      descripcion: prod.descripcion || '',
      precio: prod.precio,
      stock: prod.stock,
      categoriaId: prod.categoriaId,
    })
    setFormError('')
    setModal({ mode: 'edit', data: prod })
  }

  const closeModal = () => setModal(null)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    if (!form.nombre?.trim()) return 'El nombre es requerido'
    if (!form.precio || isNaN(form.precio) || Number(form.precio) <= 0) return 'El precio debe ser mayor a 0'
    if (form.stock === '' || isNaN(form.stock) || Number(form.stock) < 0) return 'El stock no puede ser negativo'
    if (!form.categoriaId) return 'Selecciona una categoría'
    return ''
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { setFormError(err); return }
    setSaving(true)
    setFormError('')
    const payload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
      categoriaId: Number(form.categoriaId),
    }
    try {
      if (modal.mode === 'create') {
        await createProducto(payload)
        toastSuccess('Producto creado correctamente')
      } else {
        await updateProducto(modal.data.id, payload)
        toastSuccess('Producto actualizado correctamente')
      }
      closeModal()
      load(filters)
    } catch (e) {
      setFormError(e.response?.data?.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleDesactivar = async (prod) => {
    const { isConfirmed } = await confirmDeactivate(prod.nombre)
    if (!isConfirmed) return
    try {
      await desactivarProducto(prod.id)
      toastSuccess('Producto desactivado')
      load(filters)
    } catch (e) {
      toastError(e.response?.data?.message || 'Error al desactivar')
    }
  }

  const handleActivar = async (prod) => {
    try {
      await activarProducto(prod.id)
      toastSuccess('Producto activado')
      load(filters)
    } catch (e) {
      toastError(e.response?.data?.message || 'Error al activar')
    }
  }

  const activasCategorias = categorias.filter((c) => c.estado)

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Productos</h1>
          <p className={styles.pageSubtitle}>
            {data.totalCount} producto{data.totalCount !== 1 ? 's' : ''} encontrado{data.totalCount !== 1 ? 's' : ''}
          </p>
        </div>
        {isAdmin && (
          <button className={styles.btnPrimary} onClick={openCreate}>
            + Nuevo producto
          </button>
        )}
      </div>

      {error && <p className={styles.errorMsg}>{error}</p>}

      <div className={styles.card}>
        <div className={styles.filters}>
          <input
            className={styles.filterInput}
            placeholder="Buscar por nombre..."
            value={filters.nombre}
            onChange={(e) => setFilters({ ...filters, nombre: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          />
          <select
            className={styles.filterSelect}
            value={filters.categoriaId}
            onChange={(e) => setFilters({ ...filters, categoriaId: e.target.value })}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
          <select
            className={styles.filterSelect}
            value={filters.estado}
            onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
          >
            <option value="">Todos los estados</option>
            <option value="true">Activo</option>
            <option value="false">Inactivo</option>
          </select>
          <button className={styles.btnPrimary} onClick={applyFilters}>Buscar</button>
          <button className={styles.btnSecondary} onClick={resetFilters}>Limpiar</button>
        </div>

        {loading ? (
          <p className={styles.loading}>Cargando...</p>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  {isAdmin && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6} className={styles.empty}>
                      Sin productos
                    </td>
                  </tr>
                ) : (
                  data.items.map((prod) => (
                    <tr key={prod.id}>
                      <td>{prod.id}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{prod.nombre}</div>
                        {prod.descripcion && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: '2px' }}>
                            {prod.descripcion.length > 60
                              ? prod.descripcion.slice(0, 60) + '…'
                              : prod.descripcion}
                          </div>
                        )}
                      </td>
                      <td>{prod.categoriaNombre}</td>
                      <td>S/ {Number(prod.precio).toFixed(2)}</td>
                      <td>{prod.stock}</td>
                      <td><Badge active={prod.estado} /></td>
                      {isAdmin && (
                        <td>
                          <div className={styles.actions}>
                            <button className={styles.btnEdit} onClick={() => openEdit(prod)}>
                              Editar
                            </button>
                            {prod.estado ? (
                              <button className={styles.btnDanger} onClick={() => handleDesactivar(prod)}>
                                Desactivar
                              </button>
                            ) : (
                              <button className={styles.btnSuccess} onClick={() => handleActivar(prod)}>
                                Activar
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <Pagination page={filters.page} totalPages={data.totalPages} onChange={changePage} />
          </>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Nuevo producto' : 'Editar producto'}
          onClose={closeModal}
        >
          <form onSubmit={handleSave} className={styles.modalForm}>
            <div className={styles.field}>
              <label>Nombre *</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre del producto" autoFocus />
            </div>
            <div className={styles.field}>
              <label>Descripción</label>
              <textarea name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Descripción del producto" />
            </div>
            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label>Precio (S/) *</label>
                <input name="precio" type="number" min="0.01" step="0.01" value={form.precio} onChange={handleChange} placeholder="0.00" />
              </div>
              <div className={styles.field}>
                <label>Stock *</label>
                <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} placeholder="0" />
              </div>
            </div>
            <div className={styles.field}>
              <label>Categoría *</label>
              <select name="categoriaId" value={form.categoriaId} onChange={handleChange}>
                <option value="">Selecciona una categoría</option>
                {activasCategorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
            {formError && <p className={styles.formError}>{formError}</p>}
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnSecondary} onClick={closeModal}>Cancelar</button>
              <button type="submit" className={styles.btnPrimary} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
