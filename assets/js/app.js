/* Symbio demo accounts and shared project state.
   Everything is stored in this browser (localStorage), so all four accounts
   see the same project: an action in one account shows up in the others. */
(function () {
  const PERSON = {
    becky:   { name: 'Becky',   img: 'assets/img/becky.png',        label: 'User & designer', tag: 'tag-user' },
    camille: { name: 'Camille', img: 'assets/img/team-camille.jpg', label: 'Maker',    tag: 'tag-maker' },
    gracie:  { name: 'Gracie',  img: 'assets/img/gracie.png',       label: 'User',     tag: 'tag-user' },
    river:   { name: 'River',   img: 'assets/img/river.png',        label: 'Designer', tag: 'tag-hacker' },
    leo:     { name: 'Leo',     img: 'assets/img/p-leo.jpg',        label: 'Reviewer', tag: 'tag-review' }
  };
  /* Becky signs in both as a user (her clamp request) and as a designer (the clamp design she shared) */
  const ACCOUNTS = {
    user:     { id: 'becky',   role: 'user',     label: 'User',     tag: 'tag-user' },
    maker:    { id: 'camille', role: 'maker',    label: 'Maker',    tag: 'tag-maker' },
    designer: { id: 'becky',   role: 'designer', label: 'Designer', tag: 'tag-hacker' },
    reviewer: { id: 'leo',     role: 'reviewer', label: 'Reviewer', tag: 'tag-review' }
  };
  const PASSWORD = 'demo';

  /* 3D variants of the demo builds: [model id, params, colour] */
  const BUILDS = {
    clampV1: ['long-reach-clamp', { length: 24, open: 30 }, '#2f55d4'],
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
    // Becky's long-reach clamp: shared (photos sent) → testing (in person) → feedback → review → done
    clamp: { stage: 'shared', feedback: null, note: '' },
    // Gracie's hair-tie ring: 3 feedback in, 4 in review, 5 approved
    ring: { stage: 3, feedback: { helped: 'A little', fit: 'Just right', comfort: 'Comfortable', change: 'The hair tie slips off the lip. Could it be wider?' }, note: '' },
    card: { status: 'review', note: '' },                  // review | changes | approved
    claimed: [],                                           // {i, by, stage: claimed|prototyping|mailed}
    designs: [],
    skills: { camille: ['3D printing', 'Woodworking'], leo: ['3D printing', 'Laser cutting', 'Sewing'] },
    reviews: [{ item: 'Ruth’s zipper pull', maker: 'Camille', decision: 'Approved', note: '', date: 'Nov 18' }],
    merged: false,
    activity: [
      { for: ['becky', 'camille'], text: 'Becky replied to the clamp photos' },
      { for: ['becky', 'camille'], text: 'Camille shared photos of the long-reach clamp' },
      { for: ['becky', 'camille'], text: 'Camille built the long-reach clamp' },
      { for: ['camille', 'gracie', 'river'], text: 'Gracie sent feedback on version 1 of her hair-tie ring' },
      { for: ['becky', 'camille'], text: 'Camille and Becky met over Zoom' },
      { for: ['camille', 'leo'], text: 'Camille sent Margaret’s jar opener v2 for review' },
      { for: ['leo', 'camille'], text: 'Leo approved Ruth’s zipper pull' }
    ],
    convs: {
      clamp: { title: 'Becky’s long-reach clamp', members: ['becky', 'camille'], msgs: [
        { sys: 'Symbio connected Becky and Camille' },
        { from: 'becky', text: 'I saw this clamp at a conference and need something like it for a personal-care routine. On this one the handles bend, so the clamp never fully closes.', attach: ['assets/img/clamp-reference.jpg', 'Reference photo'] },
        { from: 'camille', text: 'Thanks, Becky! Could we meet over Zoom so I can ask a few questions?' },
        { sys: 'Zoom call · Requirements: 24-inch handles for reach, stiff enough that the clamp closes fully' },
        { from: 'camille', text: 'Here’s my plan. I’m using an Irwin spring clamp instead of the Bessey, because its plastic handles are easier to extend. For the handles I’m using PVC pipe: it’s light and cheap, and it flexes without bending out of shape. 3D-printed handles could snap along their layers.' },
        { from: 'camille', text: 'It’s built! 24-inch PVC handles, fastened with a nut and bolt, with electrical tape for grip. I tested the clamping force and it closes fully. Let me know what you think.', attach: ['assets/img/clamp-v1.jpg', 'long_reach_clamp_v1.stl', 'clampV1'] },
        { from: 'camille', text: 'A closer look at the clamp end.', attach: ['assets/img/clamp-closeup.jpg', 'Clamp close-up'] },
        { from: 'becky', text: 'Omg this is amazing! Thank you!!' }
      ] },
      ring: { title: 'Gracie’s hair-tie ring', members: ['gracie', 'river', 'camille'], msgs: [
        { sys: 'Symbio connected Gracie, River and Camille' },
        { from: 'gracie', text: 'Hi Camille! I can’t hold a hair tie open while I pull my hair through with one hand.' },
        { from: 'camille', text: 'River’s ring looks like a great start. Could we meet over Zoom so I can fit it to you?' },
        { from: 'river', text: 'Happy to help. Share what you change and I’ll add it to the design page.' },
        { from: 'camille', text: 'Version 1 is in the mail!', attach: ['assets/img/ring-v1-red.png', 'ring_v1.stl', 'ringV1'] },
        { from: 'gracie', text: 'It helps a little. The fit is right, but the hair tie slips off the lip. Could it be wider?' }
      ] },
      review: { title: 'Quality reviews', members: ['camille', 'leo'], msgs: [
        { sys: 'Symbio connected Camille with Leo for quality review' },
        { from: 'camille', text: 'Margaret’s jar opener, version 2, is ready for review.', attach: ['assets/img/designs/jar-opener.jpg', 'jar_opener_v2.stl', 'jarV2'] },
        { from: 'leo', text: 'Thanks! I’ll take a look.' }
      ] }
    }
  });

  const KEY_USER = 'symbio-user', KEY_STATE = 'symbio-state-v4';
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
      try { const k = localStorage.getItem(KEY_USER); return ACCOUNTS[k] ? Object.assign({ key: k }, PERSON[ACCOUNTS[k].id], ACCOUNTS[k]) : null; }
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
