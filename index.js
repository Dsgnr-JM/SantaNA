(() => {
    const section1 = document.querySelector(".section-1");
    const bg = document.querySelector(".section-1 .bg");
    const btn = document.querySelector(".section-1 button");
    const niebla = document.getElementById("niebla");
    const section2 = document.getElementById("escena-2");

    if (!section1 || !bg || !btn) return;

    let transicionIniciada = false;

    function iniciarTransicionEscena() {
        if (transicionIniciada) return;
        transicionIniciada = true;

        section1.classList.add("entrando");
        bg.classList.add("zoom-derecha");

        // Espera a que termine el zoom/recorrido de la imagen (2500ms)
        setTimeout(() => {
            if (niebla) {
                niebla.classList.add("activa");
            }

            // A mitad del barrido de niebla (derecha -> izquierda), se lleva la escena 1 y entra la escena 2 en azul
            setTimeout(() => {
                section1.classList.add("llevada-por-niebla");
                if (section2) {
                    section2.classList.add("activa");
                    // Inicia la vista en la base del árbol (los regalos)
                    section2.scrollTop = section2.scrollHeight;
                }
            }, 750);
        }, 2500);
    }

    btn.addEventListener("click", iniciarTransicionEscena);


})();

