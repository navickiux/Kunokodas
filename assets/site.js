/* =========================================================
   Kūno kodas — shared behaviour (loaded at the end of every page)
   ========================================================= */

/* ----------------------------------------------------------
   1) FORMŲ SIUNTIMAS  — SVARBU!
   GitHub Pages negali pats siųsti laiškų. Nemokamas sprendimas:
   https://web3forms.com → įveskite info@kunokodas.lt → gausite
   „Access Key“ laišku → įklijuokite jį žemiau tarp kabučių.
   Kol raktas tuščias, forma atidarys el. pašto programą su
   jau užpildytu laišku (registracija nebus prarasta).
---------------------------------------------------------- */
const KK_CONFIG = {
    web3formsKey: '',               // pvz. 'a1b2c3d4-....'
    email: 'info@kunokodas.lt',
    phone: '+37062793618',
    phonePretty: '+370 627 93618',

    /* ---- MARKETINGAS ----
       Google Analytics 4: analytics.google.com → sukurkite srautą
       → įklijuokite „Measurement ID“ (pvz. 'G-ABC123XYZ').
       Kol tuščia – jokio sekimo ir jokio slapukų pranešimo. */
    ga4Id: '',

    /* Viršutinė juosta. Norėdami išjungti: announcement: null
       Pakeitę tekstą, pakeiskite ir id – juosta vėl pasirodys visiems. */
    announcement: {
        id: 'kaledos-2026-b',
        text: '🎁 Dovanų kuponai šventėms · Naujiems pacientams pirmas ištyrimas tik 49 €',
        linkText: 'Užsakyti kuponą →',
        link: 'kainos.html#dovanu-kuponai'
    }
};

