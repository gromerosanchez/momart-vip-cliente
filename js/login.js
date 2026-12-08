import { obtenerTodos } from './almacen.js';
import { validarAtributosHTML, validarEmail } from './validacion.js';
import {
  mostrarErrorCampo,
  conectarValidacionInteractiva,
  validarFormularioCompleto,
} from './ui.js';
import {
  obtenerUsuarioSesion,
  guardarUsuarioSesion,
  EVENTO_SESION_CAMBIADA,
} from './sesion.js';

const formulario = document.querySelector('#form-login');
const inputUsuario = document.querySelector('#login-usuario');
const inputEmail = document.querySelector('#login-email');
const btnSubmit = document.querySelector('#btn-submit-login');
const estadoLogin = document.querySelector('#estado-login');
const panelSesionActiva = document.querySelector('#panel-sesion-activa');

/**
 * Muestra un mensaje de estado junto al formulario de acceso.
 * @param {string} mensaje
 * @param {boolean} [esError=false]
 */
function mostrarEstadoLogin(mensaje, esError = false) {
  estadoLogin.textContent = mensaje;
  estadoLogin.classList.toggle('es-error', esError);
}

/**
 * Valida un campo del formulario de acceso.
 * @param {HTMLElement} campo
 * @returns {string|null}
 */
function validarCampoLogin(campo) {
  const etiquetas = {
    nombreUsuario: 'nombre de usuario',
    email: 'correo electrónico',
  };

  const etiqueta = etiquetas[campo.name] ?? campo.name;
  const errorHTML = validarAtributosHTML(campo, etiqueta);
  if (errorHTML) {
    return errorHTML;
  }

  if (campo === inputEmail) {
    return validarEmail(campo.value);
  }

  return null;
}

/**
 * Sincroniza el aviso de sesión activa si ya hay un usuario conectado.
 */
function actualizarVistaSesion() {
  const usuario = obtenerUsuarioSesion();
  if (!usuario) {
    panelSesionActiva.classList.add('oculto');
    panelSesionActiva.innerHTML = '';
    return;
  }

  panelSesionActiva.classList.remove('oculto');
  panelSesionActiva.innerHTML = `
    Sesión iniciada como <strong>${usuario.nombreUsuario}</strong> (${usuario.email}).
    Puedes ir a <a href="./index.html">Carta VIP</a> o <a href="./registro.html">Registro VIP</a>.
  `;
}

conectarValidacionInteractiva(formulario, validarCampoLogin);

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarEstadoLogin('');

  if (!validarFormularioCompleto(formulario, validarCampoLogin)) {
    return;
  }

  const nombreUsuario = inputUsuario.value.trim();
  const email = inputEmail.value.trim();

  btnSubmit.disabled = true;
  mostrarEstadoLogin('Comprobando credenciales en el servidor...');

  try {
    const usuarios = await obtenerTodos('usuarios', { nombreUsuario, email });

    if (usuarios.length === 0) {
      mostrarEstadoLogin(
        'No existe ningún usuario VIP con ese nombre de usuario y correo electrónico.',
        true,
      );
      return;
    }

    guardarUsuarioSesion(usuarios[0]);
    formulario.reset();
    formulario.querySelectorAll('input').forEach((campo) => {
      delete campo.dataset.tocado;
      mostrarErrorCampo(campo, null);
    });
    mostrarEstadoLogin(`Bienvenido, ${usuarios[0].nombreUsuario}. Sesión iniciada correctamente.`);
    actualizarVistaSesion();
  } catch (error) {
    console.error(error);
    mostrarEstadoLogin(
      'Error de conexión con el servidor. Comprueba que json-server está en marcha.',
      true,
    );
  } finally {
    btnSubmit.disabled = false;
  }
});

window.addEventListener(EVENTO_SESION_CAMBIADA, actualizarVistaSesion);
actualizarVistaSesion();
