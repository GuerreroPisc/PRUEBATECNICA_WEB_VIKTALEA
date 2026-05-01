import Swal from 'sweetalert2'

const base = Swal.mixin({
  confirmButtonColor: '#1a56db',
  cancelButtonColor: '#6b7280',
  cancelButtonText: 'Cancelar',
  buttonsStyling: true,
  customClass: { popup: 'swal-viktalea' },
})

export const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (t) => {
    t.addEventListener('mouseenter', Swal.stopTimer)
    t.addEventListener('mouseleave', Swal.resumeTimer)
  },
})

export const confirmDeactivate = (nombre) =>
  base.fire({
    title: '¿Desactivar?',
    html: `Se desactivará <strong>${nombre}</strong>. Esta acción se puede revertir más adelante.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, desactivar',
    confirmButtonColor: '#e02424',
  })

export const confirmAction = ({ title, html, confirmText = 'Confirmar' }) =>
  base.fire({
    title,
    html,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: confirmText,
  })

export const toastSuccess = (msg) =>
  toast.fire({ icon: 'success', title: msg })

export const toastError = (msg) =>
  toast.fire({ icon: 'error', title: msg })

export const alertError = (msg) =>
  base.fire({ icon: 'error', title: 'Error', text: msg, confirmButtonText: 'Entendido' })
