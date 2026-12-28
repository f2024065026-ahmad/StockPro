const $=id=>document.getElementById(id), root=$('root');
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(dataKey(k)))??d}catch{return d}};
const put=(k,v)=>{window.cloudList?.(k,v);try{localStorage.setItem(dataKey(k),JSON.stringify(v))}catch{}};
const rs=n=>'Rs. '+Number(n).toLocaleString('en-US');
const today=()=>new Date().toLocaleDateString('en-CA');
const box=(t,h)=>`<section class="box" style="margin-top:16px"><h2>${t}</h2>${h}</section>`;
const table=(h,r)=>`<div style="overflow-x:auto"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}">No records yet.</td></tr>`}</tbody></table></div>`;
const field=([k,l,t])=>`<label>${l}${Array.isArray(t)?`<select name="${k}">${t.map(o=>`<option>${esc(o)}</option>`).join('')}</select>`:`<input name="${k}" type="${t||'text'}" ${t==='number'?'min="1"':''} required>`}</label>`;
const form=(fs,btn)=>`<form class="quick">${fs.map(field).join('')}<button>${btn}</button></form><p id="msg" class="sub" role="alert"></p>`;
const names=()=>loadProducts().map(p=>p.name);
const log=t=>put('log',[[today(),t],...get('log',[])]);

// Simple list pages: [storage key, fields, seed rows]
const LISTS={
 'purchase-orders':['orders',[['no','Order no.'],['supplier','Supplier',get('suppliers',[]).map(s=>s[0])],['amount','Amount (Rs.)','number'],['status','Status',['Pending','Approved','Received']]],[]],
 suppliers:['suppliers',[['name','Name'],['phone','Phone','tel'],['city','City']],[]],
 customers:['customers',[['name','Name'],['phone','Phone','tel'],['city','City']],[]],
 users:['users',[['name','Name'],['email','Email','email'],['role','Role',['Admin','Manager','Staff']]],[]],
 expiry:['expiry',[['product','Product',names()],['batch','Batch no.'],['date','Expiry date','date']],[]],
 warehouse:['warehouses',[['name','Warehouse'],['address','Address'],['manager','Manager']],[['Main Warehouse','Lahore',''],['Secondary Warehouse','Lahore','']]]
};
LISTS['create-purchase-order']=LISTS['purchase-orders'];

function listPage([key,fs,seed]){
 let editing=-1;
 const rows=get(key,seed);
 root.innerHTML=box('Add new',form(fs,'Save'))+box('Records',table([...fs.map(f=>f[1]),''],rows.map((r,i)=>[...r.map(esc),`<button class="link" data-e="${i}">Edit</button> <button class="link" data-i="${i}">Delete</button>`])));
 root.querySelector('form').onsubmit=e=>{e.preventDefault();const v=[...new FormData(e.target).values()].map(x=>x.trim());if(v.some(x=>!x))return $('msg').textContent='Fill in every field.';if(rows.some((r,i)=>i!==editing&&String(r[0]).toLowerCase()===v[0].toLowerCase())&&key!=='expiry')return $('msg').textContent='This record already exists.';if(key==='orders')v[2]=Number(v[2]);if(editing<0)rows.unshift(v);else rows[editing]=v;put(key,rows);log((editing<0?'Added':'Edited')+' record in '+key);listPage([key,fs,seed])};
 root.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{editing=Number(b.dataset.e);const f=root.querySelector('form');fs.forEach(([k],n)=>f.elements[k].value=rows[editing][n]);f.querySelector('button').textContent='Update';f.elements[0].focus()});
 root.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(b.textContent==='Delete')return b.textContent='Confirm delete';rows.splice(b.dataset.i,1);put(key,rows);listPage([key,fs,seed])});
}
function move(name,delta){
 const list=loadProducts(),p=list.find(x=>x.name===name);
 if(!p||p.quantity+delta<0)return false;
 p.quantity+=delta;return saveProducts(list);
}
const PAGES={
 stock(msg=''){
  root.innerHTML=box('Stock in / out',form([['p','Product',names()],['type','Type',['Stock in','Stock out']],['qty','Quantity','number']],'Update stock'))+box('Current stock',table(['Product','SKU','Quantity'],loadProducts().map(p=>[esc(p.name),esc(p.sku),p.quantity])));
  $('msg').textContent=msg;
  root.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),q=Number(f.get('qty'));const ok=move(f.get('p'),f.get('type')==='Stock in'?q:-q);if(ok)log(`${f.get('type')}: ${q} × ${f.get('p')}`);PAGES.stock(ok?'Stock updated.':'Not enough stock.')};
 },
 sales(msg=''){
  const sales=get('sales',[]);
  root.innerHTML=box('New sale',form([['p','Product',names()],['qty','Quantity','number'],['customer','Customer name']],'Complete sale'))+box('Sales history',table(['Date','Customer','Product','Qty','Total'],sales.map(s=>s.map((x,i)=>i===4?rs(x):esc(x)))));
  $('msg').textContent=msg;
  root.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),n=f.get('p'),q=Number(f.get('qty')),p=loadProducts().find(x=>x.name===n);if(!move(n,-q))return PAGES.sales('Not enough stock.');put('sales',[[today(),f.get('customer'),n,q,q*p.price],...sales]);log(`Sold ${q} × ${n}`);PAGES.sales('Sale completed.')};
 },
 barcode(){
  root.innerHTML=box('Find by SKU','<p class="sub">Type the SKU, or scan with a USB barcode scanner.</p>'+form([['sku','SKU / Barcode']],'Search'));
  root.querySelector('input').focus();
  root.querySelector('form').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target).get('sku').trim().toLowerCase(),p=loadProducts().find(x=>x.sku.toLowerCase()===v);$('msg').innerHTML=p?`<a href="product-details.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}: ${p.quantity} in stock, ${rs(p.price)}</a>`:'No product has this SKU.'};
 },
 'low-stock'(){root.innerHTML=box('Items to reorder',table(['Product','Quantity','Minimum',''],loadProducts().filter(p=>p.quantity<=p.min).map(p=>[esc(p.name),p.quantity,p.min,'<a href="create-purchase-order.html">Create order</a>'])))},
 'product-details'(){
  const p=loadProducts().find(x=>x.id===new URLSearchParams(location.search).get('id'));
  root.innerHTML=box(p?esc(p.name):'Product not found',p?table(['Field','Value'],Object.entries(p).map(([k,v])=>[esc(k),esc(v)])):'<p class="sub"><a href="products.html">Back to products</a></p>');
 },
 reports(){
  const l=loadProducts();
  root.innerHTML=box('Summary',table(['Measure','Value'],[['Products',l.length],['Units in stock',l.reduce((a,p)=>a+p.quantity,0)],['Stock value',rs(l.reduce((a,p)=>a+p.quantity*p.price,0))],['Sales recorded',rs(get('sales',[]).reduce((a,s)=>a+s[4],0))]]))+box('Audit log',table(['Date','Activity'],get('log',[]).map(r=>r.map(esc))));
 },
 approvals(){
  const o=get('orders',LISTS['purchase-orders'][2]);
  root.innerHTML=box('Pending purchase orders',table(['Order','Supplier','Amount',''],o.map((r,i)=>[r,i]).filter(([r])=>r[3]==='Pending').map(([r,i])=>[esc(r[0]),esc(r[1]),rs(r[2]),`<button class="link" data-i="${i}">Approve</button>`])));
  root.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{o[b.dataset.i][3]='Approved';put('orders',o);log('Approved '+o[b.dataset.i][0]);PAGES.approvals()});
 },
 'ai-insights'(){root.innerHTML=box('Reorder suggestions','<p class="sub">Based on a simple rule for now (refill to twice the minimum), not an AI model.</p>'+table(['Product','In stock','Suggested order'],loadProducts().filter(p=>p.quantity<=p.min).map(p=>[esc(p.name),p.quantity,p.min*2-p.quantity])))},
 settings(){
  const s=get('settings',['Ahmad Inventory Store','']);
  root.innerHTML=box('Store settings',form([['store','Store name'],['address','Address']],'Save'));
  const f=root.querySelector('form');f.store.value=s[0];f.address.value=s[1];
  f.onsubmit=e=>{e.preventDefault();put('settings',[f.store.value,f.address.value]);$('msg').textContent='Settings saved.'};
 }
};
const page=document.body.dataset.page;
LISTS[page]?listPage(LISTS[page]):PAGES[page]();
