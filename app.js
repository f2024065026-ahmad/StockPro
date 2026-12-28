// Demo-only login and shared header. Real security needs a server.
(() => {
  const read = (s, k, d) => { try { return JSON.parse(s.getItem('stockpro-' + k)) ?? d; } catch { return d; } };
  const session = read(sessionStorage, 'session', null);
  if (!session) return location.replace('login.html');
  const q = s => document.querySelector(s);
  let saved = null; try { saved = JSON.parse(localStorage.getItem(dataKey('settings'))); } catch {}
  const store = saved?.[0] || session.workspace;
  if (q('.store')) q('.store').textContent = store;
  if (q('.user summary')) {
    q('.av').textContent = session.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const label = q('.user summary span:nth-child(2)');
    label.textContent = session.name;
    label.append(Object.assign(document.createElement('small'), { textContent: session.role }));
  }
  document.querySelector('a[href="login.html"]')?.addEventListener('click', () => sessionStorage.removeItem('stockpro-session'));
  const search = q('header input[type=search]');
  search?.addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'products.html?q=' + encodeURIComponent(search.value.trim()); });
  const term = new URLSearchParams(location.search).get('q');
  if (term && q('#q')) { q('#q').value = term; q('#q').dispatchEvent(new Event('input')); }

  // Live dashboard figures
  const stats = document.querySelectorAll('.stat b');
  if (stats.length) {
    const list = loadProducts(), sales = JSON.parse(localStorage.getItem(dataKey('sales')) || '[]');
    [list.length, list.reduce((a, p) => a + p.quantity, 0), list.filter(p => p.quantity > 0 && p.quantity <= p.min).length,
     list.filter(p => p.quantity <= 0).length, 'Rs. ' + sales.reduce((a, s) => a + s[4], 0).toLocaleString('en-US')]
      .forEach((v, i) => stats[i].textContent = v);
    q('.head h1').textContent = `Welcome back, ${session.name}!`;
    q('.date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const fill = (title, rows) => {
      const ul = [...document.querySelectorAll('.box')].find(b => b.querySelector('h2')?.textContent.startsWith(title))?.querySelector('ul');
      if (!ul) return;
      ul.replaceChildren(...(rows.length ? rows : [['Nothing yet', '']]).slice(0, 3).map(([a, b]) => {
        const li = document.createElement('li'), d = document.createElement('div');
        d.append(Object.assign(document.createElement('b'), { textContent: a }), Object.assign(document.createElement('small'), { textContent: b }));
        li.append(d); return li;
      }));
    };
    fill('Recent Orders', JSON.parse(localStorage.getItem(dataKey('orders')) || '[]').map(o => [o[0], o[1] + ' · ' + o[3]]));
    fill('Recent Activities', JSON.parse(localStorage.getItem(dataKey('log')) || '[]').map(l => [l[1], l[0]]));
    document.querySelectorAll('.grid h2').forEach(h => { if (/Stock (Overview|in)/.test(h.textContent)) h.after(Object.assign(document.createElement('p'), { className: 'sub', textContent: 'Chart shows sample data.' })); });
  }
})();
