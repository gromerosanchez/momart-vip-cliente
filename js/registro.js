import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from './almacen.js';
import {
  validarAtributosHTML,
  validarEmail,
  validarContrasena,
  validarCoincidencia,
  validarFechaNacimiento,
} from './validacion.js';
import {
  mostrarErrorCampo,
  conectarValidacionInteractiva,
  validarFormularioCompleto,
  mostrarCargando,
  mostrarListaVacia,
  mostrarErrorServidor,
} from './ui.js';
import { obtenerUsuarioSesion, EVENTO_SESION_CAMBIADA } from './sesion.js';

const COLECCION_USUARIOS = 'usuarios';

const formulario = document.querySelector('#form-registro');
const tituloFormulario = document.querySelector('#titulo-formulario-registro');
const inputUsuario = document.querySelector('#reg-usuario');
const inputCorreo = document.querySelector('#reg-correo');
const inputPassword = document.querySelector('#reg-password');
const inputPassword2 = document.querySelector('#reg-password2');
const grupoPassword = document.querySelector('#grupo-password');
const grupoPassword2 = document.querySelector('#grupo-password2');
const inputFecha = document.querySelector('#reg-fecha');
const inputCondiciones = document.querySelector('#reg-condiciones');
const btnSubmit = document.querySelector('#btn-submit-registro');
const btnCancelar = document.querySelector('#btn-cancelar-edicion');
const estadoFormulario = document.querySelector('#estado-registro');
const listaUsuarios = document.querySelector('#lista-usuarios');
const avisoSesion = document.querySelector('#aviso-sesion-registro');

let idEnEdicion = null;

// Fija la fecha máxima semántica al día actual en formato ISO (AAAA-MM-DD)
inputFecha.max = new Date().toISOString().split('T')[0];

/**
 * Muestra un mensaje de estado en el formulario (éxito o error).
 * @param {string} mensaje
 * @param {boolean} [esError=false]
 */
function mostrarEstadoFormulario(mensaje, esError = false) {
  estadoFormulario.textContent = mensaje;
  estadoFormulario.classList.toggle('es-error', esError);
}

/**
 * Alterna la visibilidad y obligatoriedad de los campos de contraseña según el modo.
 * En modo edición no se pide ni se exige contraseña.
 * @param {boolean} enEdicion
 */
function configurarCamposContrasena(enEdicion) {
  grupoPassword.classList.toggle('oculto', enEdicion);
  grupoPassword2.classList.toggle('oculto', enEdicion);
  inputPassword.required = !enEdicion;
  inputPassword2.required = !enEdicion;
  inputPassword.value = '';
  inputPassword2.value = '';
  mostrarErrorCampo(inputPassword, null);
  mostrarErrorCampo(inputPassword2, null);
}

/**
 * Valida un campo individual del formulario de registro leyendo sus atributos HTML y reglas de negocio.
 * @param {HTMLElement} campo
 * @returns {string|null}
 */
function validarCampoRegistro(campo) {
  if (idEnEdicion !== null && (campo === inputPassword || campo === inputPassword2)) {
    return null;
  }

  const etiquetas = {
    usuario: 'nombre de usuario',
    correo: 'correo electrónico',
    password: 'contraseña',
    password2: 'repetir contraseña',
    fechaNacimiento: 'fecha de nacimiento',
    aceptaCondiciones: 'las condiciones de acceso',
  };

  const etiqueta = etiquetas[campo.name] ?? campo.name;
  const errorHTML = validarAtributosHTML(campo, etiqueta);
  if (errorHTML) {
    return errorHTML;
  }

  if (campo === inputCorreo) {
    return validarEmail(campo.value);
  }
  if (campo === inputPassword) {
    return validarContrasena(campo.value, Number(campo.getAttribute('minlength') || 8));
  }
  if (campo === inputPassword2) {
    return validarCoincidencia(campo.value, inputPassword.value);
  }
  if (campo === inputFecha) {
    return validarFechaNacimiento(campo.value, 18);
  }

  return null;
}

