
(function(){
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const nav=$('#mainNav'), toggle=$('#menuToggle');
 if(toggle) toggle.addEventListener('click',()=>{const open=nav.classList.toggle('mobile-open');toggle.setAttribute('aria-expanded',String(open));});
 const current=(location.pathname.split('/').pop()||'index.html').replace('.html','');
 $$('[data-nav]').forEach(a=>{if(a.dataset.nav===current || (current==='category'&&a.dataset.nav==='categories'))a.classList.add('active');});
 const overlay=$('#appOverlay'), dialog=$('#dialogContent');
 function openDialog(title,body){if(!overlay)return;dialog.innerHTML='<h2 class="dialog-title" id="dialogTitle">'+title+'</h2>'+body;overlay.hidden=false;document.body.style.overflow='hidden';}
 function closeDialog(){if(overlay){overlay.hidden=true;document.body.style.overflow='';}}
 if($('#closeDialog'))$('#closeDialog').addEventListener('click',closeDialog);
 if(overlay)overlay.addEventListener('click',e=>{if(e.target===overlay)closeDialog();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDialog();});
 // Demo catalogue; real listings will later come from Supabase.
 const products=[
  {id:'phone-128',name:'Smartphone — 128GB',category:'electronics',price:650000,location:'Kampala',image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85',description:'128GB storage smartphone. Ask the seller about condition, accessories and availability.'},
  {id:'sofa-modern',name:'Modern Sofa',category:'home',price:850000,location:'Wakiso',image:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=85',description:'Modern living-room sofa. Ask about dimensions, fabric, delivery and condition.'},
  {id:'house-residential',name:'Residential House',category:'property',price:120000000,location:'Mukono',image:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=85',description:'Residential property. Ask for room details, land size, title information and viewing arrangements.'},
  {id:'bicycle-mountain',name:'Mountain Bicycle',category:'vehicles',price:420000,location:'Entebbe',image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=700&q=85',description:'Mountain bicycle. Ask about frame size, gears and condition.'},
  {id:'electrical-install',name:'Electrical Installation',category:'services',price:null,location:'Kampala',image:'https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=700&q=85',description:'Electrical installation service. Final price depends on the work required.'},
  {id:'fashion-style',name:'Everyday Fashion',category:'fashion',price:95000,location:'Kampala',image:'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85',description:'Fashion listing. Ask the seller about available sizes, colours and condition.'}
 ];
 const money=n=>n===null?'Quote on request':'UGX '+n.toLocaleString('en-UG');
 function card(p){return `<article class="listing" tabindex="0" role="link" data-product="${p.id}"><div class="listing-photo"><img src="${p.image}" alt="${p.name}"><button class="fav" type="button" aria-label="Save ${p.name}" data-save="${p.id}">♡</button></div><div class="listing-info"><div class="listing-title">${p.name}</div><div class="price">${money(p.price)}</div><div class="place">📍 ${p.location}</div></div></article>`;}
 function renderProducts(target,items){if(target)target.innerHTML=items.map(card).join('');}
 const listingGrid=$('#listingGrid');
 if(listingGrid){
  const params=new URLSearchParams(location.search), cat=params.get('category')||'', query=params.get('q')||'';
  const filtered=products.filter(p=>(!cat||p.category===cat)&&(!query||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(query.toLowerCase())));
  renderProducts(listingGrid,filtered);
  const form=$('#searchForm'), input=$('#searchInput');
  if(input&&query)input.value=query;
  if(form)form.addEventListener('submit',e=>{e.preventDefault();location.href='category.html?q='+encodeURIComponent(input.value.trim());});
 }
 const categoryGrid=$('#categoryGrid');
 if(categoryGrid){const categories=[['Electronics','electronics','https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'],['Vehicles','vehicles','https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80'],['Fashion','fashion','https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80'],['Property','property','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'],['Agriculture','agriculture','https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80'],['Home & Living','home','https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'],['Beauty','beauty','https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80'],['Services','services','https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80'],['Food','food','https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'],['Equipment','equipment','https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80']];categoryGrid.innerHTML=categories.map(c=>`<a class="category" href="category.html?category=${c[1]}"><img src="${c[2]}" alt="${c[0]}"><strong>${c[0]}</strong></a>`).join('');}
 const catGrid=$('#categoryListings');if(catGrid){const c=new URLSearchParams(location.search).get('category')||'';renderProducts(catGrid,products.filter(p=>!c||p.category===c));const names={electronics:'Electronics',home:'Home & Living',property:'Property',vehicles:'Vehicles',fashion:'Fashion',services:'Services',agriculture:'Agriculture',beauty:'Beauty',food:'Food',equipment:'Equipment'};const h=$('#categoryTitle');if(h)h.textContent=names[c]||'All listings';}
 // Search filters belong only on the results page.
 const resultFilters=$('#resultFilters');
 if(resultFilters){const params=new URLSearchParams(location.search);const cat=params.get('category')||'';$('#filterCategory').value=cat;const apply=()=>{const min=$('#minPrice').value===''?null:Number($('#minPrice').value),max=$('#maxPrice').value===''?null:Number($('#maxPrice').value),sort=$('#sortOrder').value;let items=products.filter(p=>(!$('#filterCategory').value||p.category===$('#filterCategory').value)&&(min===null||p.price!==null&&p.price>=min)&&(max===null||p.price!==null&&p.price<=max));if(sort==='low')items.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));if(sort==='high')items.sort((a,b)=>(b.price??-1)-(a.price??-1));renderProducts(catGrid,items);$('#resultCount').textContent=items.length+' listings';};['filterCategory','minPrice','maxPrice','sortOrder'].forEach(id=>$('#'+id).addEventListener('change',apply));apply();}
 // Saved listings persist in this browser.
 const readSaved=()=>JSON.parse(localStorage.getItem('balmart_saved')||'[]');
 const writeSaved=a=>localStorage.setItem('balmart_saved',JSON.stringify(a));
 document.addEventListener('click',e=>{const save=e.target.closest('[data-save]');if(save){e.preventDefault();e.stopPropagation();let a=readSaved(),id=save.dataset.save;if(a.includes(id))a=a.filter(x=>x!==id);else a.push(id);writeSaved(a);save.textContent=a.includes(id)?'♥':'♡';save.classList.toggle('saved',a.includes(id));return;}const product=e.target.closest('[data-product]');if(product)location.href='product.html?id='+encodeURIComponent(product.dataset.product);});
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-product]')){e.preventDefault();location.href='product.html?id='+encodeURIComponent(e.target.dataset.product);}});
 const savedGrid=$('#savedGrid');if(savedGrid){const ids=readSaved();renderProducts(savedGrid,products.filter(p=>ids.includes(p.id)));if(!ids.length)$('#savedEmpty').hidden=false;}
 const detail=$('#productDetail');if(detail){const id=new URLSearchParams(location.search).get('id'),p=products.find(x=>x.id===id)||products[0];detail.innerHTML=`<div class="product-detail"><img src="${p.image}" alt="${p.name}"><div><h1>${p.name}</h1><p class="price">${money(p.price)}</p><p class="place">📍 ${p.location}</p><p>${p.description}</p><p class="page-intro">Seller details and direct contact will appear when this listing is connected to a verified seller account.</p><button class="cta-button" id="contactSeller">Contact seller</button></div></div>`;$('#contactSeller').addEventListener('click',()=>openDialog('Contact seller','<p class="page-intro">Seller contact and messaging will be enabled when verified seller accounts are connected.</p>'));}
 const contactForm=$('#contactForm');if(contactForm)contactForm.addEventListener('submit',e=>{e.preventDefault();$('#formNote').textContent='Thanks. This demo form is ready for backend connection.';});

 // Replace the illustrative catalogue with approved, live seller listings when available.
 async function loadLiveMarketplaceListings(){
  const client=window.balmartSupabase;
  if(!client)return;
  const {data,error}=await client.from('marketplace_listings')
   .select('id,title,description,category,price,location,contact_phone,image_urls,created_at')
   .eq('status','active').order('created_at',{ascending:false});
  if(error||!Array.isArray(data)||!data.length)return;
  const live=data.map(item=>({
   id:item.id,name:item.title,category:item.category,price:item.price===null?null:Number(item.price),
   location:item.location,image:Array.isArray(item.image_urls)&&item.image_urls[0]?item.image_urls[0]:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
   description:item.description,contact_phone:item.contact_phone,isLive:true
  }));
  products.splice(0,products.length,...live);

  if(listingGrid){
   const params=new URLSearchParams(location.search),cat=params.get('category')||'',query=params.get('q')||'';
   renderProducts(listingGrid,products.filter(p=>(!cat||p.category===cat)&&(!query||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(query.toLowerCase()))));
  }
  if(catGrid){
   const cat=new URLSearchParams(location.search).get('category')||'';
   renderProducts(catGrid,products.filter(p=>!cat||p.category===cat));
   const count=$('#resultCount');if(count)count.textContent=products.filter(p=>!cat||p.category===cat).length+' listings';
  }
  if(resultFilters)$('#filterCategory').dispatchEvent(new Event('change'));
  if(savedGrid){const ids=readSaved();renderProducts(savedGrid,products.filter(p=>ids.includes(p.id)));if(!ids.length)$('#savedEmpty').hidden=false;}
  if(detail){
   const id=new URLSearchParams(location.search).get('id');
   const p=products.find(item=>item.id===id);
   if(p){
    detail.innerHTML=`<div class="product-detail"><img src="${p.image}" alt="${p.name}"><div><h1>${p.name}</h1><p class="price">${money(p.price)}</p><p class="place">📍 ${p.location}</p><p>${p.description}</p><button class="cta-button" id="contactSeller">Contact seller</button></div></div>`;
    $('#contactSeller').addEventListener('click',()=>{
     if(p.contact_phone){
      const phone=p.contact_phone.replace(/[^+0-9]/g,'');
      openDialog('Contact seller','<p class="page-intro">Contact the seller directly about this listing.</p><p><a class="dialog-action" href="tel:'+phone+'">Call seller</a></p><p><a class="dialog-action" target="_blank" rel="noopener" href="https://wa.me/'+phone.replace(/^\+/,'')+'">WhatsApp seller</a></p>');
     }else openDialog('Contact seller','<p class="page-intro">Seller contact details are not available for this listing yet.</p>');
    });
   }
  }
 }
 loadLiveMarketplaceListings();

})();