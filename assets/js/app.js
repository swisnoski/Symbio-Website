/* Symbio demo accounts and shared project state.
   Everything is stored in this browser (localStorage), so all four accounts
   see the same project: an action in one account shows up in the others. */
(function () {
  const PERSON = {
    gracie: { name: 'Gracie', img: 'assets/img/gracie.png', label: 'User', tag: 'tag-user' },
    river:  { name: 'River',  img: 'assets/img/river.png',  label: 'Designer', tag: 'tag-hacker' },
    trevor: { name: 'Trevor', img: 'assets/img/trevor.png', label: 'Maker', tag: 'tag-maker' },
    leo:    { name: 'Leo',    img: 'assets/img/p-leo.jpg',  label: 'Reviewer', tag: 'tag-review' }
  };
  const ACCOUNTS = {
    user:     { id: 'gracie', role: 'user',     title: '' },
    maker:    { id: 'trevor', role: 'maker',    title: '' },
    designer: { id: 'river',  role: 'designer', title: '' },
    reviewer: { id: 'leo',    role: 'reviewer', title: '' }
  };
  const PASSWORD = 'demo';

  /* 3D variants of the demo builds: [model id, params, colour] */
  const BUILDS = {
    ringV1: ['hair-tie-ring', { size: 18, lip: 5 }, '#e5484d'],
    ringV2: ['hair-tie-ring', { size: 18, lip: 9 }, '#f5c400'],
    jarV2: ['jar-opener', { jar: 85, arm: 180 }, '#9aa3ad']
  };
  /* Open requests from people who need a tool; base = design id they start from */
  const REQS = [
    { img: 'assets/img/p-robert.jpg', name: 'Robert', title: 'Turning the key in my front-door lock', body: 'Pinching and twisting a small key is painful.', skills: ['3D printing'], base: 'key-turner' },
    { img: 'assets/img/p-claire.jpg', name: 'Claire', title: 'Eating out without my own utensils', body: 'I want something compact that grips any restaurant fork or spoon.', skills: ['3D printing', 'Sewing'], base: 'utensil-cuff' },
    { img: 'assets/img/p-dev.jpg', name: 'Dev', title: 'Using my phone without mis-tapping', body: 'I hit the wrong buttons when texting and calling.', skills: ['3D printing'], base: 'phone-stand' },
    { img: 'assets/img/p-joan.jpg', name: 'Joan', title: 'Pulling on compression socks', body: 'Limited reach and a weak grip make this hard every morning.', skills: ['Sewing'], base: null },
    { img: 'assets/img/p-luis.jpg', name: 'Luis', title: 'Opening child-proof pill bottles', body: 'Every cap is a fight with one working hand.', skills: ['3D printing'], base: 'pill-opener' }
  ];

  const SEED = () => ({
    ring: { stage: 2, feedback: null, note: '' },          // 2 v1 mailed, 3 feedback in, 4 in review, 5 approved
    card: { status: 'review', note: '' },                  // review | changes | approved
    claimed: [],                                           // {i, by, stage: claimed|prototyping|mailed}
    designs: [],
    skills: { trevor: ['3D printing'], leo: ['3D printing', 'Laser cutting', 'Sewing'] },
    reviews: [{ item: 'Ruth’s zipper pull', maker: 'Trevor', decision: 'Approved', note: '', date: 'Nov 18' }],
    merged: false,
    activity: [
      { for: ['gracie', 'river', 'trevor'], text: 'Trevor mailed version 1 of Gracie’s hair-tie ring' },
      { for: ['trevor', 'leo'], text: 'Trevor sent Margaret’s jar opener v2 for review' },
      { for: ['river', 'trevor', 'gracie'], text: 'Trevor started adapting River’s hair-tie ring for Gracie' },
      { for: ['leo', 'trevor'], text: 'Leo approved Ruth’s zipper pull' }
    ],
    convs: {
      ring: { title: 'Gracie’s hair-tie ring', members: ['gracie', 'river', 'trevor'], msgs: [
        { sys: 'Symbio connected Gracie, River and Trevor' },
        { from: 'gracie', text: 'Hi Trevor! I can’t hold a hair tie open while I pull my hair through with one hand.' },
        { from: 'trevor', text: 'River’s ring looks like a great start. Could we meet over Zoom so I can fit it to you?' },
        { from: 'river', text: 'Happy to help. Share what you change and I’ll add it to the design page.' },
        { from: 'trevor', text: 'Version 1 is in the mail!', attach: ['assets/img/ring-v1-red.png', 'ring_v1.stl', 'ringV1'] }
      ] },
      review: { title: 'Quality reviews', members: ['trevor', 'leo'], msgs: [
        { sys: 'Symbio connected Trevor with Leo for quality review' },
        { from: 'trevor', text: 'Margaret’s jar opener, version 2, is ready for review.', attach: ['assets/img/designs/jar-opener.jpg', 'jar_opener_v2.stl', 'jarV2'] },
        { from: 'leo', text: 'Thanks! I’ll take a look.' }
      ] }
    }
  });

  const KEY_USER = 'symbio-user', KEY_STATE = 'symbio-state-v3';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY_STATE)) || SEED(); } catch (e) { return SEED(); } };
  let state = load();

  const app = window.Symbio = {
    PERSON, ACCOUNTS, REQS, BUILDS,
    /* data attributes for a 3D build: Symbio.model3d('ringV2') or Symbio.model3d('jar-opener') */
    model3d(key, name) {
      const b = BUILDS[key] || [key, null, null];
      return `data-model-open="${b[0]}"${b[1] ? ` data-params='${JSON.stringify(b[1])}'` : ''}${b[2] ? ` data-color="${b[2]}"` : ''}${name ? ` data-name="${name}"` : ''}`;
    },
    thumb3d(key) {
      const b = BUILDS[key] || [key, null, null];
      return `data-model-thumb="${b[0]}"${b[1] ? ` data-params='${JSON.stringify(b[1])}'` : ''}${b[2] ? ` data-color="${b[2]}"` : ''}`;
    },
    log(forIds, text) { state.activity.unshift({ for: forIds, text, t: Date.now() }); app.save(); },
    esc: t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    state: () => state,
    save() { try { localStorage.setItem(KEY_STATE, JSON.stringify(state)); } catch (e) {} },
    reset() { localStorage.removeItem(KEY_STATE); state = SEED(); },
    user() {
      try { const k = localStorage.getItem(KEY_USER); return ACCOUNTS[k] ? Object.assign({ key: k }, ACCOUNTS[k], PERSON[ACCOUNTS[k].id]) : null; }
      catch (e) { return null; }
    },
    signIn(name, pass) {
      const k = String(name).trim().toLowerCase();
      if (!ACCOUNTS[k] || pass !== PASSWORD) return false;
      localStorage.setItem(KEY_USER, k);
      return true;
    },
    signOut() { localStorage.removeItem(KEY_USER); },
    signInUrl(next) { return 'signin.html?next=' + encodeURIComponent(next || location.pathname.split('/').pop() || 'index.html'); },
    post(conv, from, text, attach) { state.convs[conv].msgs.push(attach ? { from, text, attach } : { from, text }); app.save(); },
    note(conv, text) { state.convs[conv].msgs.push({ sys: text }); app.save(); },
    convsFor(id) { return Object.entries(state.convs).filter(([, c]) => c.members.includes(id)); }
  };
  // keep old name used by page scripts
  window.symbioAuth = { user: app.user, requireUrl: app.signInUrl };

  /* Header and sign-in gates */
  const u = app.user();
  document.querySelectorAll('[data-account-link]').forEach(a => {
    if (u) {
      a.href = 'account.html';
      a.innerHTML = `<img src="${u.img}" alt=""> My dashboard`;
      if (/account\.html$/.test(location.pathname)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    } else a.href = app.signInUrl();
  });
  document.querySelectorAll('[data-signed-in]').forEach(el => { el.hidden = !u; });
  document.querySelectorAll('[data-signed-out]').forEach(el => { el.hidden = !!u; });
  document.querySelectorAll('[data-signin-link]').forEach(a => { a.href = app.signInUrl(); });
})();
