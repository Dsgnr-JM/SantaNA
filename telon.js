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

    // Inicia cerrado y se abre automáticamente tras una breve pausa al cargar la página
    window.addEventListener("load", () => {
        setTimeout(() => {
            abrirTelon();
        }, 450);
    });

    // Exponer métodos globalmente por si quieres abrir/cerrar el telón desde index.js
    window.telon = {
        abrir: abrirTelon,
        cerrar: cerrarTelon,
        alternar: alternarTelon
    };
})();