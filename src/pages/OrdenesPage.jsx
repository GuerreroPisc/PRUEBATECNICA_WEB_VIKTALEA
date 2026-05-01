import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getOrdenes, createOrden } from '../api/ordenes'
import { getProductos } from '../api/productos'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import styles from './Page.module.css'
import ordenStyles from './OrdenesPage.module.css'
import { toastSuccess, toastError } from '../lib/swal'

const INITIAL_FILTERS = { estado: '', fechaDesde: '', fechaHasta: '', page: 1, pageSize: 10 }

export default function OrdenesPage() {
  const navigate = useNavigate()
  const [data, setData] = useState({ items: [], totalCount: 0, totalPages: 1 })
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Modal crear orden
  const [showCreate, setShowCreate] = useState(false)
  const [productos, setProductos] = useState([])
  const [orderItems, setOrderItems] = useState([]) // { productoId, cantidad, producto }
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)
  const [prodSearch, setProdSearch] = useState('')

  const load = useCallback(async (f = filters) => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (f.estado) params.estado = f.estado
      if (f.fechaDesde) params.fechaDesde = f.fechaDesde
      if (f.fechaHasta) params.fechaHasta = f.fechaHasta
      params.page = f.page
      params.pageSize = f.pageSize
      const { data } = await getOrdenes(params)
      setData(data)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al cargar órdenes')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadProductos = async () => {
    try {
      const { data } = await getProductos({ estado: true, pageSize: 100 })
      setProductos(data.items)
    } catch {}
  }

  useEffect(() => { load(INITIAL_FILTERS) }, [])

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

  const openCreate = async () => {
    setOrderItems([])
    setCreateError('')
    setProdSearch('')
    await loadProductos()
    setShowCreate(true)
  }

  const addItem = (prod) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.productoId === prod.id)
      if (existing) {
        return prev.map((i) =>
          i.productoId === prod.id
            ? { ...i, cantidad: Math.min(i.cantidad + 1, prod.stock) }
            : i
        )
      }
      return [...prev, { productoId: prod.id, cantidad: 1, producto: prod }]
    })
  }

  const updateCantidad = (productoId, val) => {
    const prod = orderItems.find((i) => i.productoId === productoId)?.producto
    const max = prod?.stock ?? 999
    const cantidad = Math.max(1, Math.min(Number(val), max))
    setOrderItems((prev) =>
      prev.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i))
    )
  }

  const removeItem = (productoId) => {
    setOrderItems((prev) => prev.filter((i) => i.productoId !== productoId))
  }

  const totalOrden = orderItems.reduce(
    (sum, i) => sum + i.cantidad * i.producto.precio,
    0
  )

  const handleCreate = async () => {
    if (orderItems.length === 0) { setCreateError('Agrega al menos un producto'); return }
    setCreating(true)
    setCreateError('')
    try {
      await createOrden({
        items: orderItems.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
      })
      setShowCreate(false)
      toastSuccess('Orden registrada correctamente')
      load(filters)
    } catch (e) {
      setCreateError(e.response?.data?.message || 'Error al crear la orden')
    } finally {
      setCreating(false)
    }
  }

  const filteredProds = prodSearch
    ? productos.filter((p) =>
        p.nombre.toLowerCase().includes(prodSearch.toLowerCase())
      )
    : productos

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('es-PE', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    })

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Órdenes</h1>
          <p className={styles.pageSubtitle}>
            {data.totalCount} orden{data.totalCount !== 1 ? 'es' : ''} registrada{data.totalCount !== 1 ? 's' : ''}
          </p>
        </div>
        <button className={styles.btnPrimary} onClick={openCreate}>
          + Nueva orden
        </button>
      </div>

      {error && <p className={styles.errorMsg}>{error}</p>}

      <div className={styles.card}>
        <div className={styles.filters}>
          <select
            className={styles.filterSelect}
            value={filters.estado}
            onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
          >
            <option value="">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
          </select>
          <input
            type="date"
            className={styles.filterInput}
            value={filters.fechaDesde}
            onChange={(e) => setFilters({ ...filters, fechaDesde: e.target.value })}
            title="Fecha desde"
          />
          <input
            type="date"
            className={styles.filterInput}
            value={filters.fechaHasta}
            onChange={(e) => setFilters({ ...filters, fechaHasta: e.target.value })}
            title="Fecha hasta"
          />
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
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles.empty}>Sin órdenes</td>
                  </tr>
                ) : (
                  data.items.map((ord) => (
                    <tr key={ord.id}>
                      <td>#{ord.id}</td>
                      <td>{formatDate(ord.fecha)}</td>
                      <td>
                        <span className={ordenStyles.estadoBadge}>{ord.estado}</span>
                      </td>
                      <td>{ord.cantidadItems}</td>
                      <td style={{ fontWeight: 600 }}>S/ {Number(ord.total).toFixed(2)}</td>
                      <td>
                        <button
                          className={styles.btnGhost}
                          onClick={() => navigate(`/ordenes/${ord.id}`)}
                        >
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <Pagination page={filters.page} totalPages={data.totalPages} onChange={changePage} />
          </>
        )}
      </div>

      {showCreate && (
        <Modal title="Nueva orden" onClose={() => setShowCreate(false)} size="lg">
          <div className={ordenStyles.createLayout}>
            <div className={ordenStyles.prodList}>
              <p className={ordenStyles.sectionLabel}>Productos disponibles</p>
              <input
                className={styles.filterInput}
                style={{ width: '100%', marginBottom: '0.75rem' }}
                placeholder="Buscar producto..."
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
              />
              <div className={ordenStyles.prodScroll}>
                {filteredProds.length === 0 ? (
                  <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem' }}>
                    Sin productos disponibles
                  </p>
                ) : (
                  filteredProds.map((prod) => (
                    <div key={prod.id} className={ordenStyles.prodCard}>
                      <div className={ordenStyles.prodInfo}>
                        <span className={ordenStyles.prodNombre}>{prod.nombre}</span>
                        <span className={ordenStyles.prodMeta}>
                          S/ {Number(prod.precio).toFixed(2)} · Stock: {prod.stock}
                        </span>
                      </div>
                      <button
                        className={styles.btnEdit}
                        onClick={() => addItem(prod)}
                        disabled={prod.stock === 0}
                      >
                        + Agregar
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={ordenStyles.orderSummary}>
              <p className={ordenStyles.sectionLabel}>Resumen de la orden</p>
              {orderItems.length === 0 ? (
                <p className={ordenStyles.emptyOrder}>Ningún producto seleccionado</p>
              ) : (
                <div className={ordenStyles.itemsList}>
                  {orderItems.map((item) => (
                    <div key={item.productoId} className={ordenStyles.orderItem}>
                      <div className={ordenStyles.orderItemName}>{item.producto.nombre}</div>
                      <div className={ordenStyles.orderItemControls}>
                        <input
                          type="number"
                          min="1"
                          max={item.producto.stock}
                          value={item.cantidad}
                          onChange={(e) => updateCantidad(item.productoId, e.target.value)}
                          className={ordenStyles.cantidadInput}
                        />
                        <span className={ordenStyles.orderItemSubtotal}>
                          S/ {(item.cantidad * item.producto.precio).toFixed(2)}
                        </span>
                        <button
                          className={styles.btnDanger}
                          onClick={() => removeItem(item.productoId)}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className={ordenStyles.totalRow}>
                    <span>Total</span>
                    <span className={ordenStyles.totalValue}>S/ {totalOrden.toFixed(2)}</span>
                  </div>
                </div>
              )}

              {createError && <p className={styles.formError} style={{ marginTop: '0.75rem' }}>{createError}</p>}

              <div className={styles.modalFooter}>
                <button className={styles.btnSecondary} onClick={() => setShowCreate(false)}>
                  Cancelar
                </button>
                <button
                  className={styles.btnPrimary}
                  onClick={handleCreate}
                  disabled={creating || orderItems.length === 0}
                >
                  {creating ? 'Registrando...' : 'Registrar orden'}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
