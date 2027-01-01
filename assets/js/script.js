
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

// hero: text lifts away while the badges grow into its place
addEventListener('DOMContentLoaded', () => {
    const pin = document.querySelector('.hero.pin'), area = pin.querySelector('.area'),
        words = pin.querySelector('.words'), badges = pin.querySelector('.badges');
    const still = matchMedia('(prefers-reduced-motion:reduce), (max-height:500px)');
    const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) };
    const move = () => {
        if (still.matches) { words.style.cssText = badges.style.cssText = ''; return }
        const r = pin.getBoundingClientRect(), p = -r.top / (r.height - innerHeight);
        const out = ease((p - .05) / .4), grow = ease((p - .1) / .65);
        words.style.transform = `translateY(${-out * 110}%) scale(${1 - out * .08})`;
        words.style.opacity = 1 - out;
        const h = badges.offsetHeight,
            from = Math.max(0, Math.min(words.offsetHeight, area.clientHeight - h * .4)),
            to = Math.max(0, (area.clientHeight - h) * .3);
        badges.style.transform = `translateY(${from + (to - from) * grow}px) scale(${.35 + .65 * grow})`;
    };
    addEventListener('scroll', move, { passive: true });
    addEventListener('resize', move);
    addEventListener('load', move);
    move();
});

// course belt: fill the screen, then add a twin so the loop has no jump
addEventListener('load', () => {
    let width = 0;
    const build = () => {
        if (innerWidth === width) return;
        width = innerWidth;
        document.querySelectorAll('.courses > div').forEach(track => {
            const list = track.firstElementChild;
            list.base ??= [...list.children];
            list.replaceChildren(...list.base);
            list.nextElementSibling?.remove();
            const n = Math.max(1, Math.ceil(innerWidth / list.scrollWidth));
            for (let i = 1; i < n; i++) list.base.forEach(li => list.append(li.cloneNode(true)));
            const twin = list.cloneNode(true);
            twin.setAttribute('aria-hidden', 'true');
            track.append(twin);
            track.style.setProperty('--d', list.scrollWidth / 50 + 's');
        });
    };
    build();
    addEventListener('resize', build);
});

// institution badges: hover or tap to see that institution's certificates
addEventListener('DOMContentLoaded', () => {
    // read the courses from the belt before it makes copies, so there is one list to edit
    const courses = [...document.querySelectorAll('.courses li')].map(li =>
        [li.querySelector('b').textContent, li.querySelector('small').textContent]);
    const panel = document.createElement('div');
    panel.className = 'certs';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.innerHTML = '<header><h2 id="certs-title"></h2><button type="button" aria-label="Close">×</button></header><ul></ul>';
    panel.setAttribute('aria-labelledby', 'certs-title');
    document.body.append(panel);
    let current = null, pinned = false, timer;
    const close = () => { clearTimeout(timer); panel.hidden = true; current = null; pinned = false };
    const open = b => {
        clearTimeout(timer);
        current = b;
        panel.querySelector('h2').textContent = b.querySelector('img').alt;
        panel.querySelector('ul').replaceChildren(...courses.filter(c => c[1].includes(b.dataset.org)).map((c, i) => {
            const li = document.createElement('li');
            li.textContent = c[0];
            li.style.setProperty('--i', i);
            return li;
        }));
        panel.hidden = false;
        // sit over the badge, kept inside the screen
        const r = b.getBoundingClientRect();
        const clamp = (v, max) => Math.max(16, Math.min(v, max));
        panel.style.left = clamp(r.left + r.width / 2 - panel.offsetWidth / 2, innerWidth - panel.offsetWidth - 16) + 'px';
        panel.style.top = clamp(r.top + r.height * .25, innerHeight - panel.offsetHeight - 16) + 'px';
    };
    const leave = () => { if (!pinned) timer = setTimeout(close, 400) };
    document.querySelectorAll('.badges button').forEach(b => {
        b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !pinned) open(b) });
        b.addEventListener('pointerleave', leave);
        b.addEventListener('click', () => {
            if (pinned && current === b) return close();
            open(b);
            pinned = true;
        });
    });
    panel.addEventListener('pointerenter', () => clearTimeout(timer));
    panel.addEventListener('pointerleave', leave);
    panel.addEventListener('pointermove', e => {
        const r = panel.getBoundingClientRect();
        panel.style.setProperty('--x', e.clientX - r.left + 'px');
        panel.style.setProperty('--y', e.clientY - r.top + 'px');
    });
    addEventListener('scroll', close, { passive: true });
    panel.querySelector('button').addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape') close() });
    addEventListener('click', e => { if (!e.target.closest('.certs, .badges button')) close() });
});

// phone only: swipe or wait to send the front website card to the back
addEventListener('DOMContentLoaded', () => {
    const box = document.querySelector('.swap');
    if (!box) return;
    let order = [...box.querySelectorAll('.swap-card')], timer, start = null, moved = false, busy = false, seen = false;
    const name = box.querySelector('.swap-name');
    const phone = matchMedia('(max-width:760px)'), still = matchMedia('(prefers-reduced-motion:reduce)');
    const paint = () => {
        order.forEach((c, i) => c.style.setProperty('--i', i));
        name.textContent = order[0].dataset.name;
    };
    const play = () => {
        clearTimeout(timer);
        if (seen && phone.matches && !still.matches && !document.hidden) timer = setTimeout(next, 4000);
    };
    const next = async () => {
        if (busy) return;
        busy = true;
        const front = order[0];
        if (!still.matches) {
            const drop = front.animate({ transform: 'translate(0, 55vw) skewY(6deg)', opacity: 0 }, { duration: 320, easing: 'ease-in', fill: 'forwards' });
            await drop.finished;
            drop.cancel();
        }
        front.style.transform = '';
        order.push(order.shift());
        paint();
        busy = false;
        play();
    };
    box.addEventListener('pointerdown', e => {
        moved = false;
        if (e.target.closest('.swap-card') !== order[0]) return;
        start = e.clientX;
        clearTimeout(timer);
    });
    addEventListener('pointermove', e => {
        if (start === null) return;
        const dx = e.clientX - start;
        if (Math.abs(dx) > 8) moved = true;
        order[0].style.transform = `translateX(${dx}px) rotate(${dx / 25}deg) skewY(6deg)`;
    });
    const end = e => {
        if (start === null) return;
        const far = e.type === 'pointerup' && Math.abs(e.clientX - start) > 60;
        start = null;
        if (far) next();
        else { order[0].style.transform = ''; play() }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    box.addEventListener('click', e => {
        const card = e.target.closest('.swap-card');
        if (!card) return;
        // a swipe must not open the site; tapping a back card brings it forward
        if (moved) return e.preventDefault();
        if (card !== order[0]) {
            e.preventDefault();
            while (order[0] !== card) order.push(order.shift());
            paint();
            play();
        }
    });
    new IntersectionObserver(es => { seen = es[0].isIntersecting; play() }).observe(box);
    document.addEventListener('visibilitychange', play);
    paint();
});
