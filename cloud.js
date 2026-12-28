// Loads this user's data from Firestore, then runs the page. Saves changes back.
import { auth, db, onAuthStateChanged, signOut, doc, getDoc, getDocs, collection, writeBatch, setDoc } from './firebase.js';

const LISTS = ['orders', 'suppliers', 'customers', 'users', 'expiry', 'warehouses', 'sales', 'log', 'settings'];
window.cloudPending = Promise.resolve();
let waiting = 0;
function track(write) {
  waiting++;
  const done = write.catch(e => alert('Not saved to the database: ' + e.message)).finally(() => waiting--);
  window.cloudPending = Promise.all([window.cloudPending, done]);
}
addEventListener('beforeunload', e => { if (waiting) e.preventDefault(); });

async function runPage() {
  for (const old of document.querySelectorAll('script[type="text/later"]')) {
    const s = document.createElement('script');
    if (old.src) { s.src = old.src; await new Promise(r => { s.onload = r; document.body.append(s); }); }
    else { s.textContent = old.textContent; document.body.append(s); }
  }
}

const stop = onAuthStateChanged(auth, async user => {
  stop();
  if (!user) return location.replace('login.html');
  try {
    const root = ['users', user.uid];
    const profile = (await getDoc(doc(db, ...root))).data() || {};
    const session = { email: user.uid, name: profile.name || user.displayName || 'User', workspace: profile.workspace || 'My Store', role: 'Admin' };
    sessionStorage.setItem('stockpro-session', JSON.stringify(session));
    const key = k => `stockpro-${user.uid}-${k}`;

    const products = (await getDocs(collection(db, ...root, 'products'))).docs.map(d => d.data());
    localStorage.setItem(key('products'), JSON.stringify(products));
    const saved = {};
    (await getDocs(collection(db, ...root, 'data'))).forEach(d => saved[d.id] = d.data().json);
    LISTS.forEach(k => saved[k] ? localStorage.setItem(key(k), saved[k]) : localStorage.removeItem(key(k)));

    // One Firestore document per product: create, update and delete
    window.cloudProducts = (before, after) => {
      const batch = writeBatch(db);
      const ref = p => doc(db, ...root, 'products', encodeURIComponent(p.id));
      after.forEach(p => {
        if (JSON.stringify(before.find(x => x.id === p.id)) !== JSON.stringify(p)) batch.set(ref(p), p);
      });
      before.filter(p => !after.some(x => x.id === p.id)).forEach(p => batch.delete(ref(p)));
      track(batch.commit());
    };
    window.cloudList = (k, value) => track(setDoc(doc(db, ...root, 'data', k), { json: JSON.stringify(value) }));

    await runPage();
    document.querySelectorAll('a[href="login.html"]').forEach(a => a.addEventListener('click', async e => {
      e.preventDefault();
      await window.cloudPending;
      await signOut(auth);
      location.href = 'login.html';
    }));
  } catch (e) {
    alert('Could not load your data: ' + e.message);
  }
});
