/**
 * Utilidades de renderizado de interfaz, estados asíncronos y errores accesibles.
 */

/**
 * Busca el nombre de la categoría correspondiente a un categoriaId.
 * @param {Array<{id: number, nombre: string}>} categorias
 * @param {number} categoriaId
 * @returns {string}
 */
function obtenerNombreCategoria(categorias, categoriaId) {
  const categoria = categorias.find((c) => Number(c.id) === Number(categoriaId));
  return categoria ? categoria.nombre : 'General';
}

/**
 * Muestra un estado de carga en el contenedor indicado.
 * @param {HTMLElement} contenedor
 * @param {string} [mensaje='Cargando...']
 */
export function mostrarCargando(contenedor, mensaje = 'Cargando...') {
  contenedor.innerHTML = '';
  const caja = document.createElement('p');
  caja.className = 'estado-lista estado-cargando';
  caja.setAttribute('role', 'status');
  caja.textContent = mensaje;
  contenedor.appendChild(caja);
}

/**
 * Muestra un estado de lista vacía en el contenedor indicado.
 * @param {HTMLElement} contenedor
 * @param {string} [mensaje='No hay registros disponibles.']
 */
export function mostrarListaVacia(contenedor, mensaje = 'No hay registros disponibles.') {
  contenedor.innerHTML = '';
  const caja = document.createElement('p');
  caja.className = 'estado-lista lista-vacia';
  caja.textContent = mensaje;
  contenedor.appendChild(caja);
}

/**
 * Muestra un mensaje de error de conexión con el servidor en el contenedor indicado.
 * @param {HTMLElement} contenedor
 * @param {string} [mensaje='Error de conexión con el servidor.']
 */
export function mostrarErrorServidor(contenedor, mensaje = 'Error de conexión con el servidor.') {
  contenedor.innerHTML = '';
  const caja = document.createElement('p');
  caja.className = 'estado-lista estado-error-servidor';
  caja.setAttribute('role', 'alert');
  caja.textContent = mensaje;
  contenedor.appendChild(caja);
}

/**
 * Renderiza dinámicamente el listado de tarjetas de producto en el contenedor indicado.
 * @param {Array<Object>} productos
 * @param {Array<Object>} categorias
 * @param {HTMLElement} contenedor
 * @param {Function} alSeleccionar
 */
export function pintarListado(productos, categorias, contenedor, alSeleccionar) {
  contenedor.innerHTML = '';

  if (productos.length === 0) {
    mostrarListaVacia(contenedor, 'No hay productos que coincidan con la búsqueda o filtros seleccionados.');
    return;
  }

  productos.forEach((producto) => {
    const nombreCategoria = obtenerNombreCategoria(categorias, producto.categoriaId);
    const claseStock = producto.stock ? 'disponible' : 'agotado';
    const textoStock = producto.stock ? 'Disponible' : 'Agotado';

    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-producto';

    const badge = document.createElement('span');
    badge.className = 'badge-categoria';
    badge.textContent = nombreCategoria;

    const titulo = document.createElement('h3');
    titulo.textContent = producto.nombre;

    const precio = document.createElement('p');
    precio.className = 'precio';
    precio.textContent = `${producto.precio} €`;

    const stock = document.createElement('p');
    stock.className = `estado-stock ${claseStock}`;
    stock.textContent = textoStock;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn-detalle';
    boton.disabled = !producto.stock;
    boton.textContent = 'Ver ficha completa';
    boton.addEventListener('click', () => alSeleccionar(producto, nombreCategoria));

    tarjeta.append(badge, titulo, precio, stock, boton);
    contenedor.appendChild(tarjeta);
  });
}

/**
 * Renderiza la ficha completa de detalle de un producto en el contenedor indicado.
 * @param {Object} producto
 * @param {string} nombreCategoria
 * @param {HTMLElement} contenedor
 * @param {Object|null} [usuarioSesion=null]
 */
export function pintarDetalle(producto, nombreCategoria, contenedor, usuarioSesion = null) {
  const textoStock = producto.stock ? 'En stock' : 'Sin stock';

  contenedor.innerHTML = `
    <article class="ficha-detalle">
      <span class="badge-categoria">${nombreCategoria}</span>
      <h2>${producto.nombre}</h2>
      <p class="descripcion">${producto.descripcion}</p>
      <ul>
        <li><strong>Precio:</strong> ${producto.precio} €</li>
        <li><strong>Acompañamientos incluidos:</strong> ${producto.refrescosIncluidos} refrescos</li>
        <li><strong>Estado en barra:</strong> ${textoStock}</li>
      </ul>
      ${
        usuarioSesion
          ? '<button type="button" class="btn-principal">Añadir a la mesa (Próximamente)</button>'
          : '<p class="aviso-sesion">Inicia sesión en <a href="./login.html">Acceso VIP</a> para poder añadir productos a tu mesa.</p>'
      }
    </article>
  `;
}

/**
 * Muestra un mensaje de error accesible junto a un campo de formulario.
 * @param {HTMLElement} campo
 * @param {string|null} mensaje
 */
export function mostrarErrorCampo(campo, mensaje) {
  const idError = campo.getAttribute('aria-describedby');
  const contenedorError = idError ? document.getElementById(idError) : null;

  if (mensaje) {
    campo.setAttribute('aria-invalid', 'true');
    if (contenedorError) {
      contenedorError.textContent = mensaje;
    }
    return;
  }

  campo.removeAttribute('aria-invalid');
  if (contenedorError) {
    contenedorError.textContent = '';
  }
}

/**
 * Conecta la validación al salir (blur) y en tiempo real tras haber tocado el campo (input/change).
 * @param {HTMLFormElement} formulario
 * @param {Function} validarCampoFn
 */
export function conectarValidacionInteractiva(formulario, validarCampoFn) {
  const campos = formulario.querySelectorAll('input, select, textarea');

  campos.forEach((campo) => {
    const eventoCambio = campo.type === 'checkbox' || campo.tagName === 'SELECT' ? 'change' : 'input';

    campo.addEventListener('blur', () => {
      campo.dataset.tocado = 'true';
      const error = validarCampoFn(campo);
      mostrarErrorCampo(campo, error);
    });

    campo.addEventListener(eventoCambio, () => {
      if (campo.dataset.tocado === 'true' || campo.getAttribute('aria-invalid') === 'true') {
        const error = validarCampoFn(campo);
        mostrarErrorCampo(campo, error);
      }
    });
  });
}

/**
 * Valida todos los campos de un formulario, muestra sus errores y enfoca el primero inválido.
 * @param {HTMLFormElement} formulario
 * @param {Function} validarCampoFn
 * @returns {boolean}
 */
export function validarFormularioCompleto(formulario, validarCampoFn) {
  const campos = Array.from(formulario.querySelectorAll('input, select, textarea'));
  let primerInvalido = null;

  campos.forEach((campo) => {
    campo.dataset.tocado = 'true';
    const error = validarCampoFn(campo);
    mostrarErrorCampo(campo, error);
    if (error && !primerInvalido) {
      primerInvalido = campo;
    }
  });

  if (primerInvalido) {
    primerInvalido.focus();
    return false;
  }

  return true;
}