/**
 * Restablece el formulario al modo creación y limpia errores previos.
 */
function limpiarModoEdicion() {
  idEnEdicion = null;
  formulario.reset();
  configurarCamposContrasena(false);
  tituloFormulario.textContent = 'Registro de Cliente VIP';
  btnSubmit.textContent = 'Crear usuario';
  btnCancelar.classList.add('oculto');

  formulario.querySelectorAll('input').forEach((campo) => {
    delete campo.dataset.tocado;
    mostrarErrorCampo(campo, null);
  });
}

/**
 * Carga un usuario existente desde el servidor en el formulario para editarlo.
 * @param {string|number} id
 */
async function iniciarEdicion(id) {
  if (!obtenerUsuarioSesion()) {
    mostrarEstadoFormulario('Debes iniciar sesión VIP para editar usuarios.', true);
    return;
  }

  mostrarEstadoFormulario('Cargando datos del usuario...');

  try {
    const usuario = await obtenerPorId(COLECCION_USUARIOS, id);

    idEnEdicion = usuario.id;
    configurarCamposContrasena(true);
    inputUsuario.value = usuario.nombreUsuario ?? '';
    inputCorreo.value = usuario.email ?? '';
    inputFecha.value = usuario.fechaNacimiento ?? '';
    inputCondiciones.checked = Boolean(usuario.aceptaCondiciones);

    tituloFormulario.textContent = `Editando a ${usuario.nombreUsuario}`;
    btnSubmit.textContent = 'Guardar cambios';
    btnCancelar.classList.remove('oculto');
    mostrarEstadoFormulario('');

    formulario.querySelectorAll('input').forEach((campo) => {
      delete campo.dataset.tocado;
      mostrarErrorCampo(campo, null);
    });
    inputUsuario.focus();
  } catch (error) {
    console.error(error);
    mostrarEstadoFormulario('Error de conexión con el servidor al cargar el usuario.', true);
  }
}

/**
 * Renderiza la lista dinámica de usuarios guardados en el servidor.
 */
async function pintarUsuarios() {
  const haySesion = Boolean(obtenerUsuarioSesion());
  avisoSesion.classList.toggle('oculto', haySesion);
  mostrarCargando(listaUsuarios, 'Cargando usuarios VIP...');

  try {
    const usuarios = await obtenerTodos(COLECCION_USUARIOS);
    listaUsuarios.innerHTML = '';

    if (usuarios.length === 0) {
      mostrarListaVacia(listaUsuarios, 'No hay usuarios VIP registrados todavía.');
      return;
    }

    usuarios.forEach((item) => {
      const tarjeta = document.createElement('article');
      tarjeta.className = 'tarjeta-registro';

      const titulo = document.createElement('h3');
      titulo.textContent = item.nombreUsuario;

      const correo = document.createElement('p');
      correo.textContent = `Correo: ${item.email}`;

      const fecha = document.createElement('p');
      fecha.textContent = `Nacimiento: ${item.fechaNacimiento}`;

      const condiciones = document.createElement('p');
      condiciones.textContent = `Condiciones aceptadas: ${item.aceptaCondiciones ? 'Sí' : 'No'}`;

      const acciones = document.createElement('div');
      acciones.className = 'acciones-registro';

      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.className = 'btn-secundario';
      btnEditar.dataset.accion = 'editar';
      btnEditar.dataset.id = String(item.id);
      btnEditar.disabled = !haySesion;
      btnEditar.textContent = 'Editar';

      const btnBorrar = document.createElement('button');
      btnBorrar.type = 'button';
      btnBorrar.className = 'btn-peligro';
      btnBorrar.dataset.accion = 'borrar';
      btnBorrar.dataset.id = String(item.id);
      btnBorrar.disabled = !haySesion;
      btnBorrar.textContent = 'Borrar';

      acciones.append(btnEditar, btnBorrar);
      tarjeta.append(titulo, correo, fecha, condiciones, acciones);
      listaUsuarios.appendChild(tarjeta);
    });
  } catch (error) {
    console.error(error);
    mostrarErrorServidor(
      listaUsuarios,
      'Error de conexión con el servidor al cargar los usuarios.',
    );
  }
}

