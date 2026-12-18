const listings=[
{id:'phone-a',title:'Smartphone — 128GB',category:'Electronics',price:'UGX 650,000',location:'Kampala',icon:'▣',image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85',description:'A sample electronics listing. Confirm condition, accessories and availability directly with the seller.'},
{id:'sofa-b',title:'Modern living room sofa',category:'Home',price:'UGX 850,000',location:'Wakiso',icon:'▤',image:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85',description:'A sample furniture listing. Ask the seller about dimensions, material and delivery.'},
{id:'plot-c',title:'Residential plot',category:'Property',price:'Price on request',location:'Mukono',icon:'⌂',image:'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85',description:'A sample property listing. Confirm title, measurements, access and viewing arrangements.'},
{id:'bike-d',title:'Mountain bicycle',category:'Vehicles',price:'UGX 420,000',location:'Entebbe',icon:'◉',image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85',description:'A sample vehicle listing. Confirm specifications and inspect before purchase.'},
{id:'service-e',title:'Electrical installation service',category:'Services',price:'Quote on request',location:'Kampala',icon:'✳',image:'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85',description:'A sample services listing. Discuss service coverage, qualifications and quotation.'},
{id:'produce-f',title:'Fresh maize produce',category:'Agriculture',price:'UGX 1,800/kg',location:'Mityana',icon:'❋',image:'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=85',description:'A sample agriculture listing. Confirm quantity, quality, availability and transport.'}
];
const savedKey='balmart-saved-listings-v1';
function getSaved(){try{return JSON.parse(localStorage.getItem(savedKey)||'[]')}catch(e){return []}}
function isSaved(id){return getSaved().includes(id)}
function card(x){
 return `<article class="listing"><button class="save-listing ${isSaved(x.id)?'is-saved':''}" data-save="${x.id}" aria-label="Save listing">${isSaved(x.id)?'♥':'♡'}</button><div class="listing-art" style="background-image:url('${x.image}')"></div><div class="listing-body"><h3>${x.title}</h3><p>${x.category} · ${x.location}</p><div class="price">${x.price}</div><p><a href="product.html?id=${encodeURIComponent(x.id)}">View details →</a></p></div></article>`;
}
const home=document.querySelector('#home-listings');if(home)home.innerHTML=listings.slice(0,3).map(card).join('');
const grid=document.querySelector('#browse-listings');
if(grid){
 const params=new URLSearchParams(location.search),q=(params.get('q')||'').toLowerCase(),cat=params.get('category')||'';
 function render(){
  const query=(document.querySelector('#search-input')?.value||q).toLowerCase();
  const category=document.querySelector('#category-filter')?.value||cat;
  const loc=(document.querySelector('#location-filter')?.value||'').toLowerCase();
  const results=listings.filter(x=>(!query||(x.title+' '+x.category+' '+x.location).toLowerCase().includes(query))&&(!category||x.category.toLowerCase()===category.toLowerCase())&&(!loc||x.location.toLowerCase().includes(loc)));
  grid.innerHTML=results.length?results.map(card).join(''):'<p class="muted">No sample listings match those filters yet.</p>';
 }
 document.querySelector('#category-filter')&&(document.querySelector('#category-filter').value=cat);
 document.querySelector('#filter-form')?.addEventListener('submit',e=>{e.preventDefault();render()});render();
}
const detail=document.querySelector('#product-detail');
if(detail){
 const id=new URLSearchParams(location.search).get('id'),x=listings.find(v=>v.id===id)||listings[0];
 detail.innerHTML=`<div class="detail-grid"><div class="detail-art" style="background-image:url('${x.image}');background-size:cover;background-position:center;color:transparent">${x.icon}</div><div><span class="eyebrow">${x.category}</span><h1>${x.title}</h1><p class="price">${x.price}</p><p class="muted">${x.location}</p><p>${x.description}</p><p class="notice">This is sample content for layout testing, not a live seller offer.</p><button class="button" data-save="${x.id}">${isSaved(x.id)?'♥ Saved':'♡ Save listing'}</button> <a class="button" href="login.html">Sign in to enquire</a></div></div>`;
}
const savedGrid=document.querySelector('#saved-listings');
if(savedGrid){
 const items=listings.filter(x=>isSaved(x.id));
 savedGrid.innerHTML=items.length?items.map(card).join(''):'<div class="empty-saved"><h3>No saved listings yet</h3><p>Tap the heart on a listing to keep it here for later.</p><a class="button" href="browse.html">Explore listings</a></div>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save]');if(!b)return;
 const id=b.dataset.save,items=getSaved(),next=items.includes(id)?items.filter(v=>v!==id):[...items,id];
 localStorage.setItem(savedKey,JSON.stringify(next));
 const savedPage=document.querySelector('#saved-listings');
 if(savedPage){const data=listings.filter(x=>next.includes(x.id));savedPage.innerHTML=data.length?data.map(card).join(''):'<div class="empty-saved"><h3>No saved listings yet</h3><p>Tap the heart on a listing to keep it here for later.</p><a class="button" href="browse.html">Explore listings</a></div>';}
 else {document.querySelectorAll(`[data-save="${id}"]`).forEach(el=>{el.classList.toggle('is-saved',next.includes(id));el.textContent=el.tagName==='BUTTON'?(el.closest('.listing')?(next.includes(id)?'♥':'♡'):(next.includes(id)?'♥ Saved':'♡ Save listing')):el.textContent;});}
});
/* Seller application wizard retained from the existing Balmart front end. */
const form=document.querySelector('#seller-form');
if(form){
 let step=0;const draftKey='balmart-seller-draft-v1';
 function setStep(n){step=Math.max(0,Math.min(2,n));document.querySelectorAll('.wizard-step').forEach(s=>s.classList.toggle('active',Number(s.dataset.step)===step));document.querySelector('#progress-fill').style.width=((step+1)/3*100)+'%';if(step===2)review();}
 function save(){localStorage.setItem(draftKey,JSON.stringify(Object.fromEntries(new FormData(form).entries())));}
 function restore(){try{const d=JSON.parse(localStorage.getItem(draftKey)||'{}');Object.entries(d).forEach(([k,v])=>{const el=form.elements[k];if(!el)return;if(el.length&&el[0]?.type==='radio'){[...el].forEach(r=>r.checked=r.value===v)}else el.value=v;});}catch(e){}}
 function review(){const d=Object.fromEntries(new FormData(form).entries());document.querySelector('#review-summary').innerHTML=Object.entries({'Seller type':d.sellerType,'Full name':d.fullName,'Phone':d.phone,'Email':d.email||'Not provided','Location':d.location,'Business':d.businessName||'Not applicable','Description':d.description||'Not provided'}).map(([k,v])=>`<div class="review-row"><b>${k}</b><span>${String(v||'—').replace(/[<>]/g,'')}</span></div>`).join('');}
 restore();form.addEventListener('input',save);form.addEventListener('change',()=>{save();document.querySelectorAll('.business-field').forEach(el=>el.classList.toggle('hidden',form.elements.sellerType.value!=='Registered business'));});
 document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{if(step===0&&!form.querySelector('[name=sellerType]:checked')){alert('Please choose an account type.');return;}if(step===1){for(const el of [...form.querySelectorAll('[data-step="1"] [required]')])if(!el.reportValidity())return;}save();setStep(step+1);}));
 document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>{save();setStep(step-1);}));
 document.querySelector('#save-draft')?.addEventListener('click',()=>{save();document.querySelector('#save-message').textContent='Your application draft has been saved on this device. It has not been submitted.';});
 setStep(0);
}
document.querySelector('#login-form')?.addEventListener('submit',e=>{e.preventDefault();document.querySelector('#login-message').textContent='Sign-in is not active yet. Account authentication will be connected after backend setup.';});
/* Shared mobile navigation */
(function addBottomNavigation(){
 if(!document.querySelector('link[data-balmart-upgrade]')){
  const upgrade=document.createElement('link');upgrade.rel='stylesheet';upgrade.href='balmart-upgrade.css';upgrade.dataset.balmartUpgrade='true';document.head.appendChild(upgrade);
 }
 if(document.querySelector('.balmart-bottom-nav'))return;
 const path=location.pathname.split('/').pop()||'index.html';
 const items=[
  ['index.html','Home','<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
  ['saved.html','Saved','<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>'],
  ['sell.html','Sell','<path d="M12 5v14M5 12h14"/>'],
  ['messages.html','Messages','<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>'],
  ['dashboard.html','Profile','<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>']
 ];
 const nav=document.createElement('nav');nav.className='balmart-bottom-nav';nav.setAttribute('aria-label','Main mobile navigation');
 nav.innerHTML=items.map(([href,label,shape])=>{const active=(path===href||(href==='index.html'&&path==='')||(href==='dashboard.html'&&path==='dashboard.html'));const sell=label==='Sell';return `<a href="${href}" class="${active?'active ':''}${sell?'sell-tab':''}"><span class="${sell?'nav-icon':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${shape}</svg></span><span>${label}</span></a>`;}).join('');
 document.body.appendChild(nav);
})();
