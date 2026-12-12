document.addEventListener("DOMContentLoaded", async () => {
    const esListaArticulos = Boolean(document.querySelector(".lista-articulos"));
    const esDetalleArticulo = Boolean(document.querySelector(".detalle-articulo"));
    const esDirectorioApoyo = Boolean(document.querySelector(".directorio-apoyo"));
    const esDetalleProfesional = Boolean(document.querySelector(".detalle-profesional"));

    let prefijoRaiz = "../../";
    if (esDetalleProfesional) {
        prefijoRaiz = "../../../../";
    } else if (esDetalleArticulo || esDirectorioApoyo) {
        prefijoRaiz = "../../../";
    }

    // 1. Lógica para Artículos (Lista y Detalle)
    if (esListaArticulos || esDetalleArticulo) {
        try {
            const respuesta = await fetch(`${prefijoRaiz}data/articulos.json`);
            const datos = await respuesta.json();
            const articulos = datos.articulos;

            if (esListaArticulos) {
                renderizarListaArticulos(articulos, prefijoRaiz);
            }

            if (esDetalleArticulo) {
                const params = new URLSearchParams(window.location.search);
                const idActual = params.get("id");
                const articulo = articulos.find(item => item.id === idActual) || articulos[0];

                renderizarDetalleArticulo(articulo, articulos, prefijoRaiz);
            }
        } catch (error) {
            console.error("Error cargando los artículos:", error);
        }
    }

    // 2. Lógica para Números de Apoyo (Directorio y Perfil del Profesional)
    if (esDirectorioApoyo || esDetalleProfesional) {
        try {
            const respuesta = await fetch(`${prefijoRaiz}data/numeros-de-apoyo.json`);
            const datos = await respuesta.json();
            const contactos = datos.contactos;

            if (esDirectorioApoyo) {
                renderizarDirectorio(contactos);
            }

            if (esDetalleProfesional) {
                const params = new URLSearchParams(window.location.search);
                const idActual = params.get("id");
                const profesional = contactos.find(item => item.id === idActual) || contactos[0];

                renderizarDetalleProfesional(profesional, prefijoRaiz);
            }
        } catch (error) {
            console.error("Error cargando los números de apoyo:", error);
        }
    }
});

function resolverRuta(ruta, prefijoRaiz) {
    if (!ruta) return "";
    const rutaLimpia = ruta.replace(/^(\.\.\/)+/, "");
    return `${prefijoRaiz}${rutaLimpia}`;
}

function obtenerEnlaceWhatsApp(contacto) {
    if (contacto.soloLlamada) {
        return `tel:${contacto.telefono}`;
    }

    const valorCrudo = String(contacto.whatsapp || contacto.telefono || "").trim();
    if (valorCrudo.startsWith("http")) {
        return valorCrudo;
    }

    const numeroLimpio = valorCrudo.replace(/\D/g, "");
    const mensaje = encodeURIComponent(
        contacto.mensajeWhatsapp || `Hola ${contacto.nombre}, encontré tu contacto en Punto Cero y me gustaría recibir orientación.`
    );

    return `https://wa.me/${numeroLimpio}?text=${mensaje}`;
}

function renderizarListaArticulos(articulos, prefijoRaiz) {
    const categorias = ["alimentacion", "ejercicio", "salud-mental"];

    categorias.forEach(cat => {
        const seccion = document.getElementById(cat);
        if (!seccion) return;

        const grid = seccion.querySelector(".articulos-grid");
        const filtrados = articulos.filter(art => art.categoria === cat);

        if (filtrados.length > 0 && grid) {
            grid.innerHTML = filtrados.map(art => `
                <article class="articulo-card">
                    <img src="${resolverRuta(art.imagenCard || art.imagenHero, prefijoRaiz)}" alt="${art.titulo}" class="articulo-card-img">
                    <div class="articulo-card-body">
                        <h3>${art.titulo}</h3>
                        <p>${art.resumenCorto}</p>
                        <a href="articulos/index.html?id=${art.id}" class="btn btn-primary">Leer artículo</a>
                    </div>
                </article>
            `).join("");
        }
    });
}

