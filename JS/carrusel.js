/* ---------- PREFERENCIAS DEL USUARIO ---------- */

var prefiereMenosMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


/* ---------- CARRUSEL ---------- */

(function () {

    var galleryContainer = document.querySelector(".gallery-container");
    var items = document.querySelectorAll(".gallery-item");
    var prev = document.querySelector(".prev-button");
    var next = document.querySelector(".next-button");

    if (!galleryContainer || !items.length) return;

    var currentIndex = 0;
    var totalImages = items.length;
    var autoplayInterval = null;

    function navigate(direction) {

        currentIndex = (currentIndex + direction + totalImages) % totalImages;

        galleryContainer.style.transform =
            "translateX(" + (-currentIndex * 100) + "%)";
    }

    function stopAutoplay() {

        if (autoplayInterval !== null) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
        }
    }

    function startAutoplay() {

        stopAutoplay();

        if (prefiereMenosMovimiento) return;
        if (document.hidden) return;

        autoplayInterval = setInterval(function () {
            navigate(1);
        }, 4000);
    }

    if (prev) {
        prev.addEventListener("click", function () {
            navigate(-1);
            stopAutoplay();
        });
    }

    if (next) {
        next.addEventListener("click", function () {
            navigate(1);
            stopAutoplay();
        });
    }

    document.addEventListener("visibilitychange", function () {

        if (document.hidden) {
            stopAutoplay();
        } else {
            startAutoplay();
        }

    });

    startAutoplay();

})();
/* ---------- ANIMACIONES AL DESPLAZARSE (todas las páginas) ---------- */

(function () {

    if (!("IntersectionObserver" in window)) return;

    if (prefiereMenosMovimiento) return;

    /* Lista de lo que se anima. Lo que no exista en la página se ignora. */
   var elementos = document.querySelectorAll([

        /* Inicio */
        ".titulo",
        ".carta-local",
        ".carta-texto__titulo",
        ".carta-cat",
        ".intro-seo h2",
        ".intro-seo p",
        "#gallery",
        ".menu h2",
        ".card-container > a",
        ".waffle",
        ".instragram",
        ".visitanos",
        ".resenas-section",

        /* Nosotros */
        ".section-nosotros h1",
        ".section-nosotros h2",
        ".section-nosotros p",
        ".section-nosotros .contenedor",

        /* Ubicación */
        ".section-ubicacion h1",
        ".section-ubicacion h2",
        ".section-ubicacion p",
        ".map-container",
        ".product-card",
        ".section-ubicacion > a",

        /* Inicio y Blog */
        ".stats",
        ".stat",
        ".blog-card",
        ".articulo",
        ".articulo h1",
        ".articulo__intro",
        ".receta",
        ".articulo__cta",

    ].join(", "));

    if (!elementos.length) return;

    /* Se activa al entrar y se desactiva al salir, así la animación
       se repite al bajar y también al subir. */
    var observador = new IntersectionObserver(function (entradas) {

        entradas.forEach(function (entrada) {
            entrada.target.classList.toggle("visible", entrada.isIntersecting);
        });

    }, {
        threshold: 0,
        rootMargin: "0px 0px -8% 0px"
    });

    elementos.forEach(function (elemento) {
        elemento.classList.add("scroll-reveal");
        observador.observe(elemento);
    });

})();

/* ---------- MODAL DEL MENÚ ---------- */

(function () {

    var modal = document.getElementById("menuModal");
    var openBtn = document.getElementById("openMenuBtn");
    var closeBtn = document.getElementById("closeMenuBtn");

    if (!modal || !openBtn || !closeBtn) return;

    openBtn.addEventListener("click", function () {

        modal.style.display = "block";

    });

    closeBtn.addEventListener("click", function () {

        modal.style.display = "none";

    });

    window.addEventListener("click", function (event) {

        if (event.target === modal) {
            modal.style.display = "none";
        }

    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            modal.style.display = "none";
        }

    });

})();


/* ---------- VIDEO DE FONDO DEL INICIO ---------- */

