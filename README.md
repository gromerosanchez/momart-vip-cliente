# MOMART VIP — Carta Digital y Gestión de Reservados

Aplicación web en Vanilla JavaScript (ES6+ Modules) para que los clientes de los reservados VIP de **Momart Theatre Cádiz** consulten la carta de botellas, combinados, cachimbas y extras desde su mesa, y para gestionar usuarios, consultas y acceso VIP contra una API REST simulada con `json-server`.

---

## Cómo arrancar el proyecto

> **Importante:** No abras los archivos HTML directamente con doble clic (`file:///`), ya que el navegador bloqueará las peticiones `fetch` (como `ayuda.txt`) y los módulos ES6 por política CORS. Utiliza siempre un servidor web local (`npm run web`).

1. Instala las dependencias de desarrollo (incluye `eslint`, `json-server@0.17.4` y `serve`):

   ```bash
   npm install
   ```

2. En una **primera terminal**, arranca el servidor de API falsa (`http://localhost:3000`) observando `db.json`:

   ```bash
   npm run api
   ```

3. En una **segunda terminal**, arranca el servidor web local en el puerto `8080`:

   ```bash
   npm run web
   ```

   *(Si usas Live Server en VS Code en lugar de `npm run web`, el proyecto incluye `.vscode/settings.json` con `"liveServer.settings.ignoreFiles": ["db.json"]` para evitar recargas infinitas).*

4. Abre en tu navegador: `http://localhost:8080`

5. Para comprobar la calidad del código con ESLint:

   ```bash
   npx eslint .
   ```

---

## 1. Backlog (funcionalidades ordenadas por prioridad)

| Prioridad | Estado | Funcionalidad | Descripción |
| :---: | :---: | :--- | :--- |
| **Alta** | ✅ Completado | Estructura base y ESLint | Montaje del proyecto modular (`index.html`, `css/`, `js/ui.js`, `js/main.js`) y validación sin errores con ESLint. |
| **Alta** | ✅ Completado | Menú de navegación | Cabecera común con enlaces funcionales a todas las vistas del mapa de pantallas y barra dinámica de sesión. |
| **Alta** | ✅ Completado | Catálogo dinámico (listado de productos) | Renderizado automático de tarjetas de producto desde `json-server` con categoría, precio y disponibilidad. |
| **Alta** | ✅ Completado | Vista de detalle de producto | Ficha completa al seleccionar un producto (descripción, precio, refrescos incluidos, stock y botón de volver). |
| **Alta** | ✅ Completado | Persistencia asíncrona y validación modular | Módulo `almacen.js` con `fetch` + `async/await` sobre `json-server` y funciones puras de validación en `validacion.js`. |
| **Alta** | ✅ Completado | Registro y CRUD de usuarios VIP | Formulario con validación en tiempo real, edición sin exigir contraseña y borrado con confirmación (`registro.html`). |
| **Alta** | ✅ Completado | Contacto VIP y cookies | Formulario de contacto con teléfono condicional, contador de caracteres, mensajes enviados en servidor y cookie de autorrelleno (`contacto.html`). |
| **Alta** | ✅ Completado | Inicio de sesión simulado | Autenticación contra `usuarios` en `json-server` (`login.html`), persistencia en `sessionStorage`, cabecera dinámica y restricciones por sesión. |
| **Media** | ✅ Completado | Filtro por categoría y ordenación en servidor | Filtrado dinámico por categoría (`categoriaId`) y ordenación por precio o nombre (`_sort`, `_order`) resueltos en `json-server`. |
| **Media** | ✅ Completado | Buscador de productos | Búsqueda en tiempo real por nombre o descripción mediante el parámetro `q` en `URLSearchParams`. |
| **Media** | ✅ Completado | Normas de acceso (`ayuda.txt`) | Carga asíncrona de texto plano con `fetch` + `response.text()` en la sección informativa de `index.html`. |
| **Media** | ⏳ Pendiente | Carrito de mesa | Añadir/quitar productos del reservado, ajustar cantidades y calcular el importe total. |
| **Media** | ⏳ Pendiente | Validación de refrescos incluidos | Selección y control de los refrescos incluidos con cada botella y cálculo de extras adicionales. |
| **Baja** | ⏳ Pendiente | Confirmación y seguimiento del pedido | Envío de la comanda del reservado y consulta del estado (`Pendiente`, `En preparación`, `En camino`, `Entregado`). |
| **Baja** | ⏳ Pendiente | Panel de barra | Vista para que el personal de barra consulte las comandas activas por mesa y actualice su estado. |
| **Baja** | ⏳ Pendiente | Conversión completa a SPA | Navegación entre todas las vistas sin recargar la página. |

---

## 2. Mapa de pantallas