function renderizarDetalleArticulo(articulo, todosLosArticulos, prefijoRaiz) {
    document.title = `${articulo.titulo} | Punto Cero`;

    document.getElementById("articulo-titulo").textContent = articulo.titulo;
    document.getElementById("articulo-subtitulo").textContent = articulo.subtitulo;
    document.getElementById("articulo-resumen").textContent = articulo.resumen;
    document.getElementById("articulo-autor-nombre").textContent = articulo.autor.nombre;

    const fotoAutor = document.getElementById("articulo-autor-foto");
    fotoAutor.src = resolverRuta(articulo.autor.foto, prefijoRaiz);
    fotoAutor.alt = articulo.autor.nombre;

    document.getElementById("parte1-titulo").textContent = articulo.primeraParte.titulo;
    const imgParte1 = document.getElementById("parte1-imagen");
    imgParte1.src = resolverRuta(articulo.primeraParte.imagen, prefijoRaiz);
    imgParte1.alt = articulo.primeraParte.titulo;

    document.getElementById("parte1-parrafos").innerHTML = articulo.primeraParte.parrafos
        .map(p => `<p>${p}</p>`)
        .join("");

    document.getElementById("parte1-lista").innerHTML = articulo.primeraParte.puntosClave
        .map(item => `<li>${item}</li>`)
        .join("");

    document.getElementById("extras-titulo").textContent = articulo.detallesExtras.titulo;
    document.getElementById("extras-intro").textContent = articulo.detallesExtras.introduccion;
    document.getElementById("extras-lista").innerHTML = articulo.detallesExtras.lista
        .map(item => `<li>${item}</li>`)
        .join("");

    document.getElementById("cierre-titulo").textContent = articulo.cierre.titulo;
    const imgCierre = document.getElementById("cierre-imagen");
    imgCierre.src = resolverRuta(articulo.cierre.imagen, prefijoRaiz);
    imgCierre.alt = articulo.cierre.titulo;

    document.getElementById("cierre-parrafos").innerHTML = articulo.cierre.parrafos
        .map(p => `<p>${p}</p>`)
        .join("");

    // Carrusel con flechas para artículos relacionados
    const relacionados = todosLosArticulos.filter(item => item.id !== articulo.id);
    const gridRelacionados = document.getElementById("relacionados-grid");

    if (!gridRelacionados || relacionados.length === 0) return;

    let contenedorCarrusel = gridRelacionados.parentElement;
    if (!contenedorCarrusel.classList.contains("relacionados-carrusel")) {
        contenedorCarrusel = document.createElement("div");
        contenedorCarrusel.className = "relacionados-carrusel";
        gridRelacionados.parentNode.insertBefore(contenedorCarrusel, gridRelacionados);

        const btnAnterior = document.createElement("button");
        btnAnterior.type = "button";
        btnAnterior.className = "btn-carrusel btn-carrusel-prev";
        btnAnterior.setAttribute("aria-label", "Artículos anteriores");
        btnAnterior.innerHTML = "&#8592;";

        const btnSiguiente = document.createElement("button");
        btnSiguiente.type = "button";
        btnSiguiente.className = "btn-carrusel btn-carrusel-next";
        btnSiguiente.setAttribute("aria-label", "Siguientes artículos");
        btnSiguiente.innerHTML = "&#8594;";

        contenedorCarrusel.appendChild(btnAnterior);
        contenedorCarrusel.appendChild(gridRelacionados);
        contenedorCarrusel.appendChild(btnSiguiente);
    }

    let indiceInicio = 0;

    function pintarTarjetasRelacionadas() {
        const visibles = [];
        const limite = Math.min(3, relacionados.length);

        for (let i = 0; i < limite; i++) {
            const indiceReal = (indiceInicio + i) % relacionados.length;
            visibles.push(relacionados[indiceReal]);
        }

        gridRelacionados.innerHTML = visibles.map(rel => `
            <article class="relacionado-card">
                <h3>${rel.titulo}</h3>
                <img src="${resolverRuta(rel.imagenCard || rel.imagenHero, prefijoRaiz)}" alt="${rel.titulo}">
                <p>${rel.resumenCorto}</p>
                <a href="index.html?id=${rel.id}" class="btn btn-primary">Ver más</a>
            </article>
        `).join("");
    }

    contenedorCarrusel.querySelector(".btn-carrusel-prev").onclick = () => {
        indiceInicio = (indiceInicio - 1 + relacionados.length) % relacionados.length;
        pintarTarjetasRelacionadas();
    };

    contenedorCarrusel.querySelector(".btn-carrusel-next").onclick = () => {
        indiceInicio = (indiceInicio + 1) % relacionados.length;
        pintarTarjetasRelacionadas();
    };

    pintarTarjetasRelacionadas();
}

function renderizarDirectorio(contactos) {
    const categorias = ["alimentacion", "ejercicio", "salud-mental"];

    categorias.forEach(cat => {
        const seccion = document.getElementById(cat);
        if (!seccion) return;

        const grid = seccion.querySelector(".apoyo-grid");
        const filtrados = contactos.filter(item => item.categoria === cat);

        if (filtrados.length > 0 && grid) {
            grid.innerHTML = filtrados.map(contacto => {
                const atributosExternos = contacto.soloLlamada ? "" : 'target="_blank" rel="noopener noreferrer"';
                return `
                    <article class="contacto-card">
                        <h3>${contacto.nombre}</h3>
                        <p>${contacto.descripcion}</p>
                        <div class="contacto-card-acciones">
                            <a href="${obtenerEnlaceWhatsApp(contacto)}" ${atributosExternos} class="btn btn-primary">${contacto.textoBoton || "Contactar"}</a>
                            <a href="profesional/index.html?id=${contacto.id}" class="btn btn-dark">Más información</a>
                        </div>
                    </article>
                `;
            }).join("");
        }
    });
}

function renderizarDetalleProfesional(profesional, prefijoRaiz) {
    document.title = `${profesional.nombre} | Punto Cero`;

    document.getElementById("profesional-categoria").textContent = profesional.categoriaNombre || "";
    document.getElementById("profesional-nombre").textContent = profesional.nombre;
    document.getElementById("profesional-especialidad").textContent = profesional.especialidad || "";

    const foto = document.getElementById("profesional-foto");
    foto.src = resolverRuta(profesional.foto, prefijoRaiz);
    foto.alt = profesional.nombre;

    document.getElementById("profesional-biografia").textContent = profesional.biografia || profesional.descripcion;

    const listaTrayectoria = document.getElementById("profesional-trayectoria");
    if (Array.isArray(profesional.trayectoria)) {
        listaTrayectoria.innerHTML = profesional.trayectoria
            .map(item => `<li>${item}</li>`)
            .join("");
    }

    document.getElementById("profesional-enfoque").textContent = profesional.enfoque || "";
    document.getElementById("profesional-modalidad").textContent = profesional.modalidad || "";

    const btnContactar = document.getElementById("profesional-btn-contactar");
    btnContactar.href = obtenerEnlaceWhatsApp(profesional);
    if (profesional.soloLlamada) {
        btnContactar.removeAttribute("target");
        btnContactar.removeAttribute("rel");
    } else {
        btnContactar.target = "_blank";
        btnContactar.rel = "noopener noreferrer";
    }
    btnContactar.textContent = profesional.textoBoton || "Contactar";
}