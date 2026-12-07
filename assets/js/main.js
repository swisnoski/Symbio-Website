/* Symbio — shared behaviour: accessibility tools, nav, dictation, catalog rendering */
(function () {
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  /* ---------- Accessibility toolbar ---------- */
  const scales = [1, 1.15, 1.3];
  let scaleIdx = Number(store.get('symbio-scale')) || 0;
  const applyScale = () => {
    root.style.setProperty('--text-scale', scales[scaleIdx]);
    document.querySelectorAll('[data-a11y="text"]').forEach(b => {
      b.setAttribute('aria-pressed', scaleIdx > 0 ? 'true' : 'false');
      b.querySelector('.lbl').textContent = scaleIdx === 0 ? 'Larger text' : scaleIdx === 1 ? 'Text: large' : 'Text: largest';
    });
  };
  const applyHc = on => {
    root.classList.toggle('hc', on);
    document.querySelectorAll('[data-a11y="contrast"]').forEach(b => b.setAttribute('aria-pressed', on ? 'true' : 'false'));
  };
  applyScale();
  applyHc(store.get('symbio-hc') === '1');

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a11y]');
    if (!t) return;
    const kind = t.dataset.a11y;
    if (kind === 'text') { scaleIdx = (scaleIdx + 1) % scales.length; store.set('symbio-scale', scaleIdx); applyScale(); }
    if (kind === 'contrast') { const on = !root.classList.contains('hc'); store.set('symbio-hc', on ? '1' : '0'); applyHc(on); }
    if (kind === 'read') readAloud(t);
  });

  function readAloud(btn) {
    if (!('speechSynthesis' in window)) { toast('Read aloud is not supported in this browser.'); return; }
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); btn.setAttribute('aria-pressed', 'false'); return; }
    const main = document.querySelector('main');
    const text = Array.from(main.querySelectorAll('h1, h2, h3, p, li, dt, dd'))
      .filter(el => el.offsetParent !== null).map(el => el.innerText.trim()).filter(Boolean).join('. ');
    const u = new SpeechSynthesisUtterance(text.slice(0, 4000));
    u.rate = 0.95;
    u.onend = () => btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-pressed', 'true');
    speechSynthesis.speak(u);
  }

  /* ---------- Mobile nav ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); navToggle.focus(); }
    });
  }

  /* ---------- Toast ---------- */
  let toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = ICONS.check + '<span></span>';
    toastEl.querySelector('span').textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }
  window.symbioToast = toast;

  /* ---------- Voice dictation (Web Speech API) ---------- */
  window.symbioDictate = function (button, target, opts = {}) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      button.addEventListener('click', () => toast('Voice input works in Chrome, Edge and Safari. You can also use your device’s built-in dictation.'));
      return;
    }
    let rec = null;
    button.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      rec = new SR();
      rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = !!opts.continuous;
      const base = opts.replace ? '' : (target.value ? target.value.replace(/\s*$/, ' ') : '');
      button.classList.add('listening'); button.setAttribute('aria-pressed', 'true');
      if (opts.status) opts.status.textContent = 'Listening… speak now';
      rec.onresult = ev => {
        let txt = '';
        for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        target.value = base + txt;
        target.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onend = () => {
        button.classList.remove('listening'); button.setAttribute('aria-pressed', 'false');
        if (opts.status) opts.status.textContent = target.value ? 'Got it. You can edit the text or speak again.' : '';
        rec = null;
      };
      rec.onerror = () => { if (opts.status) opts.status.textContent = 'Could not hear you. Check microphone permission and try again.'; };
      rec.start();
    });
  };

  /* ---------- Design cards ---------- */
  window.renderDesignCard = function (d) {
    const p = PEOPLE[d.by];
    const media = d.img
      ? `<img class="product" src="${d.img}" alt="">`
      : `<img class="cover" src="${d.photo}" alt="" loading="lazy">`;
    return `<article class="design-card" data-cat="${d.cat}">
      <div class="dc-media${d.photo ? ' is-photo' : ''}" style="background:var(${d.tint})">
        ${media}
      </div>
      <div class="dc-body">
        <span class="dc-cat">${d.cat}</span>
        <h3><a href="design.html?id=${d.id}">${d.title}</a></h3>
        <p>${d.desc}</p>
        <div class="dc-meta">
          <span class="by"><img src="${p.img}" alt="" style="object-position:top"> <span>Designed by <b>${p.name}</b></span></span>
        </div>
      </div>
    </article>`;
  };

  document.querySelectorAll('[data-featured-designs]').forEach(el => {
    el.innerHTML = DESIGNS.filter(d => d.featured).slice(0, 3).map(renderDesignCard).join('');
  });

  /* ---------- Reveal on scroll ---------- */
  const rev = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(r => io.observe(r));
  } else rev.forEach(r => r.classList.add('in'));
})();

/* ---------- Demo sign-in (stored in this browser only) ---------- */
(function () {
  const KEY = 'symbio-user';
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('symbio-' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('symbio-' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const auth = window.symbioAuth = {
    store,
    user() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    signIn(name, pass) {
      if (name.trim().toLowerCase() !== 'demo' || pass !== 'demo') return false;
      localStorage.setItem(KEY, JSON.stringify({ name: 'Trevor', role: 'Student maker, Olin College', img: 'assets/img/trevor.png' }));
      return true;
    },
    signOut() { localStorage.removeItem(KEY); },
    requireUrl(next) { return 'signin.html?next=' + encodeURIComponent(next || location.pathname.split('/').pop() || 'index.html'); }
  };
  const u = auth.user();
  document.querySelectorAll('[data-account-link]').forEach(a => {
    if (u) { a.href = 'account.html'; a.innerHTML = `<img src="${u.img}" alt=""> My account`; if (/account\.html$/.test(location.pathname)) a.setAttribute('aria-current', 'page'); }
    else a.href = auth.requireUrl();
  });
  document.querySelectorAll('[data-signed-in]').forEach(el => { el.hidden = !u; });
  document.querySelectorAll('[data-signed-out]').forEach(el => { el.hidden = !!u; });
  document.querySelectorAll('[data-signin-link]').forEach(a => { a.href = auth.requireUrl(); });
})();
