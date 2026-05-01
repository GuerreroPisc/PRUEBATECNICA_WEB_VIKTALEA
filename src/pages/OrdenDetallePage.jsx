import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getOrden } from '../api/ordenes'
import styles from './Page.module.css'
import ordenStyles from './OrdenesPage.module.css'

export default function OrdenDetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [orden, setOrden] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getOrden(id)
        setOrden(data)
      } catch (e) {
        setError(e.response?.data?.message || 'Error al cargar la orden')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id])

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('es-PE', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })

  if (loading) return <p className={styles.loading}>Cargando...</p>
  if (error) return <p className={styles.errorMsg}>{error}</p>

  return (
    <div>
      <button className={styles.backLink} onClick={() => navigate('/ordenes')}>
        ← Volver a Órdenes
      </button>

      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Orden #{orden.id}</h1>
          <p className={styles.pageSubtitle}>{formatDate(orden.fecha)}</p>
        </div>
        <span className={ordenStyles.estadoBadge} style={{ fontSize: '0.875rem', padding: '0.375rem 0.875rem' }}>
          {orden.estado}
        </span>
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <div className={styles.detailLabel}>Orden #</div>
          <div className={styles.detailValue}>{orden.id}</div>
        </div>
        <div className={styles.detailItem}>
          <div className={styles.detailLabel}>Fecha</div>
          <div className={styles.detailValue}>{formatDate(orden.fecha)}</div>
        </div>
        <div className={styles.detailItem}>
          <div className={styles.detailLabel}>Estado</div>
          <div className={styles.detailValue}>{orden.estado}</div>
        </div>
        <div className={styles.detailItem}>
          <div className={styles.detailLabel}>Total</div>
          <div className={styles.detailValue} style={{ color: 'var(--primary)' }}>
            S/ {Number(orden.total).toFixed(2)}
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Precio unitario</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {orden.detalles.map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td style={{ fontWeight: 500 }}>{d.productoNombre}</td>
                <td>S/ {Number(d.precioUnitario).toFixed(2)}</td>
                <td>{d.cantidad}</td>
                <td style={{ fontWeight: 600 }}>S/ {Number(d.subtotal).toFixed(2)}</td>
              </tr>
            ))}
            <tr className={styles.totalRow}>
              <td colSpan={4} style={{ textAlign: 'right' }}>Total</td>
              <td>S/ {Number(orden.total).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
