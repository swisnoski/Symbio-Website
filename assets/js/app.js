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
    user:     { id: 'gracie', role: 'user',     title: 'User · lost mobility in her left arm after a stroke' },
    maker:    { id: 'trevor', role: 'maker',    title: 'Student maker · 2nd-year MechE at Olin College' },
    designer: { id: 'river',  role: 'designer', title: 'Disability hacker · posts designs to Symbio' },
    reviewer: { id: 'leo',    role: 'reviewer', title: 'Makerspace lead · reviews products for quality control' }
  };
  const PASSWORD = 'demo';

  const SEED = () => ({
    ring: { stage: 2, feedback: null, note: '' },          // 2 v1 mailed, 3 feedback in, 4 in review, 5 approved
    card: { status: 'review', note: '' },                  // review | changes | approved
    claimed: [],
    designs: [],
    convs: {
      ring: { title: 'Gracie’s hair-tie ring', members: ['gracie', 'river', 'trevor'], msgs: [
        { sys: 'Symbio connected Gracie, River and Trevor' },
        { from: 'gracie', text: 'Hi Trevor! I can’t hold a hair tie open while I pull my hair through with one hand.' },
        { from: 'trevor', text: 'River’s ring looks like a great start. Could we meet over Zoom so I can fit it to you?' },
        { from: 'river', text: 'Happy to help. Share what you change and I’ll add it to the design page.' },
        { from: 'trevor', text: 'Version 1 is in the mail!', attach: ['assets/img/ring-v1-red.png', 'ring_v1.stl'] }
      ] },
      review: { title: 'Quality reviews', members: ['trevor', 'leo'], msgs: [
        { sys: 'Symbio connected Trevor with Leo for quality review' },
        { from: 'trevor', text: 'Margaret’s card holder, version 2, is ready for review.', attach: ['assets/img/designs/card-holder.jpg', 'card_holder_v2.svg'] },
        { from: 'leo', text: 'Thanks! I’ll take a look.' }
      ] }
    }
  });

  const KEY_USER = 'symbio-user', KEY_STATE = 'symbio-state';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY_STATE)) || SEED(); } catch (e) { return SEED(); } };
  let state = load();

  const app = window.Symbio = {
    PERSON, ACCOUNTS,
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
