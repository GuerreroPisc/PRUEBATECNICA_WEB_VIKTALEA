import styles from './Pagination.module.css'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <div className={styles.wrapper}>
      <button
        className={styles.btn}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        ‹ Anterior
      </button>
      <span className={styles.info}>
        Página {page} de {totalPages}
      </span>
      <button
        className={styles.btn}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
      >
        Siguiente ›
      </button>
    </div>
  )
}
