/* ==========================================================================
   COPY GREY PUBLICIDAD — Analítica (Google Analytics 4 + Meta Pixel)
   --------------------------------------------------------------------------
   Se incluye en el <head> de todas las páginas con:
       <script src="js/analytics.js" defer></script>
   (o "../js/analytics.js" desde /servicios/).

   Para cambiar de propiedad o de píxel, edita solo las dos constantes de
   abajo. Si dejas una vacía (''), esa herramienta deja de cargarse.
   ========================================================================== */

const GA4_MEASUREMENT_ID = 'G-4EHVC6VB3R';
const META_PIXEL_ID = '1027819029888775';

(function () {
    'use strict';

    /* ======================================================================
       1. Google Analytics 4 (gtag.js)
       ====================================================================== */
    if (GA4_MEASUREMENT_ID) {
        const gtagScript = document.createElement('script');
        gtagScript.async = true;
        gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
        document.head.appendChild(gtagScript);

        window.dataLayer = window.dataLayer || [];
        // gtag necesita recibir el objeto `arguments` tal cual, no un array.
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', GA4_MEASUREMENT_ID);
    }

    /* ======================================================================
       2. Meta Pixel (código base oficial)
       ====================================================================== */
    if (META_PIXEL_ID) {
        /* eslint-disable */
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        /* eslint-enable */

        window.fbq('init', META_PIXEL_ID);
        window.fbq('track', 'PageView');
    }
})();