// Revalida "repetir contraseña" en tiempo real si cambia la contraseña principal
inputPassword.addEventListener('input', () => {
  if (idEnEdicion !== null) {
    return;
  }
  if (inputPassword2.dataset.tocado === 'true' || inputPassword2.getAttribute('aria-invalid') === 'true') {
    mostrarErrorCampo(inputPassword2, validarCampoRegistro(inputPassword2));
  }
});

conectarValidacionInteractiva(formulario, validarCampoRegistro);

btnCancelar.addEventListener('click', () => {
  limpiarModoEdicion();
  mostrarEstadoFormulario('Edición cancelada.');
});

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarEstadoFormulario('');

  if (!validarFormularioCompleto(formulario, validarCampoRegistro)) {
    return;
  }

  if (idEnEdicion !== null && !obtenerUsuarioSesion()) {
    mostrarEstadoFormulario('Debes iniciar sesión VIP para guardar cambios en un usuario.', true);
    return;
  }

  // Nunca se envían ni guardan contraseñas en db.json
  const datosUsuario = {
    nombreUsuario: inputUsuario.value.trim(),
    email: inputCorreo.value.trim(),
    fechaNacimiento: inputFecha.value,
    aceptaCondiciones: Boolean(inputCondiciones.checked),
  };

  btnSubmit.disabled = true;
  mostrarEstadoFormulario('Guardando en el servidor...');

  try {
    if (idEnEdicion !== null) {
      await actualizar(COLECCION_USUARIOS, idEnEdicion, {
        id: idEnEdicion,
        ...datosUsuario,
      });
      mostrarEstadoFormulario('Usuario actualizado correctamente.');
    } else {
      await crear(COLECCION_USUARIOS, datosUsuario);
      mostrarEstadoFormulario('Usuario VIP registrado correctamente.');
    }

    limpiarModoEdicion();
    await pintarUsuarios();
  } catch (error) {
    console.error(error);
    mostrarEstadoFormulario(
      'Error de conexión con el servidor. Se han conservado los datos del formulario.',
      true,
    );
  } finally {
    btnSubmit.disabled = false;
  }
});

// Delegación de eventos en la lista de usuarios (cero onclick en HTML)
listaUsuarios.addEventListener('click', async (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton || boton.disabled) {
    return;
  }

  if (!obtenerUsuarioSesion()) {
    mostrarEstadoFormulario('Debes iniciar sesión VIP para gestionar usuarios.', true);
    return;
  }

  const { accion, id } = boton.dataset;
  if (accion === 'editar') {
    await iniciarEdicion(id);
    return;
  }

  if (accion === 'borrar') {
    try {
      const usuario = await obtenerPorId(COLECCION_USUARIOS, id);
      const nombre = usuario?.nombreUsuario ?? 'este usuario';
      if (!window.confirm(`¿Seguro que deseas borrar a ${nombre}?`)) {
        return;
      }

      await borrar(COLECCION_USUARIOS, id);
      if (String(idEnEdicion) === String(id)) {
        limpiarModoEdicion();
      }
      mostrarEstadoFormulario(`Usuario ${nombre} eliminado correctamente.`);
      await pintarUsuarios();
    } catch (error) {
      console.error(error);
      mostrarEstadoFormulario('Error de conexión con el servidor al borrar el usuario.', true);
    }
  }
});

window.addEventListener(EVENTO_SESION_CAMBIADA, () => {
  if (!obtenerUsuarioSesion() && idEnEdicion !== null) {
    limpiarModoEdicion();
  }
  pintarUsuarios();
});

pintarUsuarios();