| Pantalla / Vista | Archivo | Datos que muestra |
| :--- | :--- | :--- |
| **Carta Digital VIP** | `index.html` (`#vista-listado`) | Buscador, filtro por categoría, selector de ordenación, listado dinámico de productos desde `json-server` y normas de acceso cargadas desde `ayuda.txt`. |
| **Detalle de Producto** | `index.html` (`#vista-detalle`) | Ficha completa del producto seleccionado: categoría, nombre, descripción, precio, acompañamientos incluidos, estado en barra y acción condicionada a sesión. |
| **Registro VIP** | `registro.html` | Formulario de alta/edición de usuarios VIP (sin guardar ni exigir contraseñas al editar) y listado CRUD protegido por sesión. |
| **Contacto VIP** | `contacto.html` | Formulario de contacto VIP con autorrelleno mediante cookie, contador de caracteres y listado de mensajes enviados en servidor con borrado protegido por sesión. |
| **Acceso VIP** | `login.html` | Formulario accesible de inicio de sesión simulado contra `usuarios` de `json-server` y gestión de `sessionStorage`. |
| **Mi Mesa / Carrito** | `carrito.html` | Resumen de productos añadidos al reservado, cantidades, selección de refrescos incluidos, importe total y confirmación de pedido *(en construcción)*. |
| **Estado del Pedido** | `tracking.html` | Número de comanda, mesa/reservado, resumen del pedido y estado actual de preparación o entrega *(en construcción)*. |
| **Panel de Barra** | `barra.html` | Listado de comandas activas por reservado, detalle de botellas/extras solicitados y controles para cambiar el estado del pedido *(en construcción)*. |

---

## Hito 2

### Mapa de validación

| Formulario | Campo | Regla | Mensaje de error |
| :--- | :--- | :--- | :--- |
| Registro | Nombre de usuario | `required`, `minlength="3"`, `maxlength="30"` | `El campo nombre de usuario es obligatorio.` / `nombre de usuario debe tener al menos 3 caracteres.` |
| Registro | Correo electrónico | `required`, formato email por regex | `Introduce un correo electrónico válido (ej: nombre@dominio.com).` |
| Registro | Contraseña | `required` al crear (oculta al editar), mín. 8 caracteres, 1 mayúscula y 1 número | `La contraseña debe tener al menos 8 caracteres.` / `...al menos una letra mayúscula.` / `...al menos un número.` |
| Registro | Repetir contraseña | `required` al crear, coincidencia exacta con contraseña | `Las contraseñas no coinciden.` |
| Registro | Fecha de nacimiento | `required`, fecha ISO no futura y edad ≥ 18 años | `La fecha de nacimiento no puede ser futura.` / `Debes ser mayor de 18 años para registrarte.` |
| Registro | Aceptar condiciones | `required` (checkbox marcado) | `Debes aceptar las condiciones de acceso.` |
| Contacto | Nombre | `required`, `minlength="2"`, `maxlength="60"` | `El campo nombre es obligatorio.` / `nombre debe tener al menos 2 caracteres.` |
| Contacto | Correo electrónico | `required`, formato email por regex | `Introduce un correo electrónico válido (ej: nombre@dominio.com).` |
| Contacto | Teléfono | Opcional salvo si se marca *Prefiero que me llaméis*; regex numérico | `El teléfono es obligatorio si prefieres que te llamemos.` / `Introduce un teléfono válido (ej: 600123456 o +34 600123456).` |
| Contacto | Motivo | `required` (opción distinta de vacío) | `El campo motivo de la consulta es obligatorio.` |
| Contacto | Mensaje | `required`, `minlength="10"`, `maxlength="300"` | `El campo mensaje es obligatorio.` / `mensaje debe tener al menos 10 caracteres.` |
| Acceso VIP | Nombre de usuario | `required`, `minlength="3"`, `maxlength="30"` | `El campo nombre de usuario es obligatorio.` / `nombre de usuario debe tener al menos 3 caracteres.` |
| Acceso VIP | Correo electrónico | `required`, formato email por regex | `Introduce un correo electrónico válido (ej: nombre@dominio.com).` |

---

## Hito 3

### 1. Ventajas e inconvenientes de cargar datos de forma asíncrona frente a tenerlos en el código y qué ha cambiado en MOMART VIP

- **Ventajas**:
  - **Separación entre datos y lógica**: en MOMART VIP hemos eliminado `js/datos.js` y centralizado las colecciones (`categorias`, `productos`, `usuarios`, `mensajes`) en `db.json` servido por `json-server`. Ya no hace falta tocar el código JavaScript para añadir una botella o modificar un precio.
  - **Persistencia real compartida**: antes usábamos `localStorage`, que es privado de cada navegador y pestaña. Ahora `registro.html`, `contacto.html` y `login.html` comparten los mismos datos en `http://localhost:3000`.
  - **Filtrado, búsqueda y ordenación en servidor**: en `js/main.js`, `cargarProductos()` delega en `json-server` la búsqueda (`q`), el filtro por categoría (`categoriaId`) y la ordenación (`_sort`, `_order`) en lugar de filtrar un array estático en memoria.
