import { obtenerTodos } from './almacen.js';
import {
  pintarListado,
  pintarDetalle,
  mostrarCargando,
  mostrarErrorServidor,
} from './ui.js';
import { obtenerUsuarioSesion, EVENTO_SESION_CAMBIADA } from './sesion.js';

const seccionListado = document.querySelector('#vista-listado');
const seccionDetalle = document.querySelector('#vista-detalle');
const contenedorProductos = document.querySelector('#contenedor-productos');
const contenedorDetalle = document.querySelector('#contenedor-detalle');
const contenedorAyuda = document.querySelector('#contenedor-ayuda');
const btnVolver = document.querySelector('#btn-volver');

const formFiltros = document.querySelector('#filtros-carta');
const inputBuscador = document.querySelector('#buscador-productos');
const selectCategoria = document.querySelector('#filtro-categoria');
const selectOrden = document.querySelector('#orden-productos');

let categoriasCache = [];
let productoActual = null;
let categoriaActual = '';
let temporizadorBusqueda = null;

/**
 * Muestra la ficha de detalle del producto seleccionado y oculta el listado.
 * @param {Object} producto
 * @param {string} nombreCategoria
 */
function mostrarDetalle(producto, nombreCategoria) {
  productoActual = producto;
  categoriaActual = nombreCategoria;
  pintarDetalle(producto, nombreCategoria, contenedorDetalle, obtenerUsuarioSesion());
  seccionListado.classList.add('oculto');
  seccionDetalle.classList.remove('oculto');
}

btnVolver.addEventListener('click', () => {
  productoActual = null;
  categoriaActual = '';
  seccionDetalle.classList.add('oculto');
  seccionListado.classList.remove('oculto');
});

/**
 * Construye el objeto de parámetros para json-server a partir de los controles de filtro.
 * @returns {Object}
 */
function construirParametrosFiltro() {
  const parametros = {};
  const texto = inputBuscador.value.trim();
  const categoriaId = selectCategoria.value;
  const orden = selectOrden.value;

  if (texto) {
    parametros.q = texto;
  }
  if (categoriaId) {
    parametros.categoriaId = categoriaId;
  }

  if (orden === 'precio-asc') {
    parametros._sort = 'precio';
    parametros._order = 'asc';
  } else if (orden === 'precio-desc') {
    parametros._sort = 'precio';
    parametros._order = 'desc';
  } else if (orden === 'nombre-asc') {
    parametros._sort = 'nombre';
    parametros._order = 'asc';
  }

  return parametros;
}

/**
 * Rellena el selector de categorías con los datos obtenidos del servidor.
 * @param {Array<{id: number, nombre: string}>} categorias
 */
function poblarSelectCategorias(categorias) {
  selectCategoria.innerHTML = '<option value="">Todas las categorías</option>';
  categorias.forEach((cat) => {
    const opcion = document.createElement('option');
    opcion.value = String(cat.id);
    opcion.textContent = cat.nombre;
    selectCategoria.appendChild(opcion);
  });
}

/**
 * Carga y renderiza los productos desde json-server aplicando los filtros activos.
 */
async function cargarProductos() {
  mostrarCargando(contenedorProductos, 'Cargando carta VIP...');

  try {
    const parametros = construirParametrosFiltro();
    const productos = await obtenerTodos('productos', parametros);
    pintarListado(productos, categoriasCache, contenedorProductos, mostrarDetalle);
  } catch (error) {
    console.error(error);
    mostrarErrorServidor(
      contenedorProductos,
      'Error de conexión con el servidor. Asegúrate de tener json-server en marcha (npm run api).',
    );
  }
}

/**
 * Carga el texto informativo desde ayuda.txt usando fetch + response.text().
 */
async function cargarAyuda() {
  mostrarCargando(contenedorAyuda, 'Cargando normas de acceso...');

  try {
    const respuesta = await fetch('./ayuda.txt');
    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al cargar ayuda.txt`);
    }

    const texto = await respuesta.text();
    contenedorAyuda.innerHTML = '';
    const bloque = document.createElement('pre');
    bloque.className = 'texto-ayuda';
    bloque.textContent = texto;
    contenedorAyuda.appendChild(bloque);
  } catch (error) {
    console.error(error);
    mostrarErrorServidor(
      contenedorAyuda,
      'Error de conexión al cargar la información de ayuda (ayuda.txt).',
    );
  }
}

/**
 * Inicializa la carta VIP cargando categorías, productos y ayuda en paralelo.
 */
async function inicializarCarta() {
  mostrarCargando(contenedorProductos, 'Cargando carta VIP...');

  try {
    categoriasCache = await obtenerTodos('categorias');
    poblarSelectCategorias(categoriasCache);
    await cargarProductos();
  } catch (error) {
    console.error(error);
    mostrarErrorServidor(
      contenedorProductos,
      'Error de conexión con el servidor. Asegúrate de tener json-server en marcha (npm run api).',
    );
  }
}

formFiltros.addEventListener('submit', (evento) => {
  evento.preventDefault();
  cargarProductos();
});

inputBuscador.addEventListener('input', () => {
  clearTimeout(temporizadorBusqueda);
  temporizadorBusqueda = setTimeout(() => {
    cargarProductos();
  }, 250);
});

selectCategoria.addEventListener('change', cargarProductos);
selectOrden.addEventListener('change', cargarProductos);

window.addEventListener(EVENTO_SESION_CAMBIADA, () => {
  if (productoActual && !seccionDetalle.classList.contains('oculto')) {
    pintarDetalle(productoActual, categoriaActual, contenedorDetalle, obtenerUsuarioSesion());
  }
});

inicializarCarta();
cargarAyuda();
