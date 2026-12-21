/* מגן זמן - כניסה עם Google, שם פרטי וטלפון */
const Account = {
  KEY: 'mzUser', SDK: 'https://www.gstatic.com/firebasejs/13.5.1/', fb: null, me: null, user: null,
  on: () => !!window.MZ_FIREBASE,
  local() { try { return JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { return null; } },
  async load() {
    return this.fb ||= (async () => {
      const [a, u, f] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(x => import(this.SDK + x)));
      const app = a.initializeApp(window.MZ_FIREBASE), auth = u.getAuth(app); auth.languageCode = 'he';
      await auth.authStateReady();
      return { ...u, ...f, auth, db: f.getFirestore(app) };
    })().catch(e => { this.fb = null; throw e; });
  },
  ref(F, uid) { return F.doc(F.db, 'users', uid); },
  keep(d) { this.me = d; localStorage.setItem(this.KEY, JSON.stringify(d)); if (!S.personal.name) { S.personal.name = d.name; save(); } },
  phone(t) { // מספר ישראלי, גם אם הוקלד עם מקפים או +972
    let p = String(t).replace(/[^\d+]/g, '').replace(/^(\+|00)972/, '0'); if (/^[1-9]\d{8}$/.test(p)) p = '0' + p;
    return /^0(5\d{8}|7\d{8}|[2-489]\d{7})$/.test(p) ? p : '';
  },
  why(e) {
    const c = e?.code || '';
    if (/popup-closed|cancelled-popup/.test(c)) return 'החלון של Google נסגר לפני שסיימתם. נסו שוב.';
    if (/popup-blocked/.test(c)) return 'הדפדפן חסם את החלון של Google. אשרו חלונות קופצים לאתר הזה ונסו שוב.';
    if (/unauthorized-domain/.test(c)) return 'הכתובת הזו עוד לא אושרה בהגדרות המערכת. פנו למנהל.';
    if (/permission-denied/.test(c)) return 'השרת לא אישר את השמירה. פנו למנהל.';
    return 'לא הצלחנו להתחבר. בדקו את האינטרנט ונסו שוב.';
  },
  /* ---- מסך הכניסה ---- */
  gate(html) {
    let g = $('#gate'); if (!g) { g = document.createElement('div'); g.id = 'gate'; document.body.append(g); }
    g.innerHTML = `<div class="gatecard"><img src="icons/icon.svg" alt="" width="84" height="84">${html}<p class="small" id="gErr" role="alert"></p>
      <p class="small muted">צריכים עזרה? ${ADMIN.show}</p></div>`;
  },
  welcome() {
    this.gate(`<h1>ברוכים הבאים למגן זמן</h1><p class="muted">כדי להתחיל, היכנסו עם חשבון Google שלכם. עושים את זה פעם אחת במכשיר הזה.</p>
      <button class="btn btn-primary btn-lg gbtn" id="gIn">כניסה עם Google</button>`);
    $('#gIn').onclick = async () => {
      const b = $('#gIn'); b.disabled = true; $('#gErr').textContent = '';
      try {
        const F = await this.load(), p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
        this.user = (await F.signInWithPopup(F.auth, p)).user; await this.next();
      } catch (e) { $('#gErr').textContent = this.why(e); b.disabled = false; }
    };
  },
  async next() { // כבר נרשם פעם? נכנסים ישר
    const F = await this.load(), d = await F.getDoc(this.ref(F, this.user.uid));
    if (d.exists()) { this.keep({ uid: this.user.uid, ...pickUser(d.data()) }); this.done(); F.updateDoc(this.ref(F, this.user.uid), { seen: F.serverTimestamp() }).catch(() => {}); } else this.form();
  },
  form(old) {
    const first = old?.name || (this.user?.displayName || '').split(' ')[0];
    const html = `<h1>${old ? 'עדכון הפרטים שלי' : 'עוד רגע וסיימנו'}</h1><form id="gForm">
      <label class="field">שם פרטי<input type="text" id="gName" maxlength="40" autocomplete="given-name" value="${esc(first)}"></label>
      <label class="field">מספר טלפון<input type="tel" id="gPhone" class="ltr" autocomplete="tel" placeholder="050-1234567" value="${esc(old?.phone || '')}"></label>
      <label class="gcheck"><input type="checkbox" id="gUpd" ${old?.updates ? 'checked' : ''}><span>אשמח לקבל עדכונים על מגן זמן (לא חובה)</span></label>
      ${old ? '' : `<label class="gcheck"><input type="checkbox" id="gOk"><span>קראתי ואני מסכים/ה <button type="button" class="glink" id="gPriv">למדיניות הפרטיות</button></span></label>`}
      <div id="gPrivBox" class="gpriv" hidden>${PRIVACY}</div>
      <button class="btn btn-primary btn-lg gbtn">${old ? 'שמירה' : 'כניסה למגן זמן'}</button>${old ? '<button type="button" class="btn btn-quiet gbtn" id="gBack">ביטול</button>' : ''}</form>`;
    this.gate(html);
    if (old) $('#gBack').onclick = () => this.done(); else $('#gPriv').onclick = () => { $('#gPrivBox').hidden = !$('#gPrivBox').hidden; };
    $('#gForm').onsubmit = async e => {
      e.preventDefault(); const say = t => { $('#gErr').textContent = t; }, name = $('#gName').value.trim(), phone = this.phone($('#gPhone').value);
      if (name.length < 2) return say('כתבו את השם הפרטי.');
      if (!phone) return say('מספר הטלפון אינו תקין. דוגמה: 050-1234567');
      if (!old && !$('#gOk').checked) return say('כדי להמשיך צריך לאשר את מדיניות הפרטיות.');
      const b = $('#gForm .btn-primary'); b.disabled = true; say('');
      try {
        const F = await this.load(), u = F.auth.currentUser; if (!u) { this.welcome(); return; }
        const d = { name, phone, email: u.email, updates: $('#gUpd').checked, seen: F.serverTimestamp() };
        if (old) await F.updateDoc(this.ref(F, u.uid), d); else await F.setDoc(this.ref(F, u.uid), { ...d, created: F.serverTimestamp() });
        this.keep({ uid: u.uid, ...pickUser(d) }); this.done(); toast(old ? 'הפרטים עודכנו' : `שלום ${name}, ברוכים הבאים`);
      } catch (x) { say(this.why(x)); b.disabled = false; }
    };
  },
  done() { $('#gate')?.remove(); if (current === 'settings' || current === 'personal') render(); if (this.go) { this.go(); this.go = null; } },
  card() {
    const m = this.me; if (!m) return '';
    return `<div class="card">${cardHead('user', 'החשבון שלי', '', '<span class="badge on">מחובר</span>')}<p style="margin:0 0 12px"><b>${esc(m.name)}</b> · <span dir="ltr">${esc(m.phone)}</span> · <span dir="ltr">${esc(m.email)}</span></p>
      <div class="row"><button class="btn" data-act="accEdit">${ic('edit')}עדכון פרטים</button><button class="btn btn-quiet" data-act="accPriv">מדיניות הפרטיות</button><span class="spacer"></span><button class="btn btn-quiet" data-act="accOut">יציאה מהחשבון</button><button class="btn btn-danger" data-act="accDel">מחיקת החשבון</button></div></div><div class="sp"></div>`;
  },
  /* ---- למנהל: רשימת הנרשמים. Firestore מאשר אותה רק לחשבון של המנהל ---- */
  async all() { const F = await this.load(), q = await F.getDocs(F.collection(F.db, 'users')); return q.docs.map(d => ({ uid: d.id, ...pickUser(d.data()), created: d.data().created?.toDate?.() || null, seen: d.data().seen?.toDate?.() || null })).sort((a, b) => (b.created || 0) - (a.created || 0)); },
  async remove(uid) { const F = await this.load(); await F.deleteDoc(this.ref(F, uid)); },
  async refresh() { // עדכון "כניסה אחרונה", ויציאה אם המנהל מחק את המשתמש
    try {
      const F = await this.load(), u = F.auth.currentUser; if (!u) return;
      const d = await F.getDoc(this.ref(F, u.uid));
      if (d.exists()) return void await F.updateDoc(this.ref(F, u.uid), { seen: F.serverTimestamp() });
      localStorage.removeItem(this.KEY); this.me = null; await F.signOut(F.auth); this.welcome();
    } catch (e) { /* אין אינטרנט, ממשיכים כרגיל */ }
  },
  boot() {
    if (!this.on()) return;
    this.me = this.local(); if (this.me) { this.refresh(); return; }
    this.welcome();
    this.load().then(F => { if (F.auth.currentUser) { this.user = F.auth.currentUser; return this.next(); } }).catch(() => {}); // עדיין מחובר ל-Google
  }
};
const pickUser = d => ({ name: d.name || '', phone: d.phone || '', email: d.email || '', updates: !!d.updates });
const PRIVACY = `<b>מה נשמר?</b> שם פרטי, מספר טלפון, כתובת המייל של חשבון Google, מועד ההרשמה והכניסה האחרונה.<br><b>לשם מה?</b> כדי לזהות אתכם, לעזור בתקלות וליצור איתכם קשר בנושא מגן זמן. עדכונים נשלחים רק למי שסימן שהוא מעוניין.<br>
  <b>מה לא נשמר?</b> האתרים שגלשתם בהם, החסימות והסיסמאות נשארים רק במכשיר שלכם, ואיננו רואים אותם.<br><b>איפה?</b> במערכת Firebase של Google. הפרטים לא נמכרים ולא מועברים לאחרים.<br><b>מחיקה:</b> אפשר למחוק את החשבון בכל רגע במסך "הגדרות", או לפנות ליאיר גלעדי, ${ADMIN.show}.`;