(function () {

    var video = document.querySelector(".hero__video");
    var btn = document.querySelector(".hero__toggle");

    if (!video) return;

    var icon = btn ? btn.querySelector("i") : null;

    var saveData = navigator.connection &&
        navigator.connection.saveData;

    /* El video también se reproduce en celular, pero NO si la persona
       tiene activado el ahorro de datos o una conexión muy lenta (2g). */
    var tipoConexion = navigator.connection &&
        navigator.connection.effectiveType;

    var conexionMuyLenta = tipoConexion === "slow-2g" ||
        tipoConexion === "2g";

    var reproduccionAutomaticaPermitida =
        !prefiereMenosMovimiento && !saveData && !conexionMuyLenta;

    function setState(playing) {

        if (icon) {

            icon.className = playing
                ? "fa fa-pause"
                : "fa fa-play";

        }

        if (btn) {

            btn.setAttribute(
                "aria-label",
                playing
                    ? "Pausar video de fondo"
                    : "Reproducir video de fondo"
            );

        }

    }

    function reproducirVideo() {

        if (!video.paused) return;

        var resultado = video.play();

        if (resultado && resultado.catch) {

            resultado.catch(function () {
                setState(false);
            });

        }

    }

    function pausarVideo() {

        video.pause();

    }

    video.addEventListener("play", function () {
        setState(true);
    });

    video.addEventListener("pause", function () {
        setState(false);
    });

    /* Cuando el video realmente muestra imágenes, aparece sobre la foto */
    video.addEventListener("playing", function () {
        video.classList.add("is-playing");
    });

    if (btn) {

        btn.addEventListener("click", function () {

            if (video.paused) {

                reproducirVideo();

            } else {

                pausarVideo();

            }

        });

    }

    if (!reproduccionAutomaticaPermitida) {

        /* No se llama a play(): así el navegador no descarga el video */
        setState(false);
        return;

    }

    /* El video se pide solo cuando la página ya terminó de cargar,
       para que no compita con la imagen principal (LCP). */
    function iniciarVideo() {

        if ("IntersectionObserver" in window) {

            var observadorVideo = new IntersectionObserver(function (entradas) {

                entradas.forEach(function (entrada) {

                    if (entrada.isIntersecting) {

                        if (!document.hidden) {
                            reproducirVideo();
                        }

                    } else {

                        pausarVideo();

                    }

                });

            }, {
                threshold: 0.1
            });

            observadorVideo.observe(video);

        } else {

            reproducirVideo();

        }

    }

    /* Se espera a que la página cargue y un poco más, así el video
       nunca compite con la imagen principal ni con el texto. */
    function iniciarVideoConPausa() {

        setTimeout(iniciarVideo, 1500);

    }

    if (document.readyState === "complete") {

        iniciarVideoConPausa();

    } else {

        window.addEventListener("load", iniciarVideoConPausa);

    }

    document.addEventListener("visibilitychange", function () {

        if (document.hidden) {

            pausarVideo();

        } else if (
            reproduccionAutomaticaPermitida &&
            video.getBoundingClientRect().bottom > 0 &&
            video.getBoundingClientRect().top < window.innerHeight
        ) {

            reproducirVideo();

        }

    });

})();



/* ---------- MENÚ HAMBURGUESA (CELULAR) ---------- */

(function () {

    var boton = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");

    if (!boton || !menu) return;

    function abrir(abierto) {
        menu.classList.toggle("is-open", abierto);
        boton.classList.toggle("is-open", abierto);
        boton.setAttribute("aria-expanded", abierto);
        boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    }

    boton.addEventListener("click", function () {
        abrir(!menu.classList.contains("is-open"));
    });

    // Cierra al tocar un enlace
    menu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { abrir(false); });
    });

    // Cierra al tocar fuera del header
    document.addEventListener("click", function (e) {
        if (!e.target.closest("header")) abrir(false);
    });

    // Cierra con Escape
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") abrir(false);
    });

    // Si se pasa a pantalla grande, se reinicia
    window.addEventListener("resize", function () {
        if (window.innerWidth > 768) abrir(false);
    });

})();