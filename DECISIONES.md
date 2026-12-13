# Decisiones de arquitectura — MOMART VIP (Hito 4)

## 1. Arquitectura SPA con enrutador hash propio (`js/router.js`)
- **Decisión**: Unificar la aplicación en un único `index.html` con vistas por sección (`.oculto`) y navegación mediante rutas hash (`#/carta`, `#/detalle/:id`, `#/carrito`, `#/tracking`, `#/barra`, `#/registro`, `#/contacto`, `#/login`) gestionadas por la clase ES6 `Enrutador`.
- **Motivo**: Evitar recargas completas de página, mantener el estado de la aplicación y permitir recargar o pegar cualquier URL directamente sin configuración especial del servidor estático `serve`.
- **Rutas protegidas**: `/carrito`, `/tracking` y `/barra` comprueban la sesión en `sessionStorage` (`obtenerUsuarioSesion()`) y redirigen a `#/login` si no hay sesión activa.

## 2. Contrato de la colección `pedidos` en `db.json`
- **Decisión**: Añadir `pedidos` con los campos `id`, `usuario`, `mesa` (por defecto `"Reservado 04"`), `estado` (`"Pendiente"`, `"En preparación"`, `"En camino"`, `"Entregado"`), `fecha` (ISO), `total` e `items` (`productoId`, `nombre`, `precio`, `cantidad`, `refrescos`), incluyendo 1 pedido semilla de `carlos_vip`.
- **Motivo**: Permitir la lectura y pruebas reales desde `json-server` desde el primer momento sin crear registros manuales en cada reinicio.

## 3. Adaptación inmediata de los módulos existentes a rutas `#/...`
- **Decisión**: Actualizar los enlaces e inicialización de `sesion.js`, `ui.js`, `main.js`, `login.js`, `registro.js` y `contacto.js` junto con la retirada de los HTML antiguos.
- **Motivo**: Evitar enlaces rotos (`./login.html`, `./registro.html`, `./index.html`) tras eliminar los HTML secundarios y garantizar que todas las vistas previas funcionen en la SPA desde el primer trozo.

## 4. Límites conocidos aceptados en el trozo 1
- **Decisión**: Cerrar el trozo 1 sin ruta de retorno tras el login (`returnUrl`). Si se entra en `#/carrito`, `#/tracking` o `#/barra` sin sesión, tras iniciarla se permanece en `#/login` y hay que navegar de nuevo. Además, `js/main.js` sigue cargando la carta (`inicializarCarta()`) y `ayuda.txt` (`cargarAyuda()`) al arrancar aunque la ruta solicitada sea una vista protegida.
- **Motivo**: Mantener el trozo 1 pequeño y verificable. La protección es simulada en cliente con `sessionStorage` (clave `momart_vip_sesion`), de modo que no es un control de seguridad real; el retorno automático y la carga diferida se abordan con las vistas reales de Carrito, Tracking y Panel de Barra en el trozo siguiente.

**Ayuda de la IA:** Redacción de este registro de límites a partir de la `[COMPROBACIÓN]` del trozo 1 (enrutador hash, redirección a `#/login` y defensa validada). Propuesta de estructura del enrutador, revisión de dependencias entre módulos y redacción de este registro tras las decisiones tomadas por el autor.
