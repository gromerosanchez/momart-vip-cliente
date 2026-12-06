/**
 * Capa de acceso a datos asíncrona sobre json-server (http://localhost:3000) para MOMART VIP.
 */

const URL_BASE = 'http://localhost:3000';

/**
 * Comprueba si la respuesta HTTP es correcta; en caso contrario lanza un Error.
 * @param {Response} respuesta
 * @param {string} accion
 */
function verificarRespuesta(respuesta, accion) {
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al ${accion} (${respuesta.statusText || 'sin detalle'}).`);
  }
}

/**
 * Obtiene todos los registros de una colección, admitiendo parámetros de consulta
 * (búsqueda `q`, filtros exactos, `_sort`, `_order`, etc.).
 * @param {string} coleccion
 * @param {Object} [parametros={}]
 * @returns {Promise<Array<Object>>}
 */
export async function obtenerTodos(coleccion, parametros = {}) {
  const query = new URLSearchParams();

  Object.entries(parametros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') {
      query.append(clave, String(valor));
    }
  });

  const queryString = query.toString();
  const url = queryString ? `${URL_BASE}/${coleccion}?${queryString}` : `${URL_BASE}/${coleccion}`;

  const respuesta = await fetch(url);
  verificarRespuesta(respuesta, `obtener ${coleccion}`);
  return respuesta.json();
}

/**
 * Obtiene un registro concreto por su identificador.
 * @param {string} coleccion
 * @param {string|number} id
 * @returns {Promise<Object>}
 */
export async function obtenerPorId(coleccion, id) {
  const respuesta = await fetch(`${URL_BASE}/${coleccion}/${encodeURIComponent(id)}`);
  verificarRespuesta(respuesta, `obtener ${coleccion}/${id}`);
  return respuesta.json();
}

/**
 * Crea un nuevo registro en la colección (sin enviar `id` para que json-server lo genere).
 * @param {string} coleccion
 * @param {Object} dato
 * @returns {Promise<Object>}
 */
export async function crear(coleccion, dato) {
  const datosSinId = { ...dato };
  delete datosSinId.id;

  const respuesta = await fetch(`${URL_BASE}/${coleccion}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datosSinId),
  });

  verificarRespuesta(respuesta, `crear en ${coleccion}`);
  return respuesta.json();
}

/**
 * Actualiza un registro existente sustituyendo el objeto completo mediante PUT.
 * @param {string} coleccion
 * @param {string|number} id
 * @param {Object} dato
 * @returns {Promise<Object>}
 */
export async function actualizar(coleccion, id, dato) {
  const respuesta = await fetch(`${URL_BASE}/${coleccion}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dato),
  });

  verificarRespuesta(respuesta, `actualizar ${coleccion}/${id}`);
  return respuesta.json();
}

/**
 * Elimina un registro por su identificador.
 * @param {string} coleccion
 * @param {string|number} id
 * @returns {Promise<void>}
 */
export async function borrar(coleccion, id) {
  const respuesta = await fetch(`${URL_BASE}/${coleccion}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  verificarRespuesta(respuesta, `borrar ${coleccion}/${id}`);
}
