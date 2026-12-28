(() => {
    'use strict';

    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = {
        width: 0,
        height: 0,
        dpr: 1,
        particles: [],
        pointer: { x: 0, y: 0, active: false },
        raf: 0,
    };

    function getColors() {
        const dark = document.documentElement.dataset.theme === 'dark';
        return dark
            ? { node: '124, 167, 240', line: '124, 167, 240', nodeAlpha: 0.55, lineAlpha: 0.33 }
            : { node: '50, 90, 175', line: '50, 90, 175', nodeAlpha: 0.42, lineAlpha: 0.24 };
    }

    function createParticle() {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.16 + Math.random() * 0.34;
        return {
            x: Math.random() * state.width,
            y: Math.random() * state.height,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 1.8 + Math.random() * 2.1,
            phase: Math.random() * Math.PI * 2,
            wobble: 0.008 + Math.random() * 0.01,
        };
    }

    function resize() {
        state.dpr = Math.min(window.devicePixelRatio || 1, 2);
        state.width = window.innerWidth;
        state.height = window.innerHeight;
        canvas.width = Math.floor(state.width * state.dpr);
        canvas.height = Math.floor(state.height * state.dpr);
        canvas.style.width = `${state.width}px`;
        canvas.style.height = `${state.height}px`;
        ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

        const area = state.width * state.height;
        const density = state.width < 640 ? 6000 : 7000;
        const count = Math.max(42, Math.min(175, Math.round(area / density)));
        while (state.particles.length < count) state.particles.push(createParticle());
        state.particles.length = count;
    }

    function draw() {
        const width = state.width;
        const height = state.height;
        const particles = state.particles;
        const colors = getColors();
        ctx.clearRect(0, 0, width, height);

        const maxDist = Math.max(125, Math.min(185, Math.min(width, height) * 0.21));
        const maxDistSq = maxDist * maxDist;

        ctx.lineCap = 'round';
        for (let i = 0; i < particles.length; i++) {
            const a = particles[i];
            for (let j = i + 1; j < particles.length; j++) {
                const b = particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const distSq = dx * dx + dy * dy;
                if (distSq > maxDistSq) continue;
                const strength = 1 - Math.sqrt(distSq) / maxDist;
                ctx.strokeStyle = `rgba(${colors.line}, ${(strength * colors.lineAlpha).toFixed(3)})`;
                ctx.lineWidth = 0.75 + strength * 1.35;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
        }

        if (state.pointer.active) {
            const pointerDist = 200;
            const pointerDistSq = pointerDist * pointerDist;
            for (const p of particles) {
                const dx = p.x - state.pointer.x;
                const dy = p.y - state.pointer.y;
                const distSq = dx * dx + dy * dy;
                if (distSq > pointerDistSq) continue;
                const strength = 1 - Math.sqrt(distSq) / pointerDist;
                ctx.strokeStyle = `rgba(${colors.line}, ${(strength * colors.lineAlpha * 0.9).toFixed(3)})`;
                ctx.lineWidth = 0.8 + strength * 1.2;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(state.pointer.x, state.pointer.y);
                ctx.stroke();
            }
        }

        for (const p of particles) {
            ctx.beginPath();
            ctx.fillStyle = `rgba(${colors.node}, ${(colors.nodeAlpha * 0.12).toFixed(3)})`;
            ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.fillStyle = `rgba(${colors.node}, ${colors.nodeAlpha})`;
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function step() {
        const width = state.width;
        const height = state.height;
        const particles = state.particles;
        for (const p of particles) {
            p.phase += p.wobble;
            const swayX = Math.sin(p.phase) * 0.045;
            const swayY = Math.cos(p.phase * 0.8) * 0.04;
            p.x += p.vx + swayX;
            p.y += p.vy + swayY;

            if (p.x < 0) {
                p.x = 0;
                p.vx = Math.abs(p.vx);
            } else if (p.x > width) {
                p.x = width;
                p.vx = -Math.abs(p.vx);
            }
            if (p.y < 0) {
                p.y = 0;
                p.vy = Math.abs(p.vy);
            } else if (p.y > height) {
                p.y = height;
                p.vy = -Math.abs(p.vy);
            }
        }
        draw();
        state.raf = requestAnimationFrame(step);
    }

    function stop() {
        if (state.raf) {
            cancelAnimationFrame(state.raf);
            state.raf = 0;
        }
    }

    function start() {
        stop();
        if (reducedMotion) {
            draw();
            return;
        }
        state.raf = requestAnimationFrame(step);
    }

    window.addEventListener('resize', () => {
        resize();
        if (reducedMotion) draw();
    });

    window.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        state.pointer.x = event.clientX;
        state.pointer.y = event.clientY;
        state.pointer.active = true;
    });

    window.addEventListener('pointerleave', () => {
        state.pointer.active = false;
    });

    window.addEventListener('blur', () => {
        state.pointer.active = false;
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
    });

    const observer = new MutationObserver(() => {
        if (reducedMotion) draw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    resize();
    start();
})();
