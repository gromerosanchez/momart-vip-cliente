/**
 * Enrutador SPA basado en hash (#/ruta) para MOMART VIP.
 * Gestiona rutas estáticas, parámetros dinámicos (/detalle/:id),
 * recarga o pegado directo de URL y protección de rutas por sesión.
 */

export class Enrutador {
  /**
   * @param {Object} configuracion
   * @param {Array<{
   *   path: string,
   *   vistaId: string,
   *   protegida?: boolean,
   *   titulo?: string,
   *   navHref?: string,
   *   alEntrar?: Function
   * }>} configuracion.rutas
   * @param {string} [configuracion.rutaPorDefecto='/carta']
   * @param {string} [configuracion.rutaLogin='/login']
   * @param {Function} [configuracion.verificarSesion]
   */
  constructor({
    rutas = [],
    rutaPorDefecto = '/carta',
    rutaLogin = '/login',
    verificarSesion = () => false,
  }) {
    this.rutas = rutas;
    this.rutaPorDefecto = rutaPorDefecto;
    this.rutaLogin = rutaLogin;
    this.verificarSesion = verificarSesion;
    this.rutaActual = null;
    this._manejarHashChange = () => this.resolverRutaActual();
  }

  /**
   * Inicia la escucha de cambios de hash y resuelve la ruta inicial.
   */
  iniciar() {
    window.addEventListener('hashchange', this._manejarHashChange);
    this.resolverRutaActual();
  }

  /**
   * Navega programáticamente a una ruta hash (por ejemplo, '/detalle/1').
   * @param {string} ruta
   */
  navegar(ruta) {
    const rutaNormalizada = ruta.startsWith('/') ? ruta : `/${ruta}`;
    const nuevoHash = `#${rutaNormalizada}`;

    if (window.location.hash === nuevoHash) {
      this.resolverRutaActual();
      return;
    }

    window.location.hash = nuevoHash;
  }

  /**
   * Extrae la ruta limpia desde window.location.hash.
   * @returns {string}
   */
  obtenerRutaDesdeHash() {
    const hash = window.location.hash.trim();
    if (!hash || hash === '#' || hash === '#/') {
      return this.rutaPorDefecto;
    }

    const sinAlmohadilla = hash.startsWith('#') ? hash.slice(1) : hash;
    return sinAlmohadilla.startsWith('/') ? sinAlmohadilla : `/${sinAlmohadilla}`;
  }

  /**
   * Compara una ruta solicitada contra un patrón (ej. '/detalle/:id').
   * @param {string} patron
   * @param {string} ruta
   * @returns {Object|null} Objeto con los parámetros extraídos o null si no coincide.
   */
  static coincidirRuta(patron, ruta) {
    const segmentosPatron = patron.split('/').filter(Boolean);
    const segmentosRuta = ruta.split('/').filter(Boolean);

    if (segmentosPatron.length !== segmentosRuta.length) {
      return null;
    }

    const params = {};
    for (let i = 0; i < segmentosPatron.length; i += 1) {
      const segPatron = segmentosPatron[i];
      const segRuta = segmentosRuta[i];

      if (segPatron.startsWith(':')) {
        const clave = segPatron.slice(1);
        params[clave] = decodeURIComponent(segRuta);
      } else if (segPatron !== segRuta) {
        return null;
      }
    }

    return params;
  }

  /**
   * Busca la primera ruta que coincida con la ruta solicitada.
   * @param {string} rutaSolicitada
   * @returns {{definicion: Object, params: Object}|null}
   */
  buscarCoincidencia(rutaSolicitada) {
    for (const definicion of this.rutas) {
      const params = Enrutador.coincidirRuta(definicion.path, rutaSolicitada);
      if (params !== null) {
        return { definicion, params };
      }
    }
    return null;
  }

  /**
   * Oculta todas las vistas registradas y muestra únicamente la vista activa.
   * @param {string} vistaIdActiva
   */
  actualizarVisibilidadVistas(vistaIdActiva) {
    this.rutas.forEach(({ vistaId }) => {
      const seccion = document.getElementById(vistaId);
      if (!seccion) {
        return;
      }
      seccion.classList.toggle('oculto', vistaId !== vistaIdActiva);
    });
  }

  /**
   * Actualiza la clase .active en los enlaces de navegación principal.
   * @param {string} hrefActivo
   */
  actualizarNavegacion(hrefActivo) {
    const enlaces = document.querySelectorAll('header nav a');
    enlaces.forEach((enlace) => {
      const href = enlace.getAttribute('href');
      enlace.classList.toggle('active', href === hrefActivo);
    });
  }

  /**
   * Resuelve la ruta actual, aplica protección por sesión y renderiza la vista.
   */
  async resolverRutaActual() {
    const rutaSolicitada = this.obtenerRutaDesdeHash();
    const coincidencia = this.buscarCoincidencia(rutaSolicitada);

    if (!coincidencia) {
      this.navegar(this.rutaPorDefecto);
      return;
    }

    const { definicion, params } = coincidencia;

    if (definicion.protegida && !this.verificarSesion()) {
      this.rutaActual = this.rutaLogin;
      this.navegar(this.rutaLogin);
      return;
    }

    this.rutaActual = rutaSolicitada;
    this.actualizarVisibilidadVistas(definicion.vistaId);

    const hrefNav = definicion.navHref ?? `#${definicion.path}`;
    this.actualizarNavegacion(hrefNav);

    if (definicion.titulo) {
      document.title = definicion.titulo;
    }

    if (typeof definicion.alEntrar === 'function') {
      await definicion.alEntrar(params);
    }
  }

  /**
   * Reevalúa la ruta actual (útil cuando cambia el estado de sesión).
   */
  comprobarRutaProtegida() {
    if (!this.rutaActual) {
      return;
    }
    const coincidencia = this.buscarCoincidencia(this.rutaActual);
    if (coincidencia?.definicion.protegida && !this.verificarSesion()) {
      this.navegar(this.rutaLogin);
    }
  }
}