(function () {
    'use strict';

    /* ---------- Mobile navigation ---------- */
    const header = document.querySelector('header');
    const navbar = document.querySelector('.navbar');
    const menu = document.querySelector('.nav-menu');
    if (navbar && menu) {
        menu.id = menu.id || 'main-menu';
        const toggle = document.createElement('button');
        toggle.className = 'nav-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-label', 'Atidaryti meniu');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', menu.id);
        toggle.innerHTML = '<span></span><span></span><span></span>';
        navbar.appendChild(toggle);

        const cta = document.createElement('li');
        cta.className = 'nav-cta';
        cta.innerHTML = '<button type="button" class="btn-gold" data-open-booking><i class="fa-regular fa-calendar-check"></i> Registruotis vizitui</button>';
        menu.appendChild(cta);

        const setOpen = (open) => {
            header.classList.toggle('nav-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Uždaryti meniu' : 'Atidaryti meniu');
        };
        toggle.addEventListener('click', () => setOpen(!header.classList.contains('nav-open')));
        menu.addEventListener('click', (e) => { if (e.target.closest('a,button')) setOpen(false); });
        window.addEventListener('resize', () => { if (window.innerWidth > 1024) setOpen(false); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    }
    document.querySelectorAll('.nav-link.active').forEach(a => a.setAttribute('aria-current', 'page'));

    /* ---------- Sticky mobile call / book bar ---------- */
    const bar = document.createElement('div');
    bar.className = 'mobile-cta';
    bar.innerHTML =
        '<a class="btn-outline" href="tel:' + KK_CONFIG.phone + '"><i class="fa-solid fa-phone"></i> Skambinti</a>' +
        '<button type="button" class="btn-gold" data-open-booking><i class="fa-regular fa-calendar-check"></i> Registruotis</button>';
    document.body.appendChild(bar);

    /* ---------- Skip link ---------- */
    const main = document.querySelector('main');
    if (main) {
        main.id = main.id || 'turinys';
        const skip = document.createElement('a');
        skip.className = 'skip-link';
        skip.href = '#' + main.id;
        skip.textContent = 'Pereiti prie turinio';
        document.body.prepend(skip);
    }

    /* ---------- Booking modal (improve existing one) ---------- */
    const modal = document.getElementById('bookingModal');
    let lastFocus = null;

    window.openModal = function (service, detail) {
        if (!modal) { location.href = 'kontaktai.html'; return; }
        lastFocus = document.activeElement;
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        if (typeof service === 'string') {
            const sel = modal.querySelector('select');
            if (sel) [...sel.options].forEach(o => { if (o.text.indexOf(service) === 0) sel.value = o.value; });
        }
        /* Chosen duration / price (from the services page) */
        const form = modal.querySelector('form');
        let chosen = modal.querySelector('.booking-choice');
        if (typeof detail === 'string' && detail && form) {
            if (!chosen) {
                chosen = document.createElement('div');
                chosen.className = 'booking-choice';
                chosen.innerHTML = '<i class="fa-solid fa-circle-check"></i><div><small>Pasirinkta</small><b></b></div>' +
                    '<input type="hidden" name="pasirinkta_trukme_ir_kaina">';
                form.insertBefore(chosen, form.firstChild);
            }
            chosen.querySelector('b').textContent = service + ' · ' + detail;
            chosen.querySelector('input').value = detail;
            chosen.hidden = false;
        } else if (chosen) {
            chosen.hidden = true;
            chosen.querySelector('input').value = '';
        }
        const first = modal.querySelector('input, select, textarea');
        if (first) setTimeout(() => first.focus(), 50);
    };
    window.closeModal = function () {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
        if (lastFocus) lastFocus.focus();
    };
    if (modal) {
        const box = modal.querySelector('.modal');
        if (box) {
            box.setAttribute('role', 'dialog');
            box.setAttribute('aria-modal', 'true');
            const h = box.querySelector('h2');
            if (h) { h.id = 'bookingTitle'; box.setAttribute('aria-labelledby', 'bookingTitle'); }
        }
        const close = modal.querySelector('.modal-close');
        if (close) close.setAttribute('aria-label', 'Uždaryti');
        modal.addEventListener('click', (e) => { if (e.target === modal) window.closeModal(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) window.closeModal();
        });
    }
    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-open-booking]');
        if (b) { e.preventDefault(); window.openModal(b.getAttribute('data-service') || undefined); }
    });

    /* ---------- Forms: names, labels, consent, date limits ---------- */
    const slug = (t) => t.toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    let uid = 0;
    const today = new Date();
    const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    document.querySelectorAll('form').forEach(form => {
        form.querySelectorAll('.form-group').forEach(g => {
            const label = g.querySelector('label');
            const field = g.querySelector('input, select, textarea');
            if (!label || !field) return;
            if (!field.id) field.id = 'f' + (++uid);
            label.setAttribute('for', field.id);
            if (!field.name) field.name = slug(label.textContent) || field.id;
            if (field.type === 'tel') field.autocomplete = 'tel';
            if (/vardas/i.test(label.textContent)) field.autocomplete = 'name';
            if (field.type === 'date') field.min = iso;
        });
        const submit = form.querySelector('[type="submit"]');
        if (submit && !form.querySelector('.form-consent')) {
            const c = document.createElement('label');
            c.className = 'form-consent';
            c.innerHTML = '<input type="checkbox" name="sutikimas" required> <span>Sutinku, kad mano pateikti duomenys būtų naudojami tik susisiekti dėl vizito. <a href="privatumas.html" style="color:var(--accent-gold)">Privatumo politika</a></span>';
            submit.parentNode.insertBefore(c, submit);
            const st = document.createElement('div');
            st.className = 'form-status';
            st.setAttribute('role', 'status');
            st.setAttribute('aria-live', 'polite');
            submit.parentNode.insertBefore(st, submit.nextSibling);
            // honeypot against spam bots
            const hp = document.createElement('input');
            hp.type = 'checkbox'; hp.name = 'botcheck'; hp.tabIndex = -1; hp.style.display = 'none';
            form.appendChild(hp);
        }
        // contact page form had an inline alert — route it through the real handler
        if (form.getAttribute('onsubmit') && form.getAttribute('onsubmit').indexOf('alert') !== -1) {
            form.removeAttribute('onsubmit');
            form.addEventListener('submit', (e) => window.handleBooking(e));
        }
    });

    /* ---------- Submit handler (replaces the old alert-only one) ---------- */
    window.handleBooking = async function (e) {
        e.preventDefault();
        const form = e.target;
        if (form.botcheck && form.botcheck.checked) return;
        const status = form.querySelector('.form-status');
        const btn = form.querySelector('[type="submit"]');
        const isBooking = !!form.closest('#bookingModal');
        const isCallback = form.dataset.kind === 'callback';
        const subject = isCallback ? 'PERSKAMBINTI – nemokama konsultacija – kunokodas' : (isBooking ? 'Nauja registracija vizitui – kunokodas' : 'Nauja žinutė iš svetainės – kunokodas');

        const data = {};
        new FormData(form).forEach((v, k) => { if (k !== 'botcheck') data[k] = v; });

        const show = (cls, msg) => { if (status) { status.className = 'form-status ' + cls; status.textContent = msg; } };

        if (!KK_CONFIG.web3formsKey) {
            // Fallback: open user's email app with a prefilled message
            const body = Object.entries(data).filter(([k]) => k !== 'sutikimas')
                .map(([k, v]) => k.replace(/_/g, ' ') + ': ' + v).join('\n');
            window.location.href = 'mailto:' + KK_CONFIG.email +
                '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
            show('ok', 'Atidaroma el. pašto programa – išsiųskite paruoštą laišką arba skambinkite ' + KK_CONFIG.phonePretty + '.');
            return;
        }

        const old = btn ? btn.innerHTML : '';
        if (btn) { btn.disabled = true; btn.innerHTML = 'Siunčiama…'; }
        try {
            const res = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(Object.assign({ access_key: KK_CONFIG.web3formsKey, subject: subject, from_name: 'Svetainė „Kūno kodas“' }, data))
            });
            const json = await res.json();
            if (!json.success) throw new Error(json.message || 'error');
            form.reset();
            show('ok', isCallback ? 'Ačiū! Paskambinsime per vieną darbo dieną.' : (isBooking
                ? 'Ačiū! Registracija gauta – susisieksime per vieną darbo dieną ir patvirtinsime laiką.'
                : 'Ačiū! Žinutė gauta – atsakysime per vieną darbo dieną.'));
            if (window.kkTrack) window.kkTrack(isCallback ? 'callback_lead' : 'form_success');
        } catch (err) {
            show('err', 'Nepavyko išsiųsti. Paskambinkite mums: ' + KK_CONFIG.phonePretty);
        } finally {
            if (btn) { btn.disabled = false; btn.innerHTML = old; }
        }
    };
})();

