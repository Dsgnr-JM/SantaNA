(() => {
    const telon = document.getElementById("telon");
    if (!telon) return;

    function abrirTelon() {
        telon.classList.add("abierto");
    }

    function cerrarTelon() {
        telon.classList.remove("abierto");
    }

    function alternarTelon() {
        telon.classList.toggle("abierto");
    }

    window.addEventListener("load", () => {
        setTimeout(() => {
            abrirTelon();
        }, 450);
    });

    window.telon = {
        abrir: abrirTelon,
        cerrar: cerrarTelon,
        alternar: alternarTelon
    };
})();