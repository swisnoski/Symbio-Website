/* Role dashboards for Symbio (user, maker, designer, reviewer). Uses window.Symbio (app.js).
   Two example projects run through every dashboard:
   - Becky's long-reach clamp, built by Camille (Becky is both the user and the designer)
   - Gracie's hair-tie ring, adapted by Camille from River's design */
(function () {
  const S = window.Symbio, me = S && S.user(); if (!me) return;
  const P = S.PERSON, esc = S.esc, $ = id => document.getElementById(id);
  const CL = 'clampV1', V1 = 'ringV1', V2 = 'ringV2', JAR = 'jarV2';

  $('meImg').src = me.img; $('meName').textContent = me.name;
  $('meTag').textContent = me.label; $('meTag').className = 'tag ' + me.tag;
  document.title = me.name + '’s dashboard | Symbio';
  $('signOut').addEventListener('click', () => { S.signOut(); location.href = 'index.html'; });
  if (new URLSearchParams(location.search).has('reset')) { S.reset(); history.replaceState(null, '', 'account.html'); symbioToast('Demo data reset'); }

  /* ---------- helpers ---------- */
  const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };
  const card = (title, body, extra = '', cls = '') => `<section class="card dash-card ${cls}"><h2 class="dash-h" tabindex="-1">${title}</h2>${body}${extra}</section>`;
  const stats = list => '<div class="stats">' + list.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('') + '</div>';
  const tag = (t, c) => `<span class="tag ${c}">${t}</span>`;
  const file = (key, label) => `<button type="button" class="file-chip" ${S.model3d(key, label.replace('.stl', ''))} data-title="${esc(label)}">${ICONS.box}<span>${esc(label)}</span><span class="sr-only">, view in 3D</span></button>`;
  const photo = (src, label) => `<a class="file-chip" href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="" style="width:22px;height:22px;border-radius:4px;object-fit:cover"><span>${esc(label)}</span></a>`;
  const thumb = key => `<img class="thumb3d" ${S.thumb3d(key)} alt="">`;
  const track = (steps, at) => '<ol class="track">' + steps.map((s, i) => `<li class="${i < at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}><span class="t-dot">${i < at ? ICONS.check : i + 1}</span>${s}</li>`).join('') + '</ol>';
  const designBy = id => DESIGNS.find(d => d.id === id);

  /* feedback questions */
  const RING_Q = [['helped', 'Did it help?', ['Yes', 'A little', 'No']], ['fit', 'How was the fit?', ['Too small', 'Just right', 'Too big']], ['comfort', 'Was it comfortable?', ['Comfortable', 'A bit uncomfortable', 'Painful']]];
  const CLAMP_Q = [['reach', 'Was the reach right?', ['Too short', 'Just right', 'Too long']], ['grip', 'How hard was it to squeeze?', ['Easy', 'Manageable', 'Too hard']], ['ease', 'Was it easy to use?', ['Easy', 'Okay', 'Hard']], ['comfort', 'Was it comfortable?', ['Comfortable', 'A bit uncomfortable', 'Painful']]];
  const LABELS = { helped: 'Helped', fit: 'Fit', comfort: 'Comfort', reach: 'Reach', grip: 'Squeeze', ease: 'Ease of use' };
  const fb = f => f ? Object.keys(LABELS).filter(k => k in f).map(k => `${LABELS[k]}: ${esc(f[k] || '—')}`).join(' · ') + (f.change ? ` · “${esc(f.change)}”` : '') : '';
  const fbForm = (title, qs, submit) => `<form class="fb" id="fbForm">
      <h3>${title}</h3>
      ${qs.map(([n, q, opts]) => `<fieldset class="field"><legend class="label">${q}</legend><div class="choice-row">${opts.map(o => `<label class="choice"><input type="radio" name="${n}" value="${o}"><span class="c-box"><b>${o}</b></span></label>`).join('')}</div></fieldset>`).join('')}
      <div class="field"><label for="fbChange">What should change? <span class="hint">Optional</span></label>
        <div class="textarea-wrap"><textarea class="textarea" id="fbChange" style="min-height:100px"></textarea><button class="dictate" type="button" id="fbMic" aria-pressed="false">Speak instead</button></div></div>
      <button class="btn btn-lg" type="submit">${submit}</button>
    </form>`;

  function side(st) {
    const convs = S.convsFor(me.id).map(([k, c]) => {
      const others = c.members.filter(m => m !== me.id);
      return `<li><img src="${P[others[0]].img}" alt="" style="object-position:top"><div><a href="messages.html?c=${k}"><strong>${esc(c.title)}</strong></a><span>With ${others.map(m => P[m].name).join(', ')}</span></div></li>`;
    }).join('');
    const acts = st.activity.filter(a => a.for.includes(me.id)).slice(0, 6)
      .map(a => `<li><span class="act-dot"></span><div><span class="act-text">${esc(a.text)}</span>${a.t ? `<span class="act-time">${ago(a.t)}</span>` : ''}</div></li>`).join('');
    return card('Messages', `<ul class="acct-list">${convs}</ul>`, '<a class="btn btn-ghost btn-sm" href="messages.html" style="margin-top:1rem">Open messages</a>') +
      card('Recent activity', acts ? `<ul class="activity">${acts}</ul>` : '<p class="dash-sub">No activity yet.</p>');
  }

  /* ---------- USER (Becky) ---------- */
  function userView(st) {
    const c = st.clamp, steps = ['Request sent', 'Zoom with Camille', 'Built, photos shared', 'In-person test', 'Safety review', 'Yours to keep'];
    const at = { shared: 3, testing: 3, feedback: 3, review: 4, done: 6 }[c.stage];
    const action = {
      shared: '<p class="dash-status">Camille is bringing the clamp to you to try in person.</p><p class="dash-sub">Photos can’t show reach, grip or comfort, so the next step is an in-person test.</p>',
      testing: fbForm('You’ve tried it in person. How did it work?', CLAMP_Q, 'Send feedback'),
      feedback: `<p class="dash-status">Camille is making adjustments.</p><p class="dash-sub">${c.note ? `Leo asked for changes: “${esc(c.note)}”` : fb(c.feedback)}</p>`,
      review: '<p class="dash-status">In safety review with Leo.</p><p class="dash-sub">Anything used on the body gets a safety check before it’s final.</p>',
      done: '<p class="dash-status">Approved. The clamp is yours to keep.</p>'
    }[c.stage];
    const files = '<div class="files">' + photo('assets/img/clamp-v1.jpg', 'Photo') + photo('assets/img/clamp-closeup.jpg', 'Close-up') + file(CL, 'Version 1') + '</div>';
    return card('My request: long-reach clamp', '<p class="dash-sub" style="margin-top:-.25rem">24-inch handles for reach, stiff enough that the clamp closes fully.</p>' + track(steps, at) + files + action,
      '<a class="btn btn-ghost" href="request.html" style="margin-top:1.25rem">Request another tool</a>');
  }

  /* ---------- MAKER (Camille) ---------- */
  function makerProjects(st) {
    const cl = st.clamp, r = st.ring, c = st.card, steps = ['Claimed', 'Prototype', 'User feedback', 'Review', 'Delivered'], out = [];

    const clNext = {
      shared: 'Becky liked the photos. Next, bring it to her to test in person: reach, grip and comfort.',
      testing: 'Becky is testing it in person.',
      feedback: cl.note ? `Leo asked for changes: “${esc(cl.note)}”` : `Becky’s feedback: ${fb(cl.feedback)}`,
      review: 'With Leo for a safety review.',
      done: 'Approved and delivered.'
    }[cl.stage];
    const clAct = cl.stage === 'shared' ? '<button class="btn btn-sm" type="button" data-act="deliverClamp">Mark delivered for testing</button>'
      : cl.stage === 'feedback' ? '<button class="btn btn-sm" type="button" data-act="sendClamp">Send for safety review</button>' : '';
    out.push({ key: CL, title: 'Becky’s long-reach clamp', who: 'becky', at: { shared: 2, testing: 2, feedback: 2, review: 3, done: 5 }[cl.stage],
      status: { shared: ['Your turn', 'tag-user'], testing: ['Waiting', 'tag-hacker'], feedback: ['Your turn', 'tag-user'], review: ['In review', 'tag-review'], done: ['Delivered', 'tag-maker'] }[cl.stage],
      next: clNext, act: clAct, files: photo('assets/img/clamp-v1.jpg', 'clamp_v1.jpg') + file(CL, 'long_reach_clamp_v1.stl'), conv: 'clamp', base: 'Becky’s reference photo' });

    let ringNext = { 2: 'Waiting for Gracie’s feedback on version 1.', 4: 'With Leo for quality review.', 5: 'Approved and delivered.' }[r.stage] || '';
    let ringAct = '';
    if (r.stage === 3) {
      ringNext = r.note ? `Leo asked for changes: “${esc(r.note)}”` : `Gracie’s feedback: ${fb(r.feedback)}`;
      ringAct = '<button class="btn btn-sm" type="button" data-act="sendRing">Send version 2 for review</button>';
    }
    out.push({ key: r.stage >= 4 ? V2 : V1, title: 'Gracie’s hair-tie ring', who: 'gracie', at: { 2: 2, 3: 1, 4: 3, 5: 5 }[r.stage],
      status: r.stage === 5 ? ['Delivered', 'tag-maker'] : r.stage === 4 ? ['In review', 'tag-review'] : r.stage === 3 ? ['Your turn', 'tag-user'] : ['Waiting', 'tag-hacker'],
      next: ringNext, act: ringAct, files: file(V1, 'ring_v1.stl') + (r.stage >= 4 ? file(V2, 'ring_v2.stl') : ''), conv: 'ring', base: 'One-handed hair-tie ring by River' });

    out.push({ key: JAR, title: 'Margaret’s jar opener', whoImg: 'assets/img/p-margaret.jpg', whoName: 'Margaret', at: { review: 3, changes: 1, approved: 5 }[c.status],
      status: { review: ['In review', 'tag-review'], changes: ['Your turn', 'tag-user'], approved: ['Delivered', 'tag-maker'] }[c.status],
      next: { review: 'With Leo for quality review.', changes: `Leo asked for changes${c.note ? `: “${esc(c.note)}”` : '.'}`, approved: 'Approved and delivered.' }[c.status],
      act: c.status === 'changes' ? '<button class="btn btn-sm" type="button" data-act="resubmitCard">Resubmit for review</button>' : '', files: file(JAR, 'jar_opener_v2.stl'), conv: 'review', base: 'Wide-grip jar opener by Dana K.' });

    st.claimed.filter(x => x.by === me.id).forEach(x => {
      const q = S.REQS[x.i], d = q.base && designBy(q.base);
      out.push({ key: q.base, img: q.img, title: `${q.name}’s request`, sub: q.title, whoImg: q.img, whoName: q.name,
        status: x.stage === 'mailed' ? ['Waiting', 'tag-hacker'] : ['Your turn', 'tag-user'], at: x.stage === 'mailed' ? 2 : 1,
        next: x.stage === 'mailed' ? `Prototype mailed. Waiting for ${q.name}’s feedback.` : 'Build the first prototype.',
        act: x.stage === 'mailed' ? '' : `<button class="btn btn-sm" type="button" data-act="mail" data-i="${x.i}">Mark prototype mailed</button>`,
        files: d ? file(q.base, q.base.replace(/-/g, '_') + '.stl') : '<span class="dash-sub">No base design. Starting from scratch.</span>', base: d ? `${d.title} by ${PEOPLE[d.by].name}` : 'New design' });
    });
    return out.map(p => `<article class="pcard">
      <div class="pc-top">${p.key ? thumb(p.key) : `<img class="thumb3d" src="${p.img}" alt="" style="object-fit:cover">`}
        <div class="pc-info"><h3>${p.title}</h3>${p.sub ? `<p class="dash-sub">${esc(p.sub)}</p>` : ''}
          <span class="pc-who"><img src="${p.who ? P[p.who].img : p.whoImg}" alt="">${p.who ? P[p.who].name : p.whoName} · starts from ${esc(p.base)}</span></div>
        ${tag(p.status[0], p.status[1])}</div>
      ${track(steps, p.at)}
      <div class="pc-next"><p>${p.next}</p>${p.act}</div>
      <div class="pc-foot"><div class="files">${p.files}</div>${p.conv ? `<a class="btn btn-sm btn-ghost" href="messages.html?c=${p.conv}">Message</a>` : ''}</div>
    </article>`).join('');
  }
  function makerView(st) {
    const cl = st.clamp.stage, r = st.ring, c = st.card, mine = st.claimed.filter(x => x.by === me.id);
    const yourTurn = (cl === 'shared' || cl === 'feedback') + (r.stage === 3) + (c.status === 'changes') + mine.filter(x => x.stage !== 'mailed').length;
    const inReview = (cl === 'review') + (r.stage === 4) + (c.status === 'review');
    const done = (cl === 'done') + (r.stage === 5) + (c.status === 'approved');
    const active = 3 - done + mine.length;
    const skills = st.skills[me.id] || [];
    const taken = new Set(st.claimed.map(x => x.i));
    const recs = S.REQS.map((q, i) => Object.assign({ i }, q)).filter(q => !taken.has(q.i) && q.skills.some(s => skills.includes(s))).slice(0, 3);
    return stats([[active, 'Active projects'], [yourTurn, 'Waiting on you'], [inReview, 'In review'], [done, 'Delivered']]) +
      card('My projects', makerProjects(st), '<a class="btn btn-ghost" href="makers.html" style="margin-top:1.25rem">Find more requests</a>') +
      `<div class="dash-two">` +
      card('Recommended for your skills', recs.length ? '<ul class="acct-list">' + recs.map(q => `<li class="proj"><img src="${q.img}" alt="" style="object-fit:cover"><div><strong>${esc(q.title)}</strong><span>${q.name} · ${q.skills.join(', ')}</span><button class="btn btn-sm" type="button" data-act="claim" data-i="${q.i}">Claim</button></div></li>`).join('') + '</ul>' : '<p class="dash-sub">No open requests match your skills right now.</p>') +
      card('My skills', '<fieldset class="skills"><legend class="sr-only">Skills</legend>' + ['3D printing', 'Laser cutting', 'Sewing', 'Woodworking'].map(s => `<label class="check"><input type="checkbox" data-skill="${s}" ${skills.includes(s) ? 'checked' : ''}><span>${s}</span></label>`).join('') + '</fieldset>') +
      `</div>`;
  }

  /* ---------- DESIGNER (Becky) ---------- */
  const CLAMP_STATUS = { shared: 'Version 1 built, photos shared', testing: 'In-person test with Becky', feedback: 'Being adjusted', review: 'In safety review', done: 'Delivered' };
  function designerView(st) {
    const cl = st.clamp, r = st.ring, mine = DESIGNS.filter(d => d.by === me.id), shared = st.designs.filter(d => d.by === me.id);
    const claimedOnMine = st.claimed.filter(x => { const q = S.REQS[x.i]; return q.base && (designBy(q.base) || {}).by === me.id; });
    const adapt = id => {
      const list = [];
      if (id === 'long-reach-clamp') list.push({ text: 'Camille for Becky', status: CLAMP_STATUS[cl.stage], files: file(CL, 'long_reach_clamp_v1.stl') });
      if (id === 'hair-tie-ring') list.push({ text: 'Camille for Gracie', status: { 2: 'Version 1 with Gracie', 3: 'Version 2 in progress', 4: 'Version 2 in review', 5: 'Delivered' }[r.stage], files: file(V1, 'ring_v1.stl') + (r.stage >= 4 ? file(V2, 'ring_v2.stl') : '') });
      claimedOnMine.forEach(x => { const q = S.REQS[x.i]; if (q.base === id) list.push({ text: `${P[x.by].name} for ${q.name}`, status: x.stage === 'mailed' ? 'Prototype mailed' : 'Claimed', files: '' }); });
      return list;
    };
    const rows = mine.map(d => {
      const a = adapt(d.id), edit = (st.designEdits || {})[d.id];
      return `<article class="drow">
        <img class="thumb3d" ${S.thumb3d(d.id)} alt="">
        <div class="drow-main">
          <div class="drow-head"><h3><a href="design.html?id=${d.id}">${esc(d.title)}</a></h3>${tag(a.length ? a.length + ' in progress' : 'No adaptations yet', a.length ? 'tag-maker' : 'tag-hacker')}</div>
          <p class="dash-sub">${esc(edit || d.desc)}</p>
          ${a.length ? '<ul class="adapt">' + a.map(x => `<li><b>${x.text}</b><span>${x.status}</span><div class="files">${x.files}</div></li>`).join('') + '</ul>' : ''}
          <div class="btn-row"><button class="btn btn-sm btn-ghost" type="button" ${S.model3d(d.id, d.id.replace(/-/g, '_'))} data-controls="full" data-title="${esc(d.title)}">View 3D model</button><button class="btn btn-sm btn-ghost" type="button" data-act="edit" data-id="${d.id}">Edit description</button></div>
          <form class="edit-form" data-edit="${d.id}" hidden><label class="sr-only" for="ed-${d.id}">Description</label><textarea class="textarea" id="ed-${d.id}" style="min-height:80px">${esc(edit || d.desc)}</textarea><div class="btn-row"><button class="btn btn-sm" type="submit">Save</button><button class="btn btn-sm btn-ghost" type="button" data-act="cancelEdit">Cancel</button></div></form>
        </div></article>`;
    }).join('') + shared.map(d => `<article class="drow"><div class="thumb3d thumb-empty">${ICONS.box}</div><div class="drow-main"><div class="drow-head"><h3>${esc(d.name)}</h3>${tag('Posted ' + esc(d.date), 'tag-hacker')}</div><p class="dash-sub">${esc(d.problem)}</p></div></article>`).join('');
    const back = `<ul class="acct-list"><li class="proj"><img class="thumb3d" ${S.thumb3d(CL)} alt=""><div><strong>Long-reach clamp, version 1</strong><span>From Camille · Irwin spring clamp instead of the Bessey, 24-inch PVC handles</span>
        <div class="btn-row"><button class="btn btn-sm btn-ghost" type="button" ${S.model3d(CL, 'long_reach_clamp_v1')} data-title="Long-reach clamp, version 1">View 3D</button>${st.merged ? tag('Added to your design', 'tag-maker') : '<button class="btn btn-sm" type="button" data-act="merge">Add to my design</button>'}</div></div></li></ul>`;
    const active = (cl.stage !== 'done') + claimedOnMine.length;
    return stats([[mine.length + shared.length, 'Designs posted'], [active, 'Being adapted'], [1, 'Versions shared back'], [cl.stage === 'done' ? 1 : 0, 'Tools delivered']]) +
      card('My designs', rows, '<a class="btn" href="share.html" style="margin-top:1.25rem">Share a design</a>') +
      card('Versions shared back', back);
  }

  /* ---------- REVIEWER (Leo) ---------- */
  const CHECKS = ['Matches the request', 'Fits the user’s measurements', 'No sharp edges or weak points', 'Safe, durable material', 'Build files uploaded'];
  const ITEMS = {
    clamp: { key: CL, title: 'Becky’s long-reach clamp', ver: 'Version 1', who: 'Becky', request: 'I need 24-inch handles for reach, stiff enough that the clamp closes fully.', file: 'long_reach_clamp_v1', extra: ['Safe for use on the body', 'Tested in person by the user'] },
    ring: { key: V2, title: 'Gracie’s hair-tie ring', ver: 'Version 2', who: 'Gracie', request: 'I can’t hold a hair tie open while I pull my hair through with one hand.', file: 'ring_v2' },
    card: { key: JAR, title: 'Margaret’s jar opener', ver: 'Version 2', who: 'Margaret', request: 'I can’t open jars with one hand.', file: 'jar_opener_v2' }
  };
  function reviewerView(st) {
    const q = [];
    if (st.clamp.stage === 'review') q.push('clamp');
    if (st.ring.stage === 4) q.push('ring');
    if (st.card.status === 'review') q.push('card');
    const b = S.BUILDS;
    const queue = q.length ? q.map(k => { const x = ITEMS[k]; return `<article class="review-item" data-k="${k}">
        <div data-model="${b[x.key][0]}" data-params='${JSON.stringify(b[x.key][1])}' data-color="${b[x.key][2]}" data-controls="basic" data-name="${x.file}"></div>
        <div class="ri-body">
          <div class="drow-head"><h3>${x.title}</h3>${tag(x.ver, 'tag-review')}</div>
          <p class="dash-sub">Built by Camille for ${x.who}</p>
          <blockquote class="ri-quote">“${x.request}”</blockquote>
          <fieldset class="checklist"><legend>${x.extra ? 'Safety checklist' : 'Quality checklist'}</legend>${CHECKS.concat(x.extra || []).map((t, i) => `<label class="check"><input type="checkbox" data-check="${i}"><span>${t}</span></label>`).join('')}</fieldset>
          <div class="field" style="margin:0 0 .75rem"><label for="note-${k}">Note for the maker</label><textarea class="textarea" id="note-${k}" style="min-height:70px"></textarea></div>
          <p class="form-error" id="err-${k}" role="alert"></p>
          <div class="btn-row"><button class="btn btn-sm" type="button" data-act="approve" data-k="${k}" disabled>Approve</button><button class="btn btn-sm btn-ghost" type="button" data-act="changes" data-k="${k}">Request changes</button></div>
        </div></article>`; }).join('') : '<p class="dash-sub">Nothing waiting for review.</p>';
    const hist = st.reviews.length ? `<table class="hist"><thead><tr><th scope="col">Item</th><th scope="col">Maker</th><th scope="col">Decision</th><th scope="col">Note</th><th scope="col">Date</th></tr></thead><tbody>` +
      st.reviews.map(h => `<tr><td>${esc(h.item)}</td><td>${esc(h.maker)}</td><td>${tag(h.decision, h.decision === 'Approved' ? 'tag-maker' : 'tag-user')}</td><td>${esc(h.note) || '—'}</td><td>${esc(h.date)}</td></tr>`).join('') + '</tbody></table>' : '<p class="dash-sub">No reviews yet.</p>';
    const claims = st.claimed.filter(x => x.by === me.id).map(x => { const rq = S.REQS[x.i]; return `<li><img src="${rq.img}" alt="" style="object-fit:cover"><div><strong>${esc(rq.title)}</strong><span>${rq.name} · ${x.stage === 'mailed' ? 'Prototype mailed' : 'Claimed for your makerspace'}</span></div></li>`; }).join('');
    const approved = st.reviews.filter(h => h.decision === 'Approved').length, changes = st.reviews.length - approved;
    return stats([[q.length, 'Waiting for review'], [approved, 'Approved'], [changes, 'Changes requested'], [st.claimed.filter(x => x.by === me.id).length, 'Makerspace claims']]) +
      card('Review queue', queue) + card('Review history', hist) +
      card('Makerspace requests', claims ? `<ul class="acct-list">${claims}</ul>` : '<p class="dash-sub">No claimed requests yet.</p>', '<a class="btn btn-ghost btn-sm" href="makers.html" style="margin-top:1rem">See open requests</a>');
  }

  /* ---------- render + actions ---------- */
  function render() {
    const st = S.state();
    let html = { user: userView, maker: makerView, designer: designerView, reviewer: reviewerView }[me.role](st);
    const shared = st.designs.filter(d => d.by === me.id);
    if (me.role !== 'designer' && shared.length) html += card('Designs you’ve shared', '<ul class="acct-list">' + shared.map(d => `<li><div><strong>${esc(d.name)}</strong><span>Posted ${esc(d.date)}</span></div></li>`).join('') + '</ul>');
    $('dashMain').innerHTML = html;
    $('dashSide').innerHTML = side(st);
    const f = $('fbForm');
    if (f) {
      symbioDictate($('fbMic'), $('fbChange'), { continuous: true });
      f.addEventListener('submit', e => {
        e.preventDefault();
        const v = n => (f.querySelector(`[name="${n}"]:checked`) || {}).value;
        const x = { reach: v('reach'), grip: v('grip'), ease: v('ease'), comfort: v('comfort'), change: $('fbChange').value.trim() };
        st.clamp.stage = 'feedback'; st.clamp.feedback = x; st.clamp.note = '';
        S.post('clamp', 'becky', `I tried it in person. Reach: ${x.reach || 'not sure'}. Squeeze: ${x.grip || 'not sure'}. Ease of use: ${x.ease || 'not sure'}. Comfort: ${x.comfort || 'not sure'}.${x.change ? ' ' + x.change : ''}`);
        S.log(['becky', 'camille'], 'Becky sent feedback from her in-person test');
        done('Feedback sent to Camille');
      });
    }
  }
  function done(msg) { S.save(); render(); symbioToast(msg); const h = $('dashMain').querySelector('.dash-h'); if (h) h.focus(); }

  $('dashMain').addEventListener('change', e => {
    const sk = e.target.closest('[data-skill]');
    if (sk) { const st = S.state(), list = st.skills[me.id] || (st.skills[me.id] = []); if (sk.checked) list.push(sk.dataset.skill); else list.splice(list.indexOf(sk.dataset.skill), 1); S.save(); render(); return; }
    const ri = e.target.closest('.review-item');
    if (ri) ri.querySelector('[data-act="approve"]').disabled = [...ri.querySelectorAll('[data-check]')].some(c => !c.checked);
  });
  $('dashMain').addEventListener('submit', e => {
    const f = e.target.closest('[data-edit]'); if (!f) return;
    e.preventDefault();
    const st = S.state(); st.designEdits = st.designEdits || {}; st.designEdits[f.dataset.edit] = f.querySelector('textarea').value.trim();
    done('Description saved');
  });
  $('dashMain').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const st = S.state(), a = b.dataset.act, k = b.dataset.k;
    if (a === 'edit') { const f = $('dashMain').querySelector(`[data-edit="${b.dataset.id}"]`); f.hidden = false; f.querySelector('textarea').focus(); return; }
    if (a === 'cancelEdit') { b.closest('[data-edit]').hidden = true; return; }
    if (a === 'claim') { st.claimed.push({ i: +b.dataset.i, by: me.id, stage: 'claimed' }); S.log([me.id], `${me.name} claimed ${S.REQS[+b.dataset.i].name}’s request`); return done('Request claimed'); }
    if (a === 'mail') { const x = st.claimed.find(c => c.i === +b.dataset.i); x.stage = 'mailed'; S.log([me.id], `${me.name} mailed a prototype to ${S.REQS[x.i].name}`); return done('Marked as mailed'); }
    if (a === 'deliverClamp') {
      st.clamp.stage = 'testing';
      S.post('clamp', 'camille', 'Dropped off the clamp. Try it in your routine and let me know how the reach, squeeze and comfort feel.');
      S.log(['becky', 'camille'], 'Camille delivered the clamp for an in-person test');
      return done('Marked as delivered');
    }
    if (a === 'sendClamp') {
      st.clamp.stage = 'review';
      S.post('clamp', 'camille', 'Thanks, Becky! I’ve sent it to Leo for a safety review.');
      S.post('review', 'camille', 'Becky’s long-reach clamp is ready for a safety review. She has tested it in person.', ['assets/img/clamp-v1.jpg', 'long_reach_clamp_v1.stl', CL]);
      S.log(['camille', 'leo', 'becky'], 'Camille sent the long-reach clamp for safety review');
      return done('Sent to Leo for review');
    }
    if (a === 'sendRing') {
      st.ring.stage = 4;
      S.post('ring', 'camille', 'Version 2 has a wider lip. Sending it for review.', ['assets/img/ring-v2-yellow.png', 'ring_v2.stl', V2]);
      S.post('review', 'camille', 'Gracie’s hair-tie ring, version 2, is ready for review.', ['assets/img/ring-v2-yellow.png', 'ring_v2.stl', V2]);
      S.log(['camille', 'leo', 'river', 'gracie'], 'Camille sent the hair-tie ring v2 for review');
      return done('Sent to Leo for review');
    }
    if (a === 'resubmitCard') { st.card.status = 'review'; S.post('review', 'camille', 'Updated Margaret’s jar opener. Ready for another look.'); S.log(['camille', 'leo'], 'Camille resubmitted Margaret’s jar opener'); return done('Resubmitted for review'); }
    if (a === 'merge') { st.merged = true; S.note('clamp', 'Becky added Camille’s version 1 to the long-reach clamp design'); S.log(['becky', 'camille'], 'Becky added Camille’s version to the long-reach clamp design'); return done('Added to your design'); }
    if (a === 'approve' || a === 'changes') {
      const note = ($('note-' + k).value || '').trim(), name = ITEMS[k].title;
      if (a === 'changes' && !note) { const er = $('err-' + k); er.textContent = 'Add a note so Camille knows what to change.'; er.classList.add('show'); $('note-' + k).focus(); return; }
      const ok = a === 'approve';
      if (k === 'clamp') { st.clamp.stage = ok ? 'done' : 'feedback'; st.clamp.note = ok ? '' : note; S.note('clamp', ok ? 'Safety review passed' : 'Changes requested in safety review'); }
      if (k === 'ring') { st.ring.stage = ok ? 5 : 3; if (!ok) st.ring.note = note; S.note('ring', ok ? 'Version 2 approved' : 'Changes requested on version 2'); }
      if (k === 'card') { st.card.status = ok ? 'approved' : 'changes'; if (!ok) st.card.note = note; }
      const dec = ok ? 'Approved' : 'Changes requested';
      st.reviews.unshift({ item: name, maker: 'Camille', decision: dec, note, date: today() });
      S.post('review', 'leo', `${dec}: ${name}.${note ? ' ' + note : ''}`);
      S.log({ clamp: ['leo', 'camille', 'becky'], ring: ['leo', 'camille', 'river', 'gracie'], card: ['leo', 'camille'] }[k], `Leo ${ok ? 'approved' : 'requested changes on'} ${name}`);
      return done(dec);
    }
  });
  render();
})();
