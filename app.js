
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
 // Browse, vehicle, service and property pages share the demo catalogue.
 const browseGrid=$('#browse-listings');
 if(browseGrid){
  const params=new URLSearchParams(location.search);
  const pageCategory=current==='vehicles'?'vehicles':current==='services'?'services':current==='property'?'property':'';
  const search=$('#search-input'), category=$('#category-filter'), district=$('#location-filter');
  const categoryMap={Electronics:'electronics',Home:'home',Fashion:'fashion',Vehicles:'vehicles',Property:'property',Services:'services',Agriculture:'agriculture',Equipment:'equipment'};
  const applyBrowseFilters=()=>{
   const q=(search?.value||params.get('q')||'').trim().toLowerCase();
   const selected=pageCategory||(categoryMap[category?.value]||category?.value?.toLowerCase()||params.get('category')||'');
   const place=(district?.value||'').trim().toLowerCase();
   const items=products.filter(p=>(!selected||p.category===selected)&&(!q||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(q))&&(!place||p.location.toLowerCase().includes(place)));
   renderProducts(browseGrid,items);
   if(!items.length)browseGrid.innerHTML='<p class="empty-state" style="display:block">No matching demo listings found. Try another search or category.</p>';
  };
  if(search&&params.get('q'))search.value=params.get('q');
  if(category&&pageCategory)category.value=pageCategory[0].toUpperCase()+pageCategory.slice(1);
  const filterForm=$('#filter-form');
  if(filterForm)filterForm.addEventListener('submit',e=>{e.preventDefault();applyBrowseFilters();});
  else applyBrowseFilters();
 }
 const categoryGrid=$('#categoryGrid');
 if(categoryGrid){const categories=[['Electronics','electronics','https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'],['Home & Living','home','https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'],['Property','property','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'],['Vehicles','vehicles','https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80'],['Fashion','fashion','https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80'],['Services','services','https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80']];categoryGrid.innerHTML=categories.map(c=>`<a class="category" href="category.html?category=${c[1]}"><img src="${c[2]}" alt="${c[0]}"><strong>${c[0]}</strong></a>`).join('');}
 const catGrid=$('#categoryListings');if(catGrid){const c=new URLSearchParams(location.search).get('category')||'';renderProducts(catGrid,products.filter(p=>!c||p.category===c));const names={electronics:'Electronics',home:'Home & Living',property:'Property',vehicles:'Vehicles',fashion:'Fashion',services:'Services'};const h=$('#categoryTitle');if(h)h.textContent=names[c]||'All listings';}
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

 // Shared Balmart customer authentication across all public pages.
 const SUPABASE_URL='https://znliszileyaoydkpvxav.supabase.co';
 const SUPABASE_KEY='sb_publishable_LvtHuAETEhCc22Hcuzbxmw_Hcz6r1fy';
 let authClientPromise=null;
 function loadSupabase(){
  if(window.supabase?.createClient)return Promise.resolve(window.supabase);
  if(window.__balmartSupabaseLoading)return window.__balmartSupabaseLoading;
  window.__balmartSupabaseLoading=new Promise((resolve,reject)=>{
   const sources=[
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4',
    'https://unpkg.com/@supabase/supabase-js@2.57.4'
   ];
   let index=0;
   const loadNext=()=>{
    const script=document.createElement('script');
    script.src=sources[index++];
    script.onload=()=>{
     if(window.supabase?.createClient)resolve(window.supabase);
     else if(index<sources.length)loadNext();
     else reject(new Error('Supabase sign-in service did not initialize.'));
    };
    script.onerror=()=>{
     if(index<sources.length)loadNext();
     else reject(new Error('Could not load the secure sign-in service from either CDN. Check your internet connection and reload.'));
    };
    document.head.appendChild(script);
   };
   loadNext();
  }).catch(error=>{
   window.__balmartSupabaseLoading=null;
   throw error;
  });
  return window.__balmartSupabaseLoading;
 }
 function normalizeIdentity(value){
  const v=value.trim();
  if(v.includes('@'))return {email:v.toLowerCase()};
  let phone=v.replace(/[\s()-]/g,'');
  if(phone.startsWith('0'))phone='+256'+phone.slice(1);
  else if(phone.startsWith('256'))phone='+'+phone;
  else if(phone.startsWith('7'))phone='+256'+phone;
  return {phone};
 }
 function showBalmartProfile(session){
  document.querySelectorAll('.signin').forEach(link=>{
   link.textContent='Sign in / Register';
   link.href='profile.html#profileSignInForm';
   link.hidden=Boolean(session);
  });
  document.querySelectorAll('.profile-link').forEach(link=>{
   link.href='profile.html#account';
   link.setAttribute('aria-label','Profile');
  });
  const form=document.getElementById('profileSignInForm');
  const signed=document.getElementById('profileSignedIn');
  const note=document.getElementById('profileMessage');
  if(!form||!signed)return;
  form.hidden=Boolean(session);
  signed.hidden=!session;
  if(session){
   const user=session.user||{},meta=user.user_metadata||{};
   const name=document.getElementById('profileName');
   const identity=document.getElementById('profileIdentity');
   if(name)name.textContent=meta.full_name||meta.name||'Balmart customer';
   if(identity)identity.textContent=user.email||user.phone||'Signed-in account';
   if(note)note.textContent='You are signed in. Your account will stay available as you move around Balmart.';
  }else if(note){note.textContent='';}
 }
 function getBalmartAuthClient(){
  if(!authClientPromise){
   authClientPromise=loadSupabase().then(supabase=>{
    const client=window.BalmartSupabase||(window.BalmartSupabase=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{
     auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
    }));
    window.BalmartAuth=client;
    return client;
   });
  }
  return authClientPromise;
 }
 const profileForm=document.getElementById('profileSignInForm');
 if(profileForm&&!profileForm.dataset.authBound){
  profileForm.dataset.authBound='true';
  profileForm.addEventListener('submit',async event=>{
   event.preventDefault();
   const button=profileForm.querySelector('button[type="submit"]');
   const note=document.getElementById('profileMessage');
   const original=button?.textContent||'Sign in';
   if(button){button.disabled=true;button.textContent='Signing in…';}
   if(note)note.textContent='Checking your account…';
   try{
    const client=await getBalmartAuthClient();
    const identity=normalizeIdentity(profileForm.elements.namedItem('identity').value);
    const {data,error}=await client.auth.signInWithPassword({...identity,password:profileForm.elements.namedItem('password').value});
    if(error)throw error;
    if(!data.session)throw new Error('Sign-in completed without an active session. Please try again.');
    showBalmartProfile(data.session);
    profileForm.reset();
   }catch(err){
    if(note)note.textContent=err.message||'Sign-in failed. Check your details and try again.';
   }finally{
    if(button){button.disabled=false;button.textContent=original;}
   }
  });
 }
 const signOut=document.getElementById('profileSignOut');
 if(signOut&&!signOut.dataset.authBound){
  signOut.dataset.authBound='true';
  signOut.addEventListener('click',async()=>{
   signOut.disabled=true;
   try{
    const client=await getBalmartAuthClient();
    const {error}=await client.auth.signOut();
    if(error)throw error;
   }catch(err){
    const note=document.getElementById('profileMessage');
    if(note)note.textContent=err.message||'Could not sign out. Please try again.';
   }finally{signOut.disabled=false;}
  });
 }
 const register=document.getElementById('register-form');
 if(register&&!register.dataset.authBound){
  register.dataset.authBound='true';
  register.addEventListener('submit',async event=>{
   event.preventDefault();
   const message=document.getElementById('login-message'),v=register.elements;
   if(v.namedItem('password').value!==v.namedItem('confirm_password').value){message.textContent='Your passwords do not match.';v.namedItem('confirm_password').focus();return;}
   const button=register.querySelector('button[type="submit"]'),original=button?.textContent||'Create account';
   if(button){button.disabled=true;button.textContent='Creating account…';}
   try{
    const client=await getBalmartAuthClient();
    const identity=normalizeIdentity(v.namedItem('identity').value);
    const {data,error}=await client.auth.signUp({...identity,password:v.namedItem('password').value,options:{data:{full_name:v.namedItem('full_name').value.trim(),district:v.namedItem('district').value.trim()}}});
    if(error)throw error;
    if(data.session)location.href='profile.html';
    else message.textContent='Account created. Check your email or phone for the verification link or code, then sign in.';
   }catch(err){message.textContent=err.message||'Account creation failed. Please try again.';}
   finally{if(button){button.disabled=false;button.textContent=original;}}
  });
 }
 let profileAuthClient=null;
 let profileSyncPromise=null;
 async function syncBalmartProfile(){
  if(profileSyncPromise)return profileSyncPromise;
  profileSyncPromise=(async()=>{
   const client=profileAuthClient||await getBalmartAuthClient();
   profileAuthClient=client;
   const {data,error}=await client.auth.getSession();
   if(error)throw error;
   // getSession reads the persisted session. Do not force refresh when it is absent:
   // concurrent refresh calls can rotate tokens and invalidate the user's session.
   showBalmartProfile(data.session||null);
   return data.session||null;
  })();
  try{return await profileSyncPromise;}
  finally{profileSyncPromise=null;}
 }
 async function initBalmartAuth(){
  try{
   const client=await getBalmartAuthClient();
   profileAuthClient=client;
   // One listener per page; Supabase persists the session across Balmart pages.
   client.auth.onAuthStateChange((event,session)=>{
    // INITIAL_SESSION is followed by the authoritative getSession() read below.
    // Ignore its early callback so it cannot briefly reset an already signed-in profile.
    if(event==='INITIAL_SESSION')return;
    showBalmartProfile(session||null);
   });
   await syncBalmartProfile();
  }catch(err){
   const message=document.getElementById('profileMessage')||document.getElementById('login-message');
   if(message)message.textContent=err.message||'Balmart sign-in service is temporarily unavailable. Please reload and try again.';
   console.error('Balmart authentication initialization failed:',err);
  }
 }
 // Only re-read the persisted session on a genuine return to the profile page.
 window.addEventListener('pageshow',event=>{
  if(event.persisted&&document.getElementById('profileSignInForm')){
   syncBalmartProfile().catch(err=>console.error('Balmart profile session check failed:',err));
  }
 });
 initBalmartAuth();

})();

// Cloudflare production redeployment trigger: no application behaviour changed.