/* =========================================================
   Design layer behaviour: reveal, header, spotlight, progress
   ========================================================= */
(function () {
    'use strict';
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.classList.add('js');

    /* Header condenses on scroll + progress bar */
    const header = document.querySelector('header');
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    let ticking = false;
    const onScroll = () => {
        const y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
        ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    onScroll();

    /* Cursor spotlight on cards */
    const spotSel = '.card, .spec-tile, .step, .price-card, .condition, .why-tile, .specialist, .visit-info, .plan';
    document.addEventListener('pointermove', (e) => {
        const el = e.target.closest && e.target.closest(spotSel);
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    /* Footer giant wordmark */
    const footer = document.querySelector('footer');
    if (footer && !footer.querySelector('.footer-wordmark')) {
        const w = document.createElement('div');
        w.className = 'footer-wordmark';
        w.setAttribute('aria-hidden', 'true');
        w.textContent = 'Kūno kodas';
        footer.appendChild(w);
    }

    /* Marquee: duplicate content for a seamless loop */
    document.querySelectorAll('.marquee-track').forEach(t => {
        t.innerHTML += t.innerHTML;
        t.lastElementChild && [...t.children].slice(t.children.length / 2).forEach(c => c.setAttribute('aria-hidden', 'true'));
    });

    /* Scroll reveal with stagger */
    const groups = [
        '.section-head', '.spec-grid > *', '.conditions > *', '.steps > *', '.bento > *',
        '.price-cards > *', '.faq > *', '.visit > *', '.specialist', '.cta-box',
        'main .card', 'main .svc-card', 'main .plan', '.footer-col', '.trust-item'
    ];
    const targets = new Set();
    groups.forEach(sel => document.querySelectorAll(sel).forEach(el => {
        if (el.closest('.modal-overlay') || el.closest('.home-hero')) return;
        targets.add(el);
    }));
    if (reduce || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(el => {
        const sibs = el.parentElement ? [...el.parentElement.children].filter(c => targets.has(c)) : [el];
        const i = Math.max(0, sibs.indexOf(el));
        el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's');
        el.classList.add('reveal');
        io.observe(el);
    });
})();

/* =========================================================
   Marketing layer: announcement, consent-gated analytics, events
   ========================================================= */
(function () {
    'use strict';
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
    };

    /* Announcement bar */
    const a = KK_CONFIG.announcement;
    if (a && document.documentElement.lang !== 'en' && store.get('kk-announce') !== a.id) {
        const bar = document.createElement('div');
        bar.className = 'announce';
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', 'Pranešimas');
        bar.innerHTML = '<span>' + a.text + '</span> <a href="' + a.link + '">' + a.linkText + '</a>' +
            '<button class="x" type="button" aria-label="Uždaryti pranešimą">×</button>';
        document.body.insertBefore(bar, document.querySelector('.header-top') || document.querySelector('header'));
        bar.querySelector('.x').addEventListener('click', () => { bar.remove(); store.set('kk-announce', a.id); });
        bar.querySelector('a').addEventListener('click', () => track('announcement_click'));
    }

    /* Analytics — loads only after consent (GDPR) */
    function loadGA() {
        if (!KK_CONFIG.ga4Id || window.gtag) return;
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + KK_CONFIG.ga4Id;
        document.head.appendChild(s);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', KK_CONFIG.ga4Id, { anonymize_ip: true });
    }
    function track(name, params) {
        if (window.gtag) window.gtag('event', name, params || {});
    }
    window.kkTrack = track;

    if (KK_CONFIG.ga4Id) {
        const c = store.get('kk-consent');
        if (c === 'yes') loadGA();
        else if (c !== 'no') {
            const box = document.createElement('div');
            box.className = 'consent';
            box.setAttribute('role', 'dialog');
            box.setAttribute('aria-label', 'Slapukų sutikimas');
            box.innerHTML = '<p>Naudojame analitinius slapukus, kad suprastume, kaip tobulinti svetainę. Daugiau – <a href="privatumas.html" style="color:var(--accent-gold)">privatumo politikoje</a>.</p>' +
                '<div class="row"><button type="button" class="btn-outline" data-c="no">Atsisakyti</button><button type="button" class="btn-gold" data-c="yes">Sutinku</button></div>';
            document.body.appendChild(box);
            box.addEventListener('click', (e) => {
                const b = e.target.closest('[data-c]');
                if (!b) return;
                store.set('kk-consent', b.dataset.c);
                if (b.dataset.c === 'yes') loadGA();
                box.remove();
            });
        }
    }

    /* Conversion events: calls, emails, booking opens, form submits */
    document.addEventListener('click', (e) => {
        const l = e.target.closest('a, button');
        if (!l) return;
        const href = l.getAttribute('href') || '';
        if (href.startsWith('tel:')) track('click_to_call');
        else if (href.startsWith('mailto:')) track('click_email');
        else if (l.hasAttribute('data-open-booking') || (l.getAttribute('onclick') || '').indexOf('openModal') !== -1)
            track('booking_open', { service: l.getAttribute('data-service') || '' });
    });
    document.addEventListener('submit', (e) => {
        const isBooking = !!e.target.closest('#bookingModal');
        const sel = e.target.querySelector('select');
        track(isBooking ? 'generate_lead' : 'contact_message', { service: sel ? sel.value : '' });
    }, true);
})();

/* =========================================================
   Lead capture: free phone consultation + exit intent
   ========================================================= */
(function () {
    'use strict';
    const ss = {
        get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
    };

    /* Extra fields in the booking form: preferred time + source */
    const bForm = document.querySelector('#bookingModal form');
    if (bForm && !bForm.querySelector('[name="pageidaujamas_laikas"]')) {
        const consent = bForm.querySelector('.form-consent');
        const wrap = document.createElement('div');
        wrap.innerHTML =
            '<div class="form-group"><label for="bk-time">Patogiausias laikas</label>' +
            '<select id="bk-time" name="pageidaujamas_laikas" class="form-control"><option>Bet kada</option><option>Rytas (8–12)</option><option>Diena (12–15)</option><option>Vakaras (15–18)</option></select></div>' +
            '<div class="form-group"><label for="bk-src">Kaip mus radote?</label>' +
            '<select id="bk-src" name="saltinis" class="form-control"><option value="">Pasirinkite</option><option>Google paieška</option><option>Google žemėlapiai</option><option>Facebook / Instagram</option><option>Rekomendavo draugas</option><option>Dovanų kuponas</option><option>Kita</option></select></div>';
        [...wrap.children].forEach(c => bForm.insertBefore(c, consent));
    }

    /* Callback modal */
    const cb = document.createElement('div');
    cb.className = 'modal-overlay cb-modal';
    cb.id = 'callbackModal';
    cb.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cbTitle">' +
        '<button class="modal-close" type="button" aria-label="Uždaryti">×</button>' +
        '<span class="cb-badge"><i class="fa-solid fa-phone"></i> Nemokamai · 15 min.</span>' +
        '<h2 id="cbTitle">Paskambinsime jums</h2>' +
        '<p class="sub">Trumpai papasakokite, kas skauda – patarsime, ar kineziterapija jums tinka ir nuo ko pradėti. Jokių įsipareigojimų.</p>' +
        '<form><div class="form-group"><label for="cb-name">Vardas</label><input id="cb-name" name="vardas" class="form-control" required autocomplete="name" placeholder="Jūsų vardas"></div>' +
        '<div class="form-group"><label for="cb-tel">Telefonas</label><input id="cb-tel" name="telefonas" type="tel" class="form-control" required autocomplete="tel" placeholder="+370 600 00000"></div>' +
        '<div class="form-group"><label for="cb-msg">Kas jus vargina? <span style="opacity:.6">(nebūtina)</span></label><input id="cb-msg" name="nusiskundimas" class="form-control" placeholder="Pvz., skauda apatinę nugaros dalį"></div>' +
        '<label class="form-consent"><input type="checkbox" name="sutikimas" required> <span>Sutinku, kad duomenys būtų naudojami tik susisiekti. <a href="privatumas.html" style="color:var(--accent-gold)">Privatumo politika</a></span></label>' +
        '<button type="submit" class="btn-gold" style="width:100%;justify-content:center;margin-top:8px;"><i class="fa-solid fa-phone"></i> Užsakyti nemokamą skambutį</button>' +
        '<div class="form-status" role="status" aria-live="polite"></div>' +
        '<input type="checkbox" name="botcheck" tabindex="-1" style="display:none"></form></div>';
    document.body.appendChild(cb);
    const cbTitle = cb.querySelector('#cbTitle');
    const cbSub = cb.querySelector('.sub');
    const defTitle = cbTitle.textContent, defSub = cbSub.textContent;

    function openCb(exit) {
        cbTitle.textContent = exit ? 'Prieš išeinant – nemokama konsultacija' : defTitle;
        cbSub.textContent = exit ? 'Palikite numerį – per vieną darbo dieną nemokamai paskambinsime, patarsime, nuo ko pradėti, ir atsakysime į jūsų klausimus.' : defSub;
        cb.classList.add('active');
        document.body.classList.add('modal-open');
        setTimeout(() => cb.querySelector('input').focus(), 50);
        ss.set('kk-cb-shown', '1');
        if (window.kkTrack) window.kkTrack(exit ? 'exit_intent_shown' : 'callback_open');
    }
    function closeCb() { cb.classList.remove('active'); document.body.classList.remove('modal-open'); }
    cb.querySelector('.modal-close').addEventListener('click', closeCb);
    cb.addEventListener('click', (e) => { if (e.target === cb) closeCb(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cb.classList.contains('active')) closeCb(); });
    cb.querySelector('form').addEventListener('submit', (e) => {
        e.target.dataset.kind = 'callback';
        window.handleBooking(e);
    });
    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-open-callback]');
        if (b) { e.preventDefault(); openCb(false); }
    });

    /* Exit intent: once per session, not on the first 8 s, never over another dialog */
    const otherOpen = () => document.querySelector('.modal-overlay.active');
    let armed = false;
    setTimeout(() => { armed = true; }, 8000);
    const canShow = () => armed && !ss.get('kk-cb-shown') && !otherOpen();
    document.addEventListener('mouseout', (e) => {
        if (!e.relatedTarget && e.clientY <= 0 && canShow()) openCb(true);
    });
    /* Phones: after 45 s and reading half the page */
    if (window.matchMedia('(max-width: 760px)').matches) {
        setTimeout(() => {
            const depth = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight;
            if (depth > 0.5 && canShow()) openCb(true);
        }, 45000);
    }
})();
