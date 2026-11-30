/* ZhùLǐ — kết nối Firebase (đăng nhập + Firestore), cùng cách làm với Sport Share.
   Chỉ chạy khi js/firebase-config.js có cấu hình. Không có cấu hình thì app chạy chế độ "trên máy này". */
const done = api => (window.__cloudResolve ? window.__cloudResolve(api) : (window.__cloudEarly = api));

const params = new URLSearchParams(location.search);
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const useEmu = local && params.has('emu'); // chỉ dùng khi thử nghiệm trên máy lập trình
const config = useEmu ? { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-zhuli', appId: 'demo-app' } : window.FIREBASE_CONFIG;

if (!config || !config.apiKey || !config.projectId) done(null);
else {
  try {
    const F = await import('../vendor/firebase.js');
    const app = F.initializeApp(config);
    const auth = F.getAuth(app);
    auth.languageCode = 'vi';
    let db;
    try { db = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
    catch (e) { db = F.initializeFirestore(app, { ignoreUndefinedProperties: true }); }
    if (useEmu) {
      F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      F.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    }
    const userDoc = uid => F.doc(db, 'users', uid);
    const userOf = u => u && { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0] || 'Bạn', email: u.email || '', photo: u.photoURL || '', provider: (u.providerData[0] || {}).providerId || '' };

    done({
      emulator: useEmu,
      projectId: config.projectId,
      onAuth(cb) { return F.onAuthStateChanged(auth, u => cb(userOf(u))); },
      user: () => userOf(auth.currentUser),
      async google() { const p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await F.signInWithPopup(auth, p); },
      async emailSignIn(email, pw) { await F.signInWithEmailAndPassword(auth, email, pw); },
      async emailSignUp(name, email, pw) { const r = await F.createUserWithEmailAndPassword(auth, email, pw); if (name) await F.updateProfile(r.user, { displayName: name }); return userOf(r.user); },
      async resetPassword(email) { await F.sendPasswordResetEmail(auth, email); },
      async signOut() { await F.signOut(auth); },
      /* Mỗi người một tài liệu users/{uid}: { data: {...tiến độ}, updatedAt, name, email } */
      async load(uid) { const s = await F.getDoc(userDoc(uid)); return s.exists() ? s.data() : null; },
      async save(uid, payload) { await F.setDoc(userDoc(uid), payload); },
      watch(uid, cb, err) { return F.onSnapshot(userDoc(uid), s => cb(s.exists() ? s.data() : null, s.metadata.hasPendingWrites), err); },
    });
  } catch (e) { console.error('Không khởi động được Firebase', e); done(null); }
}
