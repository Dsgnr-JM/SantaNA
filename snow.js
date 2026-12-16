(() => {
    const canvas = document.querySelector(".snow-canvas");
    const section = document.querySelector(".section-1");
    if (!canvas || !section) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext("2d", { alpha: true });

    // Copo base suave pre-renderizado para evitar calcular gradientes complejos en cada frame
    const sprite = document.createElement("canvas");
    const spriteSize = 32;
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sctx = sprite.getContext("2d");

    const grad = sctx.createRadialGradient(
        spriteSize / 2,
        spriteSize / 2,
        1,
        spriteSize / 2,
        spriteSize / 2,
        spriteSize / 2
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    grad.addColorStop(0.55, "rgba(255, 255, 255, 0.45)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");

    sctx.fillStyle = grad;
    sctx.beginPath();
    sctx.arc(spriteSize / 2, spriteSize / 2, spriteSize / 2, 0, Math.PI * 2);
    sctx.fill();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes = [];

    function createFlake(randomY = true) {
        const depth = Math.random(); // 0 = lejano/pequeño/tenue, 1 = cercano/grande/más visible
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -20,
            size: 6 + depth * 18, // Diámetro visual en px
            speedY: 28 + depth * 55, // Píxeles por segundo
            swayAmp: 8 + depth * 18,
            swaySpeed: 0.8 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.16 + depth * 0.42 // Semitonos transparentes
        };
    }

    function resize() {
        const rect = section.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2); // Limita DPR a 2 para cuidar rendimiento en pantallas de alta densidad

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.min(140, Math.max(35, Math.floor(width / 12)));
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
    }

    let lastTime = performance.now();
    let elapsed = 0;

    function tick(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.05); // Evita saltos grandes al cambiar de pestaña
        lastTime = now;
        elapsed += dt;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.y += f.speedY * dt;
            const swayX = Math.sin(elapsed * f.swaySpeed + f.phase) * f.swayAmp;
            const drawX = f.x + swayX;

            if (f.y - f.size > height) {
                flakes[i] = createFlake(false);
                flakes[i].x = Math.random() * width;
                continue;
            }

            ctx.globalAlpha = f.alpha;
            ctx.drawImage(sprite, drawX - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
    requestAnimationFrame(tick);
})();