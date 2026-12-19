(() => {
    const section1 = document.querySelector(".section-1");
    const bg = document.querySelector(".section-1 .bg");
    const btn = document.querySelector(".section-1 button");
    const niebla = document.getElementById("niebla");
    const section2 = document.getElementById("escena-2");

    const cabanaEscena = document.querySelector(".cabana-escena");
    const cabanaBg = document.getElementById("cabana-bg");
    const cabanaWallExtra = document.getElementById("cabana-wall-extra");
    const treeContainer = document.getElementById("tree-container");
    const treeSvg = document.getElementById("christmas-tree");
    const trunkGroup = document.getElementById("tree-trunk-group");
    const layersGroup = document.getElementById("tree-layers");
    const decorationsGroup = document.getElementById("tree-decorations");
    const starGroup = document.getElementById("tree-star-group");
    const giftsGroup = document.getElementById("tree-gifts-group");
    const treeCardsGroup = document.getElementById("tree-cards");

    const cartaModal = document.getElementById("carta-modal");
    const cartaClose = document.getElementById("carta-close");
    const cartaPara = document.getElementById("carta-para");
    const cartaImagen = document.getElementById("carta-imagen");

    const svgNS = "http://www.w3.org/2000/svg";

    const SANITY_PROJECT_ID = "g6v623k6";
    const SANITY_DATASET = "production";
    const SANITY_API_VERSION = "v2025-02-19";
    const SANITY_QUERY = '*[_type=="item"] | order(_createdAt desc) {"nombre":nombre,"imagen":imagen.asset->url}';

    const cartasArbolFallback = [
        { nombre: "Ana", imagen: "./assets/cartas/ana.png" },
        { nombre: "Yair", imagen: "./assets/cartas/yair.png" },
        { nombre: "jota", imagen: "./assets/cartas/Ejemplo.jpg" }
    ];

    function crearEl(tag, attrs = {}) {
        const el = document.createElementNS(svgNS, tag);
        for (const [k, v] of Object.entries(attrs)) {
            el.setAttribute(k, v);
        }
        return el;
    }

    function abrirCarta(nombre, imagen) {
        if (!cartaModal || !cartaPara || !cartaImagen) return;

        cartaPara.textContent = nombre;
        cartaImagen.src = imagen;
        cartaImagen.alt = `Carta de Navidad para ${nombre}`;

        cartaModal.classList.add("abierta");
        cartaModal.setAttribute("aria-hidden", "false");
    }

    function cerrarCarta() {
        if (!cartaModal) return;

        cartaModal.classList.remove("abierta");
        cartaModal.setAttribute("aria-hidden", "true");
    }

    if (cartaClose) {
        cartaClose.addEventListener("click", cerrarCarta);
    }

    if (cartaModal) {
        cartaModal.addEventListener("click", (e) => {
            if (e.target === cartaModal) {
                cerrarCarta();
            }
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && cartaModal && cartaModal.classList.contains("abierta")) {
            cerrarCarta();
        }
    });

    function extenderParedCabana(extraAltoSvg) {
        if (!cabanaBg || !cabanaWallExtra) return;

        const extra = Math.max(0, Math.ceil(extraAltoSvg));
        cabanaBg.setAttribute("viewBox", `0 ${-extra} 1200 ${720 + extra}`);
        cabanaWallExtra.innerHTML = "";

        if (extra === 0) return;

        cabanaWallExtra.appendChild(crearEl("rect", {
            x: 0,
            y: -extra,
            width: 1200,
            height: extra,
            fill: "#3a1e10"
        }));

        const tablones = crearEl("g", {
            stroke: "#221007",
            "stroke-width": "3.5",
            opacity: "0.65"
        });

        for (let y = -60; y >= -extra; y -= 60) {
            tablones.appendChild(crearEl("line", {
                x1: 0,
                y1: y,
                x2: 1200,
                y2: y
            }));
        }
        cabanaWallExtra.appendChild(tablones);

        cabanaWallExtra.appendChild(crearEl("rect", {
            x: 0,
            y: -extra,
            width: 42,
            height: extra,
            fill: "#2a140a"
        }));
        cabanaWallExtra.appendChild(crearEl("rect", {
            x: 1158,
            y: -extra,
            width: 42,
            height: extra,
            fill: "#2a140a"
        }));
    }

    function construirArbolDinamico(cartas) {
        if (!treeSvg || !layersGroup || !decorationsGroup || !starGroup || !giftsGroup || !treeCardsGroup || !trunkGroup) {
            return;
        }

        const separacionCapas = 3;
        const inicioCapaIndex = 1;

        const capaMaximaRequerida = cartas.length > 0
            ? inicioCapaIndex + (cartas.length - 1) * separacionCapas + 2
            : 9;
        const totalCapas = Math.max(9, capaMaximaRequerida);
        const extraCapas = Math.max(0, totalCapas - 9);

        const cx = 300;
        const pasoY = 66;
        const altoCapa = 104;
        const alturaTronco = 78;
        const alturaRegalos = 72;

        // Anclamos la base del árbol y hacemos crecer las capas hacia arriba
        const ultimaCapaY = 678;
        const baseYPrimeraCapa = ultimaCapaY - (totalCapas - 1) * pasoY;
        const topY = baseYPrimeraCapa - 108;

        const extraAltoSvg = Math.max(0, -topY + 60);
        const minY = -extraAltoSvg;
        const troncoBottomY = ultimaCapaY + 24 + alturaTronco;
        const giftsTopY = troncoBottomY - alturaRegalos + 6;
        const viewBoxHeight = (troncoBottomY + 28) - minY;

        extenderParedCabana(extraAltoSvg);

        const extraVh = extraCapas * 12;
        const alturaVh = 165 + extraVh;
        if (treeContainer) {
            treeContainer.style.height = `${alturaVh - 5}vh`;
        }
        if (cabanaEscena) {
            cabanaEscena.style.minHeight = `${alturaVh}vh`;
        }
        treeSvg.setAttribute("viewBox", `0 ${minY} 600 ${viewBoxHeight}`);

        trunkGroup.innerHTML = "";
        layersGroup.innerHTML = "";
        decorationsGroup.innerHTML = "";
        starGroup.innerHTML = "";
        giftsGroup.innerHTML = "";
        treeCardsGroup.innerHTML = "";

        trunkGroup.appendChild(crearEl("rect", {
            x: cx - 34,
            y: ultimaCapaY - 18,
            width: 68,
            height: troncoBottomY - (ultimaCapaY - 18),
            rx: 6,
            fill: "url(#trunkGrad)"
        }));

        const capasData = [];
        const minSemiAncho = 64;
        const maxSemiAncho = 228;

        for (let i = 0; i < totalCapas; i++) {
            const yBase = baseYPrimeraCapa + i * pasoY;
            const yPico = yBase - altoCapa;
            const progreso = totalCapas > 1 ? i / (totalCapas - 1) : 1;
            const semiAncho = Math.min(
                maxSemiAncho,
                Math.round(minSemiAncho + Math.pow(progreso, 0.88) * (maxSemiAncho - minSemiAncho))
            );

            const ovalacionY = Math.round(18 + progreso * 28);
            const curvoY = yBase + ovalacionY;

            capasData.push({
                index: i,
                yPico,
                yBase,
                semiAncho,
                ovalacionY,
                curvoY,
                yCarta: yBase - 36
            });
        }

        for (let i = capasData.length - 1; i >= 0; i--) {
            const c = capasData[i];
            const fillGrad = i < 3
                ? "url(#topConeGrad)"
                : (i % 2 === 0 ? "url(#pineLight)" : "url(#pineDark)");
            const d = `M${cx} ${c.yPico} L${cx - c.semiAncho} ${c.yBase} Q${cx} ${c.curvoY} ${cx + c.semiAncho} ${c.yBase} Z`;
            layersGroup.appendChild(crearEl("path", { d, fill: fillGrad }));
        }

        const coloresEsferas = ["#e63946", "#ffd166", "#4cc9f0", "#b5179e"];
        const coloresLuces = ["#ff3b30", "#00e5ff", "#ffe600", "#39ff14", "#ff00ff"];
        const lucesGrupo = crearEl("g", { filter: "url(#bulbGlow)" });

        capasData.forEach((c, i) => {
            const gWidth = c.semiAncho * 0.76;
            const gY = c.yBase - 10;
            const gCurva = Math.round(24 + (c.ovalacionY * 0.55));

            decorationsGroup.appendChild(crearEl("path", {
                d: `M${cx - gWidth} ${gY} Q${cx} ${gY + gCurva} ${cx + gWidth} ${gY}`,
                fill: "none",
                stroke: "#ffd166",
                "stroke-width": "4.5",
                "stroke-linecap": "round",
                opacity: "0.9"
            }));

            const numEsferas = Math.min(5, 2 + Math.floor(i * 0.45));
            for (let e = 0; e < numEsferas; e++) {
                const t = numEsferas === 1 ? 0 : (e / (numEsferas - 1)) * 2 - 1;
                const ex = cx + t * (c.semiAncho * 0.7);
                const ey = gY + (1 - t * t) * (gCurva * 0.45);
                decorationsGroup.appendChild(crearEl("circle", {
                    cx: ex.toFixed(1),
                    cy: ey.toFixed(1),
                    r: (7.5 + Math.min(i * 0.45, 4)).toFixed(1),
                    fill: coloresEsferas[(i + e) % coloresEsferas.length]
                }));
            }

            const numLuces = Math.min(6, 3 + Math.floor(i * 0.45));
            for (let l = 0; l < numLuces; l++) {
                const t = numLuces === 1 ? 0 : (l / (numLuces - 1)) * 2 - 1;
                const lx = cx + t * (c.semiAncho * 0.78);
                const ly = c.yPico + (c.yBase - c.yPico) * 0.62 + (1 - t * t) * (gCurva * 0.35);
                const claseBulb = l % 3 === 1 ? "bulb b2" : l % 3 === 2 ? "bulb b3" : "bulb b1";
                lucesGrupo.appendChild(crearEl("circle", {
                    cx: lx.toFixed(1),
                    cy: ly.toFixed(1),
                    r: "6.5",
                    fill: coloresLuces[(i * 2 + l) % coloresLuces.length],
                    class: claseBulb
                }));
            }
        });

        decorationsGroup.appendChild(lucesGrupo);

        const estrellaG = crearEl("g", { class: "tree-star" });
        estrellaG.appendChild(crearEl("circle", {
            cx: cx,
            cy: topY - 8,
            r: "44",
            fill: "url(#starGlow)"
        }));
        estrellaG.appendChild(crearEl("polygon", {
            points: `${cx},${topY - 44} ${cx + 11},${topY - 19} ${cx + 38},${topY - 17} ${cx + 17},${topY} ${cx + 24},${topY + 26} ${cx},${topY + 11} ${cx - 24},${topY + 26} ${cx - 17},${topY} ${cx - 38},${topY - 17} ${cx - 11},${topY - 19}`,
            fill: "#ffd700",
            stroke: "#fff3b0",
            "stroke-width": "2"
        }));
        starGroup.appendChild(estrellaG);

        const regalosConfig = [
            { x: 138, w: 74, h: 64, box: "#d62828", ribbon: "#ffd166", cls: "gift g1" },
            { x: 222, w: 68, h: 54, box: "#1d3557", ribbon: "#a8dadc", cls: "gift g2" },
            { x: 310, w: 72, h: 62, box: "#e9c46a", ribbon: "#e76f51", cls: "gift g3" },
            { x: 392, w: 70, h: 68, box: "#2a9d8f", ribbon: "#f4a261", cls: "gift g4" }
        ];

        regalosConfig.forEach((reg) => {
            const ry = giftsTopY + (alturaRegalos - reg.h);
            const gg = crearEl("g", {
                class: reg.cls,
                transform: `translate(${reg.x}, ${ry})`
            });
            gg.appendChild(crearEl("rect", { width: reg.w, height: reg.h, rx: 6, fill: reg.box }));
            gg.appendChild(crearEl("rect", { x: reg.w / 2 - 6.5, y: 0, width: 13, height: reg.h, fill: reg.ribbon }));
            gg.appendChild(crearEl("rect", { x: 0, y: reg.h * 0.4, width: reg.w, height: 13, fill: reg.ribbon }));
            gg.appendChild(crearEl("path", {
                d: `M${reg.w / 2} 0 C${reg.w / 2 - 18} -16 ${reg.w / 2 - 25} 2 ${reg.w / 2} 0 C${reg.w / 2 + 25} -16 ${reg.w / 2 + 18} 2 ${reg.w / 2} 0 Z`,
                fill: reg.ribbon
            }));
            giftsGroup.appendChild(gg);
        });

        const factoresLado = [-0.28, 0.28, -0.34, 0.34];
        const cardWidth = 48;
        const cardHeight = 30;

        cartas.forEach((carta, idx) => {
            const layerIndex = inicioCapaIndex + idx * separacionCapas;
            const layer = capasData[layerIndex] || capasData[capasData.length - 1];
            const factor = factoresLado[idx % factoresLado.length];

            const maxOffsetPermitido = Math.max(0, layer.semiAncho * 0.52 - cardWidth / 2);
            const offsetX = Math.max(-maxOffsetPermitido, Math.min(maxOffsetPermitido, layer.semiAncho * factor));

            const x = cx + offsetX - cardWidth / 2;
            const y = layer.yCarta;

            const g = crearEl("g", {
                class: "tree-card",
                "data-nombre": carta.nombre,
                "data-imagen": carta.imagen
            });

            g.appendChild(crearEl("rect", {
                x: x + cardWidth / 2 - 5,
                y: y - 5,
                width: 10,
                height: 7,
                rx: 2,
                class: "tree-card-ribbon"
            }));

            g.appendChild(crearEl("rect", {
                x,
                y,
                width: cardWidth,
                height: cardHeight,
                rx: 3,
                class: "tree-card-paper"
            }));

            g.appendChild(crearEl("line", {
                x1: x + 7,
                y1: y + cardHeight - 6,
                x2: x + cardWidth - 7,
                y2: y + cardHeight - 6,
                stroke: "#d62828",
                "stroke-width": "1.4",
                "stroke-linecap": "round"
            }));

            const texto = crearEl("text", {
                x: x + cardWidth / 2,
                y: y + cardHeight / 2 - 1,
                class: "tree-card-name"
            });
            texto.textContent = carta.nombre;

            g.appendChild(texto);
            g.addEventListener("click", () => abrirCarta(carta.nombre, carta.imagen));
            treeCardsGroup.appendChild(g);
        });
    }

    async function obtenerCartasSanity() {
        const url = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(SANITY_QUERY)}`;
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`Sanity HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!Array.isArray(data.result)) {
            return [];
        }
        return data.result
            .filter((item) => item && typeof item.nombre === "string" && typeof item.imagen === "string" && item.imagen.length > 0)
            .map((item) => ({
                nombre: item.nombre.trim(),
                imagen: item.imagen
            }));
    }

    async function inicializarArbol() {
        construirArbolDinamico(cartasArbolFallback);

        if (!SANITY_PROJECT_ID || SANITY_PROJECT_ID === "TU_PROJECT_ID") {
            return;
        }

        try {
            const cartasRemotas = await obtenerCartasSanity();
            if (cartasRemotas.length > 0) {
                construirArbolDinamico(cartasRemotas);
            }
        } catch (err) {
            console.warn("No se pudieron cargar cartas desde Sanity; se mantiene el respaldo local:", err);
        }
    }

    inicializarArbol();

    if (!section1 || !bg || !btn) return;

    let transicionIniciada = false;

    function iniciarTransicionEscena() {
        if (transicionIniciada) return;
        transicionIniciada = true;

        section1.classList.add("entrando");
        bg.classList.add("zoom-derecha");

        setTimeout(() => {
            if (niebla) {
                niebla.classList.add("activa");
            }

            setTimeout(() => {
                section1.classList.add("llevada-por-niebla");
                if (section2) {
                    section2.classList.add("activa");
                    requestAnimationFrame(() => {
                        section2.scrollTop = section2.scrollHeight;
                    });
                }
            }, 750);
        }, 2500);
    }

    btn.addEventListener("click", iniciarTransicionEscena);
})();