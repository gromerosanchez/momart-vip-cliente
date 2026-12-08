/**
 * Gestión de la sesión simulada de usuario VIP en sessionStorage
 * y actualización dinámica de la barra de usuario en la cabecera.
 */

const CLAVE_SESION = 'momart_vip_sesion';
export const EVENTO_SESION_CAMBIADA = 'momart:sesion-cambiada';

/**
 * Devuelve el usuario conectado en sessionStorage o null si no hay sesión activa.
 * @returns {Object|null}
 */
export function obtenerUsuarioSesion() {
  const bruto = sessionStorage.getItem(CLAVE_SESION);
  if (!bruto) {
    return null;
  }

  try {
    const parsed = JSON.parse(bruto);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Guarda el usuario autenticado en sessionStorage y actualiza la cabecera.
 * @param {Object} usuario
 */
export function guardarUsuarioSesion(usuario) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  actualizarBarraSesion();
  window.dispatchEvent(new CustomEvent(EVENTO_SESION_CAMBIADA, { detail: usuario }));
}

/**
 * Elimina la sesión activa de sessionStorage y actualiza la cabecera sin recargar.
 */
export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  actualizarBarraSesion();
  window.dispatchEvent(new CustomEvent(EVENTO_SESION_CAMBIADA, { detail: null }));
}

/**
 * Obtiene o crea el contenedor de la barra de sesión dentro del <header>.
 * @returns {HTMLElement|null}
 */
function obtenerContenedorBarraSesion() {
  const headerInner = document.querySelector('header .header-inner');
  if (!headerInner) {
    return null;
  }

  let barra = headerInner.querySelector('#barra-sesion');
  if (!barra) {
    barra = document.createElement('div');
    barra.id = 'barra-sesion';
    barra.className = 'barra-sesion';
    headerInner.appendChild(barra);
  }
  return barra;
}

/**
 * Renderiza el estado actual de la sesión en la cabecera común.
 */
export function actualizarBarraSesion() {
  const barra = obtenerContenedorBarraSesion();
  if (!barra) {
    return;
  }

  const usuario = obtenerUsuarioSesion();
  barra.innerHTML = '';

  if (usuario) {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'sesion-usuario';
    etiqueta.textContent = `Conectado: ${usuario.nombreUsuario}`;

    const btnCerrar = document.createElement('button');
    btnCerrar.type = 'button';
    btnCerrar.className = 'btn-secundario btn-cerrar-sesion';
    btnCerrar.textContent = 'Cerrar sesión';
    btnCerrar.addEventListener('click', () => {
      cerrarSesion();
    });

    barra.append(etiqueta, btnCerrar);
    return;
  }

  const enlaceLogin = document.createElement('a');
  enlaceLogin.href = './login.html';
  enlaceLogin.className = 'btn-secundario enlace-login-cabecera';
  enlaceLogin.textContent = 'Iniciar sesión VIP';
  barra.appendChild(enlaceLogin);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', actualizarBarraSesion);
} else {
  actualizarBarraSesion();
}