- **Inconvenientes**:
  - **Dependencia de red y latencia**: la interfaz ya no recibe los datos al instante; puede haber esperas o fallos si `json-server` no está arrancado.
  - **Mayor complejidad de estados en la UI**: hemos tenido que añadir en `js/ui.js` funciones específicas para mostrar `"Cargando..."`, `"Lista vacía"` y `"Error de conexión con el servidor"`, y proteger los formularios con `try/catch` para conservar los datos si falla una petición.

### 2. Por qué `fetch` con `async/await` frente a `XMLHttpRequest` o `fetch` con `.then()`

`fetch` es la API estándar moderna de navegador basada en Promesas, mucho más limpia y declarativa que `XMLHttpRequest` (que exige configurar callbacks de `onreadystatechange` y comprobar `readyState`). Frente a encadenar `.then()/.catch()`, usar `async/await` permite escribir flujo secuencial fácil de leer y manejar errores HTTP y de red de forma uniforme con `try/catch`.

Un ejemplo real de nuestro `js/almacen.js`:

```js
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
```

Como `almacen.js` comprueba `if (!respuesta.ok) throw new Error(...)` sin capturar el error internamente, quien llama (por ejemplo `js/registro.js`) puede envolver `await crear(...)` en un `try/catch` y decidir si vacía el formulario o conserva los datos mostrando el error en pantalla.

### 3. Qué protege y qué no nuestro inicio de sesión simulado en `sessionStorage` y qué haría falta en una app real

- **Qué protege (a nivel de experiencia de usuario en el cliente)**:
  - Permite identificar al usuario conectado en la cabecera de todas las páginas (`js/sesion.js`) y condicionar acciones en la interfaz: sin sesión iniciada se deshabilitan los botones de **Editar** y **Borrar** en `registro.html`, el botón de **Borrar** mensajes en `contacto.html` y la acción de añadir a la mesa en el detalle de `index.html`, mostrando un aviso claro hacia `login.html`.
  - Al usar `sessionStorage`, la sesión se mantiene mientras la pestaña esté abierta y se limpia al cerrarla o pulsar `"Cerrar sesión"`.
- **Qué NO protege**:
  - **No ofrece seguridad real**: cualquiera puede abrir las DevTools del navegador, escribir manualmente la clave `momart_vip_sesion` en `sessionStorage` o enviar peticiones `DELETE`/`PUT` directamente a `http://localhost:3000/usuarios/1` con `curl` o Postman, porque `json-server` no valida identidad ni permisos.
  - Tampoco verifica contraseñas ni cifra credenciales.
- **Qué haría falta en una aplicación real**:
  - Un backend real con **autenticación basada en tokens** (por ejemplo JWT o cookies `HttpOnly` + `Secure` + `SameSite`), **hash seguro de contraseñas** (bcrypt/Argon2), **autorización en cada endpoint del servidor** (middleware que verifique el token y el rol antes de permitir `POST`, `PUT` o `DELETE`) y transporte obligatorio bajo **HTTPS**.

### 4. Análisis de una petición real de MOMART VIP

Tomamos como ejemplo la petición que lanza `js/main.js` cuando el usuario busca `"vodka"`, filtra por la categoría `"Botellas Premium"` (`categoriaId = 1`) y ordena por precio ascendente:

- **Método y URL**:
  `GET http://localhost:3000/productos?q=vodka&categoriaId=1&_sort=precio&_order=asc`
  - **Qué va en la URL**: el recurso (`/productos`) y la *query string* construida con `URLSearchParams` en `obtenerTodos('productos', parametros)` (`q`, `categoriaId`, `_sort`, `_order`). No lleva cuerpo porque es una petición `GET`.
- **Qué va en el cuerpo**:
  - En una petición `GET` el cuerpo va vacío. En cambio, en una petición `POST` como al enviar el formulario de `contacto.html` (`crear('mensajes', ...)`), la URL es `POST http://localhost:3000/mensajes`, se envía la cabecera `Content-Type: application/json` y el cuerpo contiene el objeto serializado con `JSON.stringify(...)` (sin `id`, para que `json-server` lo genere).
- **Formato de respuesta JSON frente a `ayuda.txt`**:
  - La petición a `/productos` devuelve `Content-Type: application/json` con un array de objetos JSON, que parseamos con `await respuesta.json()` para construir dinámicamente las tarjetas HTML en `pintarListado()`.
  - Por el contrario, la petición `fetch('./ayuda.txt')` en `cargarAyuda()` recibe texto plano (`text/plain`), por lo que en lugar de `.json()` usamos `await respuesta.text()` y lo insertamos directamente como contenido textual seguro (`textContent`) dentro de un elemento `<pre class="texto-ayuda">`.