Object.assign(ACT, {
  accEdit: async () => { try { const F = await Account.load(); if (!F.auth.currentUser) { localStorage.removeItem(Account.KEY); Account.welcome(); } else { Account.user = F.auth.currentUser; Account.form(Account.me); } } catch (e) { toast(Account.why(e)); } },
  accPriv: () => openModal(`${cardHead('info', 'מדיניות הפרטיות')}<p style="line-height:1.8">${PRIVACY}</p>`),
  accOut: async () => { if (!(await needLock('יציאה מהחשבון.')) || !confirm('לצאת מהחשבון? החסימות ימשיכו לפעול.')) return; try { const F = await Account.load(); await F.signOut(F.auth); } catch (e) { /* ignore */ } localStorage.removeItem(Account.KEY); Account.me = null; Account.welcome(); },
  accDel: async () => {
    if (!(await needLock('מחיקת החשבון.')) || !confirm('למחוק את החשבון ואת הפרטים שלכם מהמערכת? החסימות במכשיר הזה יישארו.')) return;
    try {
      const F = await Account.load(), u = F.auth.currentUser; if (!u) { localStorage.removeItem(Account.KEY); Account.me = null; Account.welcome(); return toast('היכנסו שוב, ואז מחקו'); }
      await F.deleteDoc(Account.ref(F, u.uid)); await F.deleteUser(u).catch(() => F.signOut(F.auth)); // הפרטים נמחקו גם אם Google דורש כניסה מחודשת למחיקת המשתמש
      localStorage.removeItem(Account.KEY); Account.me = null; Account.welcome(); toast('הפרטים נמחקו');
    } catch (e) { toast(Account.why(e)); }
  }
});
Account.boot(); if (current === 'settings') render();
