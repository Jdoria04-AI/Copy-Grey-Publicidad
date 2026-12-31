/* ==========================================================================
   COPY GREY PUBLICIDAD — Interacción
   --------------------------------------------------------------------------
   Todo el archivo vive dentro de una IIFE para no ensuciar el ámbito global.
   Cada módulo comprueba que sus elementos existan antes de tocarlos, así que
   si algún día quitas una sección del HTML nada se rompe.
   ========================================================================== */

(function () {
    'use strict';

    /* ======================================================================
       CONFIGURACIÓN — EDITA SOLO ESTE BLOQUE
       ----------------------------------------------------------------------
       Con cambiar estos valores, todos los botones de WhatsApp, los datos del
       pie de página y los enlaces a redes quedan funcionando en todo el sitio.

       Recuerda actualizar también el bloque <script type="application/ld+json">
       del <head> de index.html para que los buscadores vean lo mismo.
       ====================================================================== */
    const CONFIG = {
        // Número de WhatsApp en formato internacional: sin +, sin espacios ni guiones.
        // Colombia = 57. Ejemplo: 3104270357 -> '573104270357'
        telefono: '573104270357',

        // Cómo se muestra el número en el pie de página.
        telefonoVisible: '+57 310 427 0357',

        email: 'copygrey2@gmail.com',

        // Dirección y horarios que se muestran en el pie de página.
        direccion: 'Cra. 30 #27A - 05, Barrio Los Alpes',
        ciudad: 'Lorica - Córdoba',
        horarioSemana: 'Lun - Vie: 8:00 a.m. - 6:00 p.m.',
        horarioSabado: 'Sáb: 8:00 a.m. - 1:00 p.m.',

        // Usuario de Instagram, sin la @
        instagram: 'copygreypublicidad',

        // URLs completas de las redes. Son de ejemplo: cámbialas por las reales.
        // Si dejas una vacía (''), su icono desaparece del pie de página.
        facebook: 'https://facebook.com/copygreypublicidad',
        tiktok: 'https://tiktok.com/@copygreypublicidad',

        // Texto con el que arranca cada conversación de WhatsApp.
        mensajeBase: '¡Hola Copy Grey! Estoy interesado en',
    };


    /* ======================================================================
       Utilidades
       ====================================================================== */
    const $  = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    const prefiereMenosMovimiento = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;


    /* ======================================================================
       Conversión: se registra cada vez que se abre un wa.me, venga de un
       botón [data-servicio] o del formulario de contacto. Envía el mismo
       evento a GA4 ("generate_lead") y al Meta Pixel ("Lead") con dos
       parámetros separados:
         - servicio: qué pidió la persona     (GA4 servicio / Meta content_name)
         - origen:   desde dónde lo pidió     (GA4 origen   / Meta content_category)
       Si js/analytics.js no cargó (o un bloqueador lo impidió), gtag/fbq no
       existen y no se hace nada.
       ====================================================================== */

    // Valor de [data-servicio] para los botones que no apuntan a un servicio
    // concreto. Su mensaje de WhatsApp dice "sus servicios" en lugar de esto.
    const SERVICIO_GENERAL = 'Consulta general';

    function registrarConversion(servicio, origen) {
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'generate_lead', { servicio, origen });
        }
        if (typeof window.fbq === 'function') {
            window.fbq('track', 'Lead', { content_name: servicio, content_category: origen });
        }
    }


    /* ======================================================================
       1. Enlaces de WhatsApp
       Convierte cada [data-servicio] en un enlace wa.me con mensaje ya escrito.
       Atributos de cada botón:
         data-servicio  servicio pedido (o SERVICIO_GENERAL si no hay uno)
         data-origen    ubicación del botón en la página (Menú, Footer...)
         data-mensaje   opcional: texto del mensaje cuando no debe ser el
                        nombre del servicio
       ====================================================================== */
    function enlacesWhatsApp() {
        const disparadores = $$('[data-servicio]');
        if (!disparadores.length || !CONFIG.telefono) return;

        disparadores.forEach((el) => {
            const servicio = el.dataset.servicio || SERVICIO_GENERAL;
            const origen = el.dataset.origen || 'Sin origen';
            const enMensaje = el.dataset.mensaje
                || (servicio === SERVICIO_GENERAL ? 'sus servicios' : servicio);
            const texto = `${CONFIG.mensajeBase} ${enMensaje}.`;

            el.href = `https://wa.me/${CONFIG.telefono}?text=${encodeURIComponent(texto)}`;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';

            // `click` cubre clic normal, Ctrl/Cmd+clic, toque y Enter con el
            // teclado; `auxclick` con el botón central (1) cubre la rueda del
            // ratón, que abre el enlace en otra pestaña sin disparar `click`.
            el.addEventListener('click', () => registrarConversion(servicio, origen));
            el.addEventListener('auxclick', (evento) => {
                if (evento.button === 1) registrarConversion(servicio, origen);
            });
        });
    }


    /* ======================================================================
       2. Datos de contacto
       Usa querySelectorAll porque algunas páginas (contacto.html) repiten
       estos mismos atributos fuera del pie de página, y todas las
       repeticiones deben quedar sincronizadas con el mismo CONFIG.
       ====================================================================== */
    function datosContacto() {
        $$('[data-contacto="telefono"]').forEach((telefono) => {
            telefono.href = `tel:+${CONFIG.telefono}`;
            telefono.textContent = CONFIG.telefonoVisible;
        });

        $$('[data-contacto="email"]').forEach((email) => {
            email.href = `mailto:${CONFIG.email}`;
            email.textContent = CONFIG.email;
        });

        // Campos que solo son texto.
        const textos = {
            direccion: CONFIG.direccion,
            ciudad: CONFIG.ciudad,
            'horario-semana': CONFIG.horarioSemana,
            'horario-sabado': CONFIG.horarioSabado,
        };

        Object.entries(textos).forEach(([clave, valor]) => {
            if (!valor) return;
            $$(`[data-contacto="${clave}"]`).forEach((el) => { el.textContent = valor; });
        });

        // Iconos de redes: si no hay URL configurada, el icono se retira entero
        // (con su <li>, para que no quede un hueco en la fila).
        const redes = {
            'instagram-red': CONFIG.instagram
                ? `https://instagram.com/${CONFIG.instagram}`
                : '',
            facebook: CONFIG.facebook,
            tiktok: CONFIG.tiktok,
        };

        Object.entries(redes).forEach(([clave, url]) => {
            $$(`[data-contacto="${clave}"]`).forEach((enlace) => {
                if (url) {
                    enlace.href = url;
                } else {
                    (enlace.closest('li') || enlace).remove();
                }
            });
        });
    }


    /* ======================================================================
       3. Año del copyright
       ====================================================================== */
    function anioFooter() {
        const destino = $('[data-anio]');
        if (destino) destino.textContent = new Date().getFullYear();
    }


    /* ======================================================================
       4. Menú móvil
       ====================================================================== */
    function menuMovil() {
        const boton = $('.nav-toggle');
        const menu  = $('#menu-principal');
        if (!boton || !menu) return;

        const abrir = (estado) => {
            boton.setAttribute('aria-expanded', String(estado));
            boton.setAttribute('aria-label', estado ? 'Cerrar menú' : 'Abrir menú');
            menu.classList.toggle('abierto', estado);
            document.body.classList.toggle('menu-abierto', estado);
        };

        const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';

        boton.addEventListener('click', () => abrir(!estaAbierto()));

        // Al elegir un destino, el panel se cierra solo.
        menu.addEventListener('click', (evento) => {
            if (evento.target.closest('a')) abrir(false);
        });

        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape' && estaAbierto()) {
                abrir(false);
                boton.focus();
            }
        });

        // Clic fuera del navbar.
        document.addEventListener('click', (evento) => {
            if (estaAbierto() && !evento.target.closest('.navbar')) abrir(false);
        });

        // Si la pantalla crece hasta desktop, el estado móvil deja de aplicar.
        // Este ancho debe coincidir con el breakpoint del menú en style.css.
        window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => {
            if (e.matches) abrir(false);
        });
    }


    /* ======================================================================
       5. Menú desplegable "Servicios"
       En escritorio con puntero preciso el CSS lo abre con :hover, pero el
       clic (aquí) es la única vía en táctil/tablet y por teclado, así que
       ambos caminos deben quedar sincronizados en la misma clase/atributo.
       ====================================================================== */
    function menuDesplegable() {
        const item  = $('.nav-item-dropdown');
        const boton = $('.nav-dropdown-toggle');
        if (!item || !boton) return;

        const abrir = (estado) => {
            boton.setAttribute('aria-expanded', String(estado));
            item.classList.toggle('abierto', estado);
        };

        const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';

        boton.addEventListener('click', (evento) => {
            evento.stopPropagation();
            abrir(!estaAbierto());
        });

        // Elegir un servicio cierra el desplegable (el panel móvil completo
        // ya se cierra solo gracias a menuMovil(), que escucha en #menu-principal).
        item.addEventListener('click', (evento) => {
            if (evento.target.closest('.nav-dropdown a')) abrir(false);
        });

        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape' && estaAbierto()) {
                abrir(false);
                boton.focus();
            }
        });

        document.addEventListener('click', (evento) => {
            if (estaAbierto() && !evento.target.closest('.nav-item-dropdown')) abrir(false);
        });

        // Si el foco sale del componente por teclado (sin clic de por medio),
        // se cierra igual para no dejarlo abierto "a la deriva".
        item.addEventListener('focusout', () => {
            requestAnimationFrame(() => {
                if (!item.contains(document.activeElement)) abrir(false);
            });
        });
    }


    /* ======================================================================
       6. Sombra del navbar y botón flotante al hacer scroll
       Un solo listener throttleado con requestAnimationFrame para los dos.
       ====================================================================== */
    function efectosScroll() {
        const navbar   = $('.navbar');
        const flotante = $('.whatsapp-flotante');
        let pendiente  = false;

        const actualizar = () => {
            const y = window.scrollY;
            navbar?.classList.toggle('navbar--scrolled', y > 10);
            flotante?.classList.toggle('visible', y > 400);
            pendiente = false;
        };

        window.addEventListener('scroll', () => {
            if (pendiente) return;
            pendiente = true;
            window.requestAnimationFrame(actualizar);
        }, { passive: true });

        actualizar();
    }


    /* ======================================================================
       7. Enlace activo del menú según la sección visible
       ====================================================================== */
    function navActiva() {
        const enlaces = $$('.nav-links a[href^="#"]');
        if (!enlaces.length || !('IntersectionObserver' in window)) return;

        // Mapa id -> enlace, saltando los href que no apuntan a nada real.
        const porId = new Map();
        const secciones = [];

        enlaces.forEach((enlace) => {
            const id = enlace.getAttribute('href').slice(1);
            const seccion = id && document.getElementById(id);
            if (!seccion) return;
            porId.set(id, enlace);
            secciones.push(seccion);
        });

        if (!secciones.length) return;

        const marcar = (id) => {
            porId.forEach((enlace, clave) => {
                if (clave === id) {
                    enlace.setAttribute('aria-current', 'true');
                } else {
                    enlace.removeAttribute('aria-current');
                }
            });
        };

        const observador = new IntersectionObserver(
            (entradas) => {
                // De todas las secciones visibles, gana la más cercana al tope.
                const visibles = entradas
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

                if (visibles.length) marcar(visibles[0].target.id);
            },
            { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
        );

        secciones.forEach((seccion) => observador.observe(seccion));
    }


    /* ======================================================================
       8. Revelado suave al entrar en pantalla
       ====================================================================== */
    function revelarAlScroll() {
        const elementos = $$('[data-revelar]');
        if (!elementos.length) return;

        const mostrarTodo = () => elementos.forEach((el) => el.classList.add('visible'));

        // Sin soporte o con movimiento reducido no se oculta nada de entrada.
        if (!('IntersectionObserver' in window) || prefiereMenosMovimiento()) {
            mostrarTodo();
            return;
        }

        // A partir de aquí sí vamos a animar, así que activamos el estado oculto.
        // El CSS solo esconde los elementos si existe esta clase: si este archivo
        // fallara antes de llegar aquí, la página se vería completa igualmente.
        document.documentElement.classList.add('js-revelar');

        const observador = new IntersectionObserver(
            (entradas, obs) => {
                entradas.forEach((entrada) => {
                    if (!entrada.isIntersecting) return;
                    entrada.target.classList.add('visible');
                    obs.unobserve(entrada.target); // Se anima una sola vez.
                });
            },
            { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
        );

        elementos.forEach((el) => observador.observe(el));

        // Red de seguridad: si por lo que sea el observador no llega a dispararse,
        // a los 3 segundos mostramos todo para no dejar nada invisible.
        window.setTimeout(mostrarTodo, 3000);
    }


    /* ======================================================================
       9. Formulario de contacto → WhatsApp
       El sitio no tiene backend, así que el formulario arma un mensaje con
       los datos ingresados y abre WhatsApp con todo ya escrito, igual que
       el resto de los botones de contacto del sitio.
       ====================================================================== */
    function formularioContacto() {
        const form = $('#form-contacto');
        if (!form || !CONFIG.telefono) return;

        form.addEventListener('submit', (evento) => {
            evento.preventDefault();

            const nombre   = form.nombre.value.trim();
            const servicio = form.servicio.value;
            const dato     = form.dato.value.trim();
            const mensaje  = form.mensaje.value.trim();

            const lineas = [
                `${CONFIG.mensajeBase} ${servicio || 'sus servicios'}.`,
                `Soy ${nombre}.`,
            ];
            if (dato) lineas.push(`Mi teléfono o correo: ${dato}.`);
            lineas.push(mensaje);

            const texto = lineas.join(' ');
            // "Otro / Consulta general" y la opción vacía se reportan con el
            // mismo valor que los botones genéricos, para no partir el informe.
            const servicioReporte = (!servicio || servicio.includes('Consulta general'))
                ? SERVICIO_GENERAL
                : servicio;
            registrarConversion(servicioReporte, 'Formulario de contacto');
            window.open(
                `https://wa.me/${CONFIG.telefono}?text=${encodeURIComponent(texto)}`,
                '_blank',
                'noopener,noreferrer'
            );
        });
    }



    /* ======================================================================
       Carrusel del encabezado de la portada. La barra de progreso de la
       pestaña activa es la que marca el tiempo (animación hero-avance en el
       CSS): al terminar, pasa a la siguiente foto. Se detiene mientras el
       cursor o el foco están sobre el texto, y del todo con el botón.
       ====================================================================== */
    function carruselHero() {
        const hero = $('[data-carrusel]');
        if (!hero) return;

        const textos = $$('.hero-slide', hero);
        const fotos  = $$('.hero-foto', hero);
        const tabs   = $$('.hero-tab', hero);
        const zona   = $('.hero-text', hero);
        const pausa  = $('.hero-pausa', hero);
        let actual = 0;

        function mostrar(n) {
            actual = (n + tabs.length) % tabs.length;
            [textos, fotos, tabs].forEach((grupo) =>
                grupo.forEach((el, i) => el.classList.toggle('activo', i === actual)));
            tabs.forEach((tab, i) => {
                if (i === actual) tab.setAttribute('aria-current', 'true');
                else tab.removeAttribute('aria-current');
            });
        }

        function marchar(si) {
            hero.classList.toggle('en-marcha', si);
            hero.classList.toggle('detenido', !si);
            pausa.setAttribute('aria-label', si ? 'Pausar el cambio de imágenes' : 'Reanudar el cambio de imágenes');
        }

        const esperar = (si) => () => hero.classList.toggle('en-espera', si);

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => mostrar(i));
            tab.addEventListener('animationend', () => mostrar(actual + 1));
        });
        pausa.addEventListener('click', () => marchar(!hero.classList.contains('en-marcha')));

        zona.addEventListener('mouseenter', esperar(true));
        zona.addEventListener('mouseleave', esperar(false));
        zona.addEventListener('focusin', (e) => {
            if (e.target.matches(':focus-visible')) esperar(true)();
        });
        zona.addEventListener('focusout', esperar(false));

        // Deslizar con el dedo.
        let x0 = null, y0 = null;
        hero.addEventListener('touchstart', (e) => {
            x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
        }, { passive: true });
        hero.addEventListener('touchend', (e) => {
            if (x0 === null) return;
            const dx = e.changedTouches[0].clientX - x0;
            const dy = e.changedTouches[0].clientY - y0;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrar(actual + (dx < 0 ? 1 : -1));
            x0 = null;
        });

        marchar(!prefiereMenosMovimiento());
    }


    /* ======================================================================
       Arranque
       ====================================================================== */
    function iniciar() {
        carruselHero();
        enlacesWhatsApp();
        datosContacto();
        anioFooter();
        menuMovil();
        menuDesplegable();
        efectosScroll();
        navActiva();
        revelarAlScroll();
        formularioContacto();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciar);
    } else {
        iniciar();
    }
})();
