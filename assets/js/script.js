
document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded', () => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .2 });
    document.querySelectorAll('.reveal').forEach(e => io.observe(e));
    const s = document.querySelector('.stage');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let q = 0, mx = 0, my = 0;
    const draw = () => {
        q = 0; const r = s.getBoundingClientRect(), h = innerHeight; if (r.bottom < 0) return;
        s.style.setProperty('--t', Math.min(1, Math.max(0, scrollY / (h * .55))).toFixed(3)); s.style.setProperty('--mx', mx); s.style.setProperty('--my', my)
    };
    const ask = () => { q || (q = requestAnimationFrame(draw)) };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    if (matchMedia('(pointer:fine)').matches) s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - .5).toFixed(2); my = ((e.clientY - r.top) / r.height - .5).toFixed(2); ask() });
    s.addEventListener('pointerleave', () => { mx = my = 0; ask() }); draw()
});
