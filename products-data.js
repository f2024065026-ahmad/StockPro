// Temporary storage in this browser. Replace these two functions with server calls later.
// Each account gets its own data keys in this browser
function dataKey(name) {
  let email = '';
  try { email = JSON.parse(sessionStorage.getItem('stockpro-session')).email; } catch {}
  return 'stockpro-' + email + '-' + name;
}
function loadProducts() {
  try { return JSON.parse(localStorage.getItem(dataKey('products'))) || []; }
  catch { return []; }
}
function saveProducts(list) {
  try { const before = loadProducts(); window.cloudProducts?.(before, list); localStorage.setItem(dataKey('products'), JSON.stringify(list)); return true; }
  catch { return false; }
}
