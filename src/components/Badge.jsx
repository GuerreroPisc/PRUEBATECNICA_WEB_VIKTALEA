import styles from './Badge.module.css'

export default function Badge({ active }) {
  return (
    <span className={active ? styles.active : styles.inactive}>
      {active ? 'Activo' : 'Inactivo'}
    </span>
  )
}
