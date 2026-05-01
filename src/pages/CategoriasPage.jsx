import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getCategorias,
  createCategoria,
  updateCategoria,
  desactivarCategoria,
  activarCategoria,
} from '../api/categorias'
import Modal from '../components/Modal'
import Badge from '../components/Badge'
import styles from './Page.module.css'
import { confirmDeactivate, toastSuccess, toastError } from '../lib/swal'

export default function CategoriasPage() {
  const { isAdmin } = useAuth()
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null) // null | { mode: 'create' | 'edit', data?: cat }
  const [formNombre, setFormNombre] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await getCategorias()
      setCategorias(data)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al cargar categorías')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => {
    setFormNombre('')
    setFormError('')
    setModal({ mode: 'create' })
  }

  const openEdit = (cat) => {
    setFormNombre(cat.nombre)
    setFormError('')
    setModal({ mode: 'edit', data: cat })
  }

  const closeModal = () => setModal(null)

  const handleSave = async (e) => {
    e.preventDefault()
    if (!formNombre.trim()) { setFormError('El nombre es requerido'); return }
    setSaving(true)
    setFormError('')
    try {
      if (modal.mode === 'create') {
        await createCategoria({ nombre: formNombre.trim() })
        toastSuccess('Categoría creada correctamente')
      } else {
        await updateCategoria(modal.data.id, { nombre: formNombre.trim() })
        toastSuccess('Categoría actualizada correctamente')
      }
      closeModal()
      load()
    } catch (e) {
      setFormError(e.response?.data?.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleDesactivar = async (cat) => {
    const { isConfirmed } = await confirmDeactivate(cat.nombre)
    if (!isConfirmed) return
    try {
      await desactivarCategoria(cat.id)
      toastSuccess('Categoría desactivada')
      load()
    } catch (e) {
      toastError(e.response?.data?.message || 'Error al desactivar')
    }
  }

  const handleActivar = async (cat) => {
    try {
      await activarCategoria(cat.id)
      toastSuccess('Categoría activada')
      load()
    } catch (e) {
      toastError(e.response?.data?.message || 'Error al activar')
    }
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Categorías</h1>
          <p className={styles.pageSubtitle}>Gestiona las categorías de productos</p>
        </div>
        {isAdmin && (
          <button className={styles.btnPrimary} onClick={openCreate}>
            + Nueva categoría
          </button>
        )}
      </div>

      {error && <p className={styles.errorMsg}>{error}</p>}

      <div className={styles.card}>
        {loading ? (
          <p className={styles.loading}>Cargando...</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Estado</th>
                {isAdmin && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {categorias.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 4 : 3} className={styles.empty}>
                    Sin categorías
                  </td>
                </tr>
              ) : (
                categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.id}</td>
                    <td>{cat.nombre}</td>
                    <td><Badge active={cat.estado} /></td>
                    {isAdmin && (
                      <td>
                        <div className={styles.actions}>
                          <button
                            className={styles.btnEdit}
                            onClick={() => openEdit(cat)}
                          >
                            Editar
                          </button>
                          {cat.estado ? (
                            <button
                              className={styles.btnDanger}
                              onClick={() => handleDesactivar(cat)}
                            >
                              Desactivar
                            </button>
                          ) : (
                            <button
                              className={styles.btnSuccess}
                              onClick={() => handleActivar(cat)}
                            >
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
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Nueva categoría' : 'Editar categoría'}
          onClose={closeModal}
        >
          <form onSubmit={handleSave} className={styles.modalForm}>
            <div className={styles.field}>
              <label>Nombre</label>
              <input
                type="text"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                placeholder="Nombre de la categoría"
                autoFocus
              />
            </div>
            {formError && <p className={styles.formError}>{formError}</p>}
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnSecondary} onClick={closeModal}>
                Cancelar
              </button>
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
