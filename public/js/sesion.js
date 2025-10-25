let sesionEnProceso = false;
let intervaloVerificacion;

async function verificarSesion() {
  if (sesionEnProceso) return;

  try {
    const res = await fetch('/auth/check', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
    });

    if (res.status === 200) return;

    if (res.status === 401 || res.status === 403) {
      sesionEnProceso = true;
      clearInterval(intervaloVerificacion);

      const { isConfirmed } = await Swal.fire({
        title: '⚠️ Sesión expirada',
        text: 'Tu sesión ha expirado. ¿Deseas continuar?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#00695c',
        cancelButtonColor: '#888',
        confirmButtonText: 'Sí, renovar sesión',
        cancelButtonText: 'Cerrar sesión',
        backdrop: `rgba(0,0,0,0.4)`,
        allowOutsideClick: false,
        allowEscapeKey: false,
        customClass: { popup: 'rounded-4 shadow-lg' }
      });

      if (isConfirmed) {
        const refresh = await fetch('/auth/refresh', {
          method: 'POST',
          credentials: 'include',
          cache: 'no-store',
          headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
        });

        const data = await refresh.json();

        if (data.success) {
          await Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Sesión renovada correctamente',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true,
            background: '#e8f6ee',
            color: '#00695c'
          });

          sesionEnProceso = false;
          intervaloVerificacion = setInterval(verificarSesion, 4000);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error al renovar sesión',
            text: 'Por favor, inicia sesión nuevamente.',
            confirmButtonColor: '#d33',
            allowOutsideClick: false,
            allowEscapeKey: false
          }).then(() => window.location.href = '/auth/login');
        }
      } else {
        Swal.fire({
          title: 'Cerrando sesión...',
          icon: 'info',
          showConfirmButton: false,
          timer: 1500,
          allowOutsideClick: false,
          allowEscapeKey: false
        }).then(() => window.location.href = '/auth/login');
      }
    }
  } catch (err) {
    console.error("Error al verificar sesión:", err);
  }
}

intervaloVerificacion = setInterval(verificarSesion, 4000);

document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.querySelector('a[href="/auth/logout"]');
  if (!logoutBtn) return;

  logoutBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const { isConfirmed } = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: 'Se cerrará tu sesión actual y volverás al inicio de sesión.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#00695c',
      cancelButtonColor: '#888',
      confirmButtonText: 'Sí, cerrar sesión',
      cancelButtonText: 'Cancelar',
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: { popup: 'rounded-4 shadow-lg' }
    });

    if (isConfirmed) {
      clearInterval(intervaloVerificacion);
      sesionEnProceso = true;

      await fetch('/auth/logout', { method: 'GET', credentials: 'include' });

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Sesión cerrada correctamente',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        background: '#e8f6ee',
        color: '#00695c'
      });

      setTimeout(() => (window.location.href = '/auth/login'), 1800);
    }
  });
});
