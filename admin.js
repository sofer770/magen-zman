/* מגן זמן - מסך המנהל: עריכת מאגר האתרים ופרסום לכל המשתמשים.
   הכניסה בסיסמה שהמנהל בחר. הסיסמה פותחת את מפתח GitHub, ששמור מוצפן רק במחשב הזה.
   בלי המפתח אי אפשר לפרסם, גם אם מישהו מגיע למסך. */
const Admin = {
  repo: 'sofer770/magen-zman', file: 'sites.json', KEY: 'mzAdmin', token: '', first: false, fails: 0, wait: 0, sha: '', data: null, saved: '', open: '', busy: false,
  async api(path, opt = {}) {
    let r;
    try { r = await fetch('https://api.github.com/repos/' + this.repo + path, { ...opt, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + this.token, 'X-GitHub-Api-Version': '2022-11-28' } }); }
    catch (e) { throw Error('אין חיבור ל-GitHub. בדקו את האינטרנט ונסו שוב.'); }
    if (r.ok) return r.json();
    if (r.status === 401) throw Error('הבעיה היא במפתח, לא בסיסמה: GitHub לא מזהה אותו. העתיקו אותו שוב במלואו, או צרו מפתח חדש.');
    if (r.status === 409 || r.status === 422) throw Error('המאגר השתנה בינתיים במקום אחר. לחצו "טעינה מחדש" ונסו שוב.');
    if (r.status === 403 || r.status === 404) throw Error('הסיסמה בסדר, אבל למפתח חסרה הרשאה. ב-GitHub צריך לבחור את magen-zman, ולתת ל-Contents הרשאת Read and write.');
    throw Error('GitHub החזיר שגיאה (' + r.status + '). נסו שוב בעוד רגע.');
  },
  /* ---- סיסמה ---- */
  vault() { try { return JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { return null; } },
  async cipher(pass, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async setup(token, pass) { // פעם אחת בכל מחשב: מפתח + סיסמה לבחירה
    await this.connect(token);
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const box = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.cipher(pass, salt), new TextEncoder().encode(this.token));
    localStorage.setItem(this.KEY, JSON.stringify({ salt: [...salt], iv: [...iv], box: [...new Uint8Array(box)] }));
  },
  findKey(t) { return (String(t).match(/github_pat_[A-Za-z0-9_]{20,}|gh[a-z]_[A-Za-z0-9]{20,}/) || [])[0] || ''; }, // גם אם הועתקו איתו רווחים או תווים נסתרים
  keyMsg() {
    const v = $('#aKey').value, el = $('#aKeyMsg'), ok = !!this.findKey(v);
    el.textContent = !v ? '' : ok ? '✓ זה נראה כמו מפתח תקין' : 'זה לא מפתח של GitHub. מפתח מתחיל ב-github_pat_';
    el.style.color = ok ? 'var(--green)' : 'var(--red)'; return ok;
  },
  async enter(pass) {
    if (Date.now() < this.wait) throw Error('יותר מדי ניסיונות. נסו שוב בעוד דקה.');
    const v = this.vault(); let token;
    try { token = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(v.iv) }, await this.cipher(pass, new Uint8Array(v.salt)), new Uint8Array(v.box))); }
    catch (e) { if (++this.fails >= 5) { this.fails = 0; this.wait = Date.now() + 60000; } throw Error('הסיסמה שגויה.'); }
    this.fails = 0; await this.connect(token);
  },
  async connect(token) {
    this.token = token.trim();
    try {
      const repo = await this.api('');
      if (!repo.permissions?.push) throw Error('הבעיה היא במפתח, לא בסיסמה: הוא לא שייך לחשבון של בעל המאגר.');
      await this.load();
    } catch (e) { this.token = ''; this.data = null; throw e; }
  },
  async load() {
    const f = await this.api('/contents/' + this.file);
    const text = new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g, '')), c => c.charCodeAt(0)));
    this.sha = f.sha; this.data = JSON.parse(text); this.data.jobs ||= []; this.saved = this.text();
  },
  text() { // שורה לכל קבוצה, כדי שהקובץ יישאר קריא
    const line = x => '    ' + JSON.stringify(x);
    return `{\n  "updated": ${JSON.stringify(this.data.updated || '')},\n  "groups": [\n${this.data.groups.map(line).join(',\n')}\n  ],\n  "jobs": [\n${this.data.jobs.map(line).join(',\n')}\n  ]\n}\n`;
  },
  dirty() { return !!this.data && this.text() !== this.saved; },
  async publish() {
    const before = this.data.updated; this.data.updated = dayKey();
    try {
      const bytes = new TextEncoder().encode(this.text()); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
      const r = await this.api('/contents/' + this.file, { method: 'PUT', body: JSON.stringify({ message: 'עדכון מאגר האתרים ממסך המנהל', content: btoa(bin), sha: this.sha }) });
      this.sha = r.content.sha; this.saved = this.text();
    } catch (e) { this.data.updated = before; throw e; }
  },
  view() {
    if (!this.data) {
      const setup = this.first || !this.vault(), pw = passField;
      const err = '<p class="small" id="aErr" style="color:var(--red);min-height:1.5em;margin:8px 0"></p>';
      return setup ? `<div class="card lockcard" style="max-width:560px"><span class="tile lg orange">${ic('lock')}</span><h2>כניסת מנהל - הגדרה ראשונה</h2>
        <p class="muted">עושים את זה פעם אחת במחשב הזה. אחר כך נכנסים רק עם הסיסמה.</p>
        <form id="aSetup" style="text-align:right">
          <h3>1. מפתח GitHub</h3><p class="small muted">הוא מוכיח שאתם הבעלים, וכך אף אחד אחר לא יכול להגדיר כאן סיסמה ולשנות את המאגר.</p>${pw('aKey', 'הדביקו כאן את המפתח')}<p class="small" id="aKeyMsg" style="margin:-6px 0 10px;min-height:1.4em"></p>
          <details style="margin:-4px 0 18px"><summary style="cursor:pointer;font-weight:600;color:var(--blue-500)">איך יוצרים מפתח?</summary><ol class="steps" style="margin-top:12px">
            <li><span>היכנסו ל-<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">עמוד יצירת המפתח ב-GitHub</a>.</span></li>
            <li><span>ב-<b dir="ltr">Token name</b> כתבו: <span dir="ltr">magen-zman</span>.</span></li>
            <li><span>ב-<b dir="ltr">Expiration</b> בחרו לכמה זמן המפתח יעבוד.</span></li>
            <li><span>ב-<b dir="ltr">Repository access</b> בחרו <b dir="ltr">Only select repositories</b>, וברשימה סמנו רק את <b dir="ltr">magen-zman</b>.</span></li>
            <li><span>ב-<b dir="ltr">Permissions</b> הוסיפו <b dir="ltr">Contents</b> ובחרו לידו <b dir="ltr">Read and write</b>.</span></li>
            <li><span>לחצו <b dir="ltr">Generate token</b>, העתיקו את המפתח והדביקו אותו כאן.</span></li></ol></details>
          <h3>2. הסיסמה שלי</h3>${pw('aP1', 'בחרו סיסמה (6 תווים לפחות)')}${pw('aP2', 'שוב אותה סיסמה')}${err}
          <button class="btn btn-primary btn-lg" style="width:100%;justify-content:center">שמירה וכניסה</button></form>
        ${this.vault() ? '<button class="btn btn-quiet" style="margin-top:10px" data-act="aBack">חזרה לכניסה עם סיסמה</button>' : ''}</div>`
      : `<div class="card lockcard"><span class="tile lg orange">${ic('lock')}</span><h2>כניסת מנהל</h2>
        <form id="aForm" style="margin-top:16px">${pw('aPass', 'סיסמה')}${err}<button class="btn btn-primary btn-lg" style="width:100%;justify-content:center">כניסה</button></form>
        <button class="btn btn-quiet" style="margin-top:10px" data-act="aForgot">שכחתי סיסמה</button></div>`;
    }
    const D = this.data, all = new Set(D.groups.flatMap(g => g.sites)), dirty = this.dirty();
    return `${pageHead('למנהל בלבד', 'ניהול המאגר', `${D.groups.length} קבוצות, ${all.size} אתרים. השינויים יגיעו לכל המשתמשים רק אחרי "פרסום".`)}
      <div class="abar ${dirty ? 'on' : ''}"><span>${dirty ? 'יש שינויים שעוד לא פורסמו' : 'הכול מפורסם'}</span><button class="btn btn-accent" data-act="aPublish" ${dirty && !this.busy ? '' : 'disabled'}>${ic('upload')}${this.busy ? 'מפרסם...' : 'פרסום לכל המשתמשים'}</button>
        <button class="btn btn-sm" data-act="aReload">${dirty ? 'ביטול השינויים' : 'טעינה מחדש'}</button><button class="btn btn-sm btn-quiet" data-act="aOut">יציאה</button></div>
      <div class="card" style="margin-bottom:16px"><h3>הוספת אתר</h3><div class="row" style="flex-wrap:wrap"><input type="text" class="ltr" id="aSite" placeholder="example.com" style="flex:2;min-width:180px"><select id="aTo" style="flex:1;min-width:160px">${D.groups.map(g => `<option value="${esc(g.id)}" ${g.id === this.open ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select><button class="btn btn-primary" data-act="aAdd">${ic('plus')}הוספה</button></div></div>
      ${D.groups.map((g, i) => `<div class="card agroup"><div class="row"><b style="font-size:1.05rem">${esc(g.name)}</b><span class="faint small">${g.sites.length} אתרים</span><span class="spacer"></span>
        <button class="btn btn-quiet btn-icon" data-act="aMove" data-i="${i}" title="העלאה ברשימה" ${i ? '' : 'disabled'}>${ic('upload')}</button><button class="btn btn-quiet btn-icon" data-act="aEdit" data-i="${i}" title="שינוי שם">${ic('edit')}</button><button class="btn btn-quiet btn-icon btn-danger" data-act="aDelGroup" data-i="${i}" title="מחיקת הקבוצה">${ic('trash')}</button></div>
        <p class="small muted" style="margin:0 0 10px">${esc(g.desc || '')}</p><div class="chips">${g.sites.map(s => `<span class="chip"><span dir="ltr">${esc(s)}</span><button data-act="aDel" data-i="${i}" data-v="${esc(s)}" title="מחיקה">${ic('x')}</button></span>`).join('') || '<span class="faint small">אין אתרים</span>'}</div></div>`).join('')}
      <button class="btn" data-act="aNewGroup">${ic('plus')}קבוצה חדשה</button>
      <div class="section-title"><h2>עיסוקים</h2></div>
      <div class="card">${D.jobs.map((j, i) => `<details class="ajob"><summary>${esc(j.name)} <span class="faint small">${j.groups.length} קבוצות</span></summary><div class="gpick">${D.groups.map(g => `<label><input type="checkbox" data-chg="aJob" data-i="${i}" value="${esc(g.id)}" ${j.groups.includes(g.id) ? 'checked' : ''}><span>${esc(g.name)}</span></label>`).join('')}</div></details>`).join('')}</div>
      ${this.usersCard()}<div class="sp-sm"></div><button class="btn btn-sm" data-act="aSave">${ic('download')}הורדת עותק של המאגר</button>`;
  },
  users: null,
  usersCard() {
    if (!Account.on()) return '';
    const U = this.users, d = x => x ? x.toLocaleDateString('he-IL') : '';
    return `<div class="section-title"><h2>משתמשים רשומים</h2>${U ? `<span class="faint small">${U.length} משתמשים, ${U.filter(x => x.updates).length} מעוניינים בעדכונים</span>` : ''}</div><div class="card">${!U ? `<button class="btn" data-act="aUsers">${ic('user')}הצגת המשתמשים</button><p class="small muted" style="margin:10px 0 0">הרשימה נפתחת רק כשנכנסתם למגן זמן עם חשבון Google של המנהל.</p>`
      : U.length ? `<div style="overflow:auto"><table class="utable"><tr><th>שם</th><th>טלפון</th><th>מייל</th><th>הצטרף</th><th>כניסה אחרונה</th><th>עדכונים</th><th></th></tr>${U.map(x => `<tr><td>${esc(x.name)}</td><td dir="ltr">${esc(x.phone)}</td><td dir="ltr">${esc(x.email)}</td><td>${d(x.created)}</td><td>${d(x.seen)}</td><td>${x.updates ? 'כן' : ''}</td><td>${x.uid === Account.me?.uid ? '<span class="faint small">זה אתה</span>' : `<button class="btn btn-sm btn-danger" data-act="aDelUser" data-uid="${esc(x.uid)}">מחיקה</button>`}</td></tr>`).join('')}</table></div><button class="btn btn-sm" style="margin-top:12px" data-act="aCsv">${ic('download')}הורדה לאקסל</button>` : '<p class="muted" style="margin:0">עוד אין משתמשים רשומים.</p>'}</div>`;
  },
  groupForm(g) {
    openModal(`${cardHead('list', g ? 'שינוי שם הקבוצה' : 'קבוצה חדשה', 'orange')}<form id="agForm"><label class="field">שם הקבוצה<input type="text" id="agN" value="${esc(g?.name || '')}"></label><label class="field">הסבר קצר<input type="text" id="agD" value="${esc(g?.desc || '')}"></label><div class="modal-actions"><button class="btn btn-primary">שמירה</button></div></form>`);
    $('#agForm').onsubmit = e => {
      e.preventDefault(); const name = $('#agN').value.trim(), desc = $('#agD').value.trim(); if (!name) return toast('כתבו שם לקבוצה');
      if (g) Object.assign(g, { name, desc }); else { const n = { id: 'g' + uid(), name, icon: 'globe', desc, sites: [] }; this.data.groups.push(n); this.open = n.id; }
      closeModal(true); render();
    };
  },
  start() {
    if (!$('#view-admin')) {
      const s = document.createElement('section'); s.id = 'view-admin'; s.className = 'view'; $('#view-settings').after(s);
      views.admin = () => this.view();
      ACT.goAdmin = () => go('admin');
      Object.assign(ACT, {
        aAdd: () => {
          const g = this.data.groups.find(x => x.id === $('#aTo').value), list = parseTargets($('#aSite').value); if (!g || !list.length) return toast('הזינו כתובת אתר תקינה, למשל example.com');
          const fresh = list.filter(x => !g.sites.includes(x)); g.sites.push(...fresh); this.open = g.id; render(); $('#aSite').focus(); toast(fresh.length ? `נוסף לקבוצה "${g.name}"` : 'האתר כבר נמצא בקבוצה');
        },
        aDel: el => { const g = this.data.groups[+el.dataset.i]; g.sites = g.sites.filter(x => x !== el.dataset.v); render(); },
        aMove: el => { const i = +el.dataset.i, a = this.data.groups; [a[i - 1], a[i]] = [a[i], a[i - 1]]; render(); },
        aEdit: el => this.groupForm(this.data.groups[+el.dataset.i]), aNewGroup: () => this.groupForm(),
        aDelGroup: el => { const g = this.data.groups[+el.dataset.i]; if (!confirm(`למחוק את הקבוצה "${g.name}" ואת ${g.sites.length} האתרים שבה?`)) return; this.data.groups = this.data.groups.filter(x => x !== g); this.data.jobs.forEach(j => { j.groups = j.groups.filter(x => x !== g.id); }); render(); },
        aPublish: async () => {
          if (this.busy || !this.dirty()) return;
          if (this.data.groups.some(g => !g.sites.length)) return toast('יש קבוצה בלי אתרים. הוסיפו לה אתר או מחקו אותה');
          this.busy = true; render();
          try { await this.publish(); openModal(`${cardHead('checkCircle', 'המאגר פורסם', 'green')}<p>השינויים יגיעו לכל המשתמשים בעוד כמה דקות, כשיפתחו את מגן זמן. אין צורך להעלות שום קובץ.</p><div class="modal-actions"><button class="btn btn-primary" data-act="guideClose">סגירה</button></div>`); }
          catch (e) { openModal(`${cardHead('info', 'לא פורסם', 'red')}<p>${esc(e.message)}</p><p class="small muted">השינויים שלכם עדיין כאן במסך.</p>`); }
          this.busy = false; render();
        },
        aReload: async () => { if (this.dirty() && !confirm('לבטל את השינויים שלא פורסמו?')) return; try { await this.load(); render(); toast('המאגר נטען מחדש'); } catch (e) { toast(e.message); } },
        aUsers: async () => { try { this.users = await Account.all(); render(); } catch (e) { toast(/permission/.test(e?.code || '') ? 'החשבון שאיתו נכנסתם אינו חשבון המנהל' : Account.why(e)); } },
        aDelUser: async el => {
          const u = this.users.find(x => x.uid === el.dataset.uid); if (!u || !confirm(`למחוק את ${u.name} (${u.phone}) מרשימת המשתמשים? אי אפשר לשחזר.`)) return;
          el.disabled = true;
          try { await Account.remove(u.uid); this.users = this.users.filter(x => x !== u); render(); toast(`${u.name} נמחק/ה`); }
          catch (e) { el.disabled = false; toast(Account.why(e)); }
        },
        aCsv: () => {
          const q = v => { const t = String(v ?? ''); return '"' + (/^[=+\-@]/.test(t) ? "'" + t : t).replace(/"/g, '""') + '"'; }, d = x => x ? x.toLocaleDateString('he-IL') : '';
          const t = [['שם', 'טלפון', 'מייל', 'הצטרף', 'כניסה אחרונה', 'עדכונים'], ...this.users.map(x => [x.name, x.phone.replace(/^(05\d|07\d|0\d)(\d{7})$/, '$1-$2'), x.email, d(x.created), d(x.seen), x.updates ? 'כן' : 'לא'])].map(r => r.map(q).join(',')).join('\r\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = 'magen-users.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        },
        aSave: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([this.text()], { type: 'application/json' })); a.download = 'sites.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
        aOut: () => { if (this.dirty() && !confirm('יש שינויים שלא פורסמו. לצאת בכל זאת?')) return; this.token = ''; this.data = null; this.users = null; $('#adminNav')?.remove(); go('home'); toast('יצאתם ממסך המנהל'); },
        aForgot: () => { this.first = true; render(); toast('הדביקו את המפתח ובחרו סיסמה חדשה'); }, aBack: () => { this.first = false; render(); }
      });
      CHG.aJob = el => { const j = this.data.jobs[+el.dataset.i]; j.groups = el.checked ? [...j.groups, el.value] : j.groups.filter(x => x !== el.value); const d = this.dirty(); $('.abar').classList.toggle('on', d); $('.abar span').textContent = d ? 'יש שינויים שעוד לא פורסמו' : 'הכול מפורסם'; $('[data-act=aPublish]').disabled = !d; };
      document.addEventListener('submit', async e => {
        const f = e.target.id; if (f !== 'aForm' && f !== 'aSetup') return; e.preventDefault();
        const say = t => { if ($('#aErr')) $('#aErr').textContent = t; }, p = f === 'aSetup' ? $('#aP1').value.trim() : $('#aPass').value.trim();
        if (f === 'aSetup' && p.length < 6) return say('הסיסמה קצרה מדי.');
        if (f === 'aSetup' && p !== $('#aP2').value.trim()) return say('שתי הסיסמאות אינן זהות.');
        if (f === 'aSetup' && !this.findKey($('#aKey').value)) { this.keyMsg(); return say('הסיסמה בסדר. חסר המפתח: הדביקו בשדה הראשון את המפתח מ-GitHub, שמתחיל ב-github_pat_'); }
        say('בודק...');
        try { if (f === 'aSetup') await this.setup(this.findKey($('#aKey').value), p); else await this.enter(p); this.first = false; this.nav(); render(); } catch (x) { say(x.message); if ($('#aPass')) $('#aPass').value = ''; }
      });
      document.addEventListener('input', e => { if (e.target.id === 'aKey') this.keyMsg(); });
      document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'aSite') ACT.aAdd(); });
      addEventListener('beforeunload', e => { if (this.dirty()) e.preventDefault(); });
    }
  },
  nav() { // כפתור בתפריט, רק במחשב שבו המנהל מחובר
    if ($('#adminNav')) return;
    const b = document.createElement('button'); b.id = 'adminNav'; b.dataset.view = 'admin'; b.className = 'more-only'; b.innerHTML = ic('edit') + '<span>ניהול המאגר</span>'; $('#navMore').before(b);
  }
};
