
document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded', () => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .2 });
    document.querySelectorAll('.reveal').forEach(e => io.observe(e));
    // second copy of the logos makes the loop seamless
    const belt = document.querySelector('.belt ul');
    [...belt.children].forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); belt.append(c) });
    const mid = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('mid', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    document.querySelectorAll('.work').forEach(e => mid.observe(e));
    const s = document.querySelector('.stage');
    const touch = matchMedia('(pointer:coarse)').matches;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let q = 0, mx = 0, my = 0;
    const draw = () => {
        q = 0; const r = s.getBoundingClientRect(), h = innerHeight; if (r.bottom < 0) return;
        const t = Math.min(1, Math.max(0, (h * .75 - r.top) / (h * (touch ? .5 : .6))));
        if (touch) mx = (Math.sin(scrollY / 160) * .5).toFixed(2); // scroll stands in for the mouse tilt
        s.style.setProperty('--t', t.toFixed(3)); s.style.setProperty('--mx', mx); s.style.setProperty('--my', my)
    };
    const ask = () => { q || (q = requestAnimationFrame(draw)) };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    if (matchMedia('(pointer:fine)').matches) s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - .5).toFixed(2); my = ((e.clientY - r.top) / r.height - .5).toFixed(2); ask() });
    s.addEventListener('pointerleave', () => { mx = my = 0; ask() }); draw()
});

// the K's leg grows into the credential ribbon as you scroll
addEventListener('DOMContentLoaded', () => {
    const r = document.querySelector('.ribbon');
    if (!r || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const grow = () => {
        const b = r.getBoundingClientRect();
        r.closest('.creds').style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .85 - b.top) / b.height)).toFixed(3));
    };
    addEventListener('scroll', grow, { passive: true });
    addEventListener('resize', grow);
    grow();
});
