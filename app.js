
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
 // The storefront only displays listings actually published by approved sellers.
 const products=[];
 const demoProducts=[];
 const money=n=>n===null?'Quote on request':'UGX '+n.toLocaleString('en-UG');
 const esc=value=>String(value??'').replace(/[&<>\"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));
 function card(p){const id=esc(p.id),name=esc(p.name),locationText=esc(p.location),image=esc(p.image||''),photo=image?`<img src="${image}" alt="${name}" loading="lazy">`:'<div class="listing-photo-empty" role="img" aria-label="Photo unavailable">Photo unavailable</div>';return `<article class="listing" tabindex="0" role="link" data-product="${id}"><div class="listing-photo">${photo}<button class="fav" type="button" aria-label="Save ${name}" data-save="${id}">♡</button></div><div class="listing-info"><div class="listing-title">${name}</div><div class="price">${money(p.price)}</div><div class="place">📍 ${locationText}</div></div></article>`;}
 function renderProducts(target,items){if(!target)return;target.innerHTML=items.length?items.map(card).join(''):'<p class="empty-state" style="display:block">No live listings here yet. Check back as sellers publish items.</p>';}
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
  const categoryMap={Electronics:'electronics',Home:'home-living','Home & Living':'home-living',Fashion:'fashion',Vehicles:'vehicles',Property:'property',Services:'services',Agriculture:'agriculture',Beauty:'beauty',Food:'food',Equipment:'equipment'};
  const applyBrowseFilters=()=>{
   const q=(search?.value||params.get('q')||'').trim().toLowerCase();
   const selected=pageCategory||(categoryMap[category?.value]||category?.value?.toLowerCase()||params.get('category')||'');
   const place=(district?.value||'').trim().toLowerCase();
   const items=products.filter(p=>(!selected||p.category===selected)&&(!q||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(q))&&(!place||p.location.toLowerCase().includes(place)));
   renderProducts(browseGrid,items);
   if(!items.length)browseGrid.innerHTML='<p class="empty-state" style="display:block">No approved listings match these filters yet. Try another search or category.</p>';
  };
  if(search&&params.get('q'))search.value=params.get('q');
  if(category&&pageCategory)category.value=pageCategory[0].toUpperCase()+pageCategory.slice(1);
  const filterForm=$('#filter-form');
  if(filterForm)filterForm.addEventListener('submit',e=>{e.preventDefault();applyBrowseFilters();});
  else applyBrowseFilters();
 }
 const categoryGrid=$('#categoryGrid');
 if(categoryGrid){const categories=[['Vehicles','vehicles','https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80'],['Electronics','electronics','https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'],['Fashion','fashion','https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80'],['Property','property','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'],['Agriculture','agriculture','https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80'],['Home & Living','home-living','https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'],['Beauty','beauty','https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80'],['Services','services','https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80'],['Food','food','https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'],['Equipment','equipment','https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80']];categoryGrid.innerHTML=categories.map(c=>`<a class="category" href="category.html?category=${c[1]}"><img src="${c[2]}" alt="${c[0]}"><strong>${c[0]}</strong></a>`).join('');}
 const catGrid=$('#categoryListings');if(catGrid){const c=new URLSearchParams(location.search).get('category')||'';renderProducts(catGrid,products.filter(p=>!c||p.category===c));const names={electronics:'Electronics','home-living':'Home & Living',home:'Home & Living',property:'Property',vehicles:'Vehicles',fashion:'Fashion',services:'Services',agriculture:'Agriculture',beauty:'Beauty',food:'Food',equipment:'Equipment'};const h=$('#categoryTitle');if(h)h.textContent=names[c]||'All listings';}
 // Search filters belong only on the results page.
 const resultFilters=$('#resultFilters');
 if(resultFilters){
  const params=new URLSearchParams(location.search),cat=params.get('category')||'';
  const categorySelect=$('#filterCategory'),search=$('#resultsSearch');
  if(categorySelect)categorySelect.value=cat;
  if(search)search.value=params.get('q')||'';
  const apply=()=>{
   const q=(search?.value||'').trim().toLowerCase();
   const min=$('#minPrice').value===''?null:Number($('#minPrice').value),max=$('#maxPrice').value===''?null:Number($('#maxPrice').value),sort=$('#sortOrder').value;
   let items=products.filter(p=>(!categorySelect?.value||p.category===categorySelect.value)&&(!q||(p.name+' '+p.description+' '+p.category+' '+p.location).toLowerCase().includes(q))&&(min===null||p.price!==null&&p.price>=min)&&(max===null||p.price!==null&&p.price<=max));
   if(sort==='low')items.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
   if(sort==='high')items.sort((a,b)=>(b.price??-1)-(a.price??-1));
   renderProducts(catGrid,items);
   if($('#resultCount'))$('#resultCount').textContent=items.length+' listings';
  };
  ['filterCategory','resultsSearch','minPrice','maxPrice','sortOrder'].map(id=>$(id)).filter(Boolean).forEach(el=>el.addEventListener(el.tagName==='INPUT'?'input':'change',apply));
  const clear=$('#clearFilters');
  if(clear)clear.addEventListener('click',()=>{if(categorySelect)categorySelect.value='';if(search)search.value='';$('#minPrice').value='';$('#maxPrice').value='';$('#sortOrder').value='relevance';history.replaceState(null,'',location.pathname);apply();});
  apply();
 }
 // Saved listings persist in this browser.
 const readSaved=()=>JSON.parse(localStorage.getItem('balmart_saved')||'[]');
 const writeSaved=a=>localStorage.setItem('balmart_saved',JSON.stringify(a));
 document.addEventListener('click',e=>{const save=e.target.closest('[data-save]');if(save){e.preventDefault();e.stopPropagation();let a=readSaved(),id=save.dataset.save;if(a.includes(id))a=a.filter(x=>x!==id);else a.push(id);writeSaved(a);save.textContent=a.includes(id)?'♥':'♡';save.classList.toggle('saved',a.includes(id));return;}const product=e.target.closest('[data-product]');if(product)location.href='product.html?id='+encodeURIComponent(product.dataset.product);});
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-product]')){e.preventDefault();location.href='product.html?id='+encodeURIComponent(e.target.dataset.product);}});
 const savedGrid=$('#savedGrid');if(savedGrid){const ids=readSaved();renderProducts(savedGrid,products.filter(p=>ids.includes(p.id)));if(!ids.length)$('#savedEmpty').hidden=false;}
 const detail=$('#productDetail');if(detail){const id=new URLSearchParams(location.search).get('id'),p=products.find(x=>x.id===id);if(p){detail.innerHTML=`<div class="product-detail"><img src="${p.image}" alt="${p.name}"><div><h1>${p.name}</h1><p class="price">${money(p.price)}</p><p class="place">📍 ${p.location}</p><p>${p.description}</p><p class="page-intro">${p.isDemo?'Sample listing for demonstration. This is not a live seller advert.':'Seller details and direct contact will appear when this listing is connected to a verified seller account.'}</p><button class="cta-button" id="contactSeller">Contact seller</button></div></div>`;$('#contactSeller').addEventListener('click',()=>openDialog('Contact seller','<p class="page-intro">Seller contact and messaging will be enabled when verified seller accounts are connected.</p>'));}else if(id&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)){detail.innerHTML='<p class="page-intro">Loading this Balmart listing…</p>';}else{detail.innerHTML='<section class="product-not-found"><h1>Listing unavailable</h1><p>This advert could not be found.</p><a class="cta-button" href="categories.html">Explore listings</a></section>';}}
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
  const v=String(value||'').trim();
  if(v.includes('@')){
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw new Error('Enter a valid email address.');
   return {email:v.toLowerCase()};
  }
  let phone=v.replace(/[^\d+]/g,'');
  if(phone.startsWith('00'))phone='+'+phone.slice(2);
  if(phone.startsWith('0'))phone='+256'+phone.slice(1);
  else if(phone.startsWith('256'))phone='+'+phone;
  else if(phone.startsWith('7'))phone='+256'+phone;
  if(!/^\+2567\d{8}$/.test(phone))throw new Error('Enter a valid Ugandan mobile number, for example 07XXXXXXXX or +2567XXXXXXXX.');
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
   let pendingIdentity=null,pendingClient=null;
   try{
    const client=await getBalmartAuthClient();
    pendingClient=client;
    const identity=normalizeIdentity(v.namedItem('identity').value);
    pendingIdentity=identity;
    const {data,error}=await client.auth.signUp({...identity,password:v.namedItem('password').value,options:{data:{full_name:v.namedItem('full_name').value.trim(),district:v.namedItem('district').value.trim()}}});
    if(error)throw error;
    if(data.session){location.href='profile.html';return;}
    if(identity.phone){
     let otpPanel=document.getElementById('balmart-phone-otp-panel');
     if(!otpPanel){
      otpPanel=document.createElement('section');
      otpPanel.id='balmart-phone-otp-panel';
      otpPanel.className='panel';
      otpPanel.style.marginTop='20px';
      otpPanel.innerHTML='<h2>Verify your phone number</h2><p class="intro">We sent a six-digit verification code by SMS. Enter it below to confirm your Balmart account.</p><form id="balmart-phone-otp-form" class="form-grid"><label class="full" for="balmart-phone-otp">Verification code</label><input class="full" id="balmart-phone-otp" name="token" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" minlength="6" placeholder="Enter 6-digit code" required><button class="button full" type="submit">Verify phone number</button></form><button type="button" id="balmart-resend-phone-otp" class="button secondary" style="margin-top:12px">Resend code</button><p id="balmart-phone-otp-message" class="muted" role="status" aria-live="polite"></p>';
      register.insertAdjacentElement('afterend',otpPanel);
      const otpForm=otpPanel.querySelector('#balmart-phone-otp-form');
      otpForm.addEventListener('submit',async otpEvent=>{
       otpEvent.preventDefault();
       const token=otpForm.elements.namedItem('token').value.trim();
       const otpButton=otpForm.querySelector('button[type="submit"]');
       const otpNote=otpPanel.querySelector('#balmart-phone-otp-message');
       if(!/^[0-9]{6}$/.test(token)){otpNote.textContent='Enter the six-digit code from your SMS.';return;}
       otpButton.disabled=true;otpButton.textContent='Verifying…';otpNote.textContent='Confirming your phone number…';
       try{
        const {data:verified,error:verifyError}=await client.auth.verifyOtp({phone:identity.phone,token,type:'signup'});
        if(verifyError)throw verifyError;
        if(verified.session){showBalmartProfile(verified.session);location.href='profile.html';return;}
        otpNote.textContent='Your phone number is verified. You can now sign in with your phone number and password.';
        otpForm.hidden=true;
        otpPanel.querySelector('#balmart-resend-phone-otp').hidden=true;
       }catch(verifyError){
        otpNote.textContent=verifyError.message||'That code could not be verified. Check it and try again.';
       }finally{otpButton.disabled=false;otpButton.textContent='Verify phone number';}
      });
      otpPanel.querySelector('#balmart-resend-phone-otp').addEventListener('click',async()=>{
       const resend=otpPanel.querySelector('#balmart-resend-phone-otp');
       const otpNote=otpPanel.querySelector('#balmart-phone-otp-message');
       resend.disabled=true;resend.textContent='Sending…';otpNote.textContent='Requesting another verification code…';
       try{
        const {error:resendError}=await client.auth.resend({type:'signup',phone:identity.phone});
        if(resendError)throw resendError;
        otpNote.textContent='A new verification code has been requested. Check your SMS messages.';
       }catch(resendError){otpNote.textContent=resendError.message||'Could not resend the code. Please try again later.';}
       finally{resend.disabled=false;resend.textContent='Resend code';}
      });
     }
     otpPanel.hidden=false;
     otpPanel.scrollIntoView({behavior:'smooth',block:'center'});
     otpPanel.querySelector('#balmart-phone-otp').focus();
     message.textContent='Your account details were submitted. Enter the SMS verification code below to confirm your phone.';
    }else{
     message.textContent='Account created. Check your email for the verification link, then sign in.';
    }
   }catch(err){
    const detail=String(err?.message||'');
    if(pendingIdentity?.phone&&/already registered|already exists|phone not confirmed/i.test(detail)){
     sessionStorage.setItem('balmart_pending_verification',JSON.stringify({...pendingIdentity,display:pendingIdentity.phone}));
     location.href='verify.html';
     return;
     let panel=document.getElementById('balmart-phone-otp-panel');
     if(!panel){
      panel=document.createElement('section');panel.id='balmart-phone-otp-panel';panel.className='panel';panel.style.marginTop='20px';
      panel.innerHTML='<h2>Verify your phone number</h2><p class="intro">Your phone number has an account awaiting verification. Enter the six-digit code sent by SMS, or request a new one.</p><form id="balmart-phone-otp-form" class="form-grid"><label class="full" for="balmart-phone-otp">Verification code</label><input class="full" id="balmart-phone-otp" name="token" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" minlength="6" placeholder="Enter 6-digit code" required><button class="button full" type="submit">Verify phone number</button></form><button type="button" id="balmart-resend-phone-otp" class="button secondary" style="margin-top:12px">Resend code</button><p id="balmart-phone-otp-message" class="muted" role="status" aria-live="polite"></p>';
      register.insertAdjacentElement('afterend',panel);
      const otpForm=panel.querySelector('#balmart-phone-otp-form');
      otpForm.addEventListener('submit',async e=>{
       e.preventDefault();const note=panel.querySelector('#balmart-phone-otp-message'),submit=otpForm.querySelector('button[type="submit"]'),token=otpForm.elements.namedItem('token').value.trim();
       if(!/^[0-9]{6}$/.test(token)){note.textContent='Enter the six-digit code from your SMS.';return;}
       submit.disabled=true;note.textContent='Confirming your phone number…';
       try{const {data,error}=await pendingClient.auth.verifyOtp({phone:pendingIdentity.phone,token,type:'signup'});if(error)throw error;if(data.session){location.href='profile.html';return;}note.textContent='Phone verified. You can now sign in with your phone number and password.';otpForm.hidden=true;panel.querySelector('#balmart-resend-phone-otp').hidden=true;}
       catch(e){note.textContent=e.message||'That code could not be verified. Check it and try again.';}
       finally{submit.disabled=false;}
      });
      panel.querySelector('#balmart-resend-phone-otp').addEventListener('click',async()=>{const b=panel.querySelector('#balmart-resend-phone-otp'),note=panel.querySelector('#balmart-phone-otp-message');b.disabled=true;note.textContent='Requesting a new code…';try{const {error}=await pendingClient.auth.resend({type:'signup',phone:pendingIdentity.phone});if(error)throw error;note.textContent='A new code has been requested. Check your SMS messages.';}catch(e){note.textContent=e.message||'Could not resend the code.';}finally{b.disabled=false;}});
     }
     panel.hidden=false;panel.scrollIntoView({behavior:'smooth',block:'center'});panel.querySelector('#balmart-phone-otp').focus();
     message.textContent='Enter the SMS verification code below to confirm your phone.';
    }else{
     message.textContent=/status code returned from hook:\\s*502/i.test(detail)?'SMS verification could not be sent. Please try again after the SMS service is available.':(detail||'Account creation failed. Please try again.');
    }
   }finally{if(button){button.disabled=false;button.textContent=original;}}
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

 // Load active categories maintained from the Control Centre. The images preserve the approved Balmart category presentation.
 const categoryImageMap={
  vehicles:'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80',
  electronics:'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
  fashion:'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
  property:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
  agriculture:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
  'home-living':'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
  beauty:'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
  services:'https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80',
  food:'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
  equipment:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80'
 };
 async function loadLiveMarketplaceCategories(client){
  const {data,error}=await client.from('marketplace_categories').select('name,slug,sort_order').eq('is_active',true).order('sort_order',{ascending:true});
  if(error){console.warn('Balmart categories could not be loaded:',error.message);return;}
  if(!Array.isArray(data)||!data.length)return;
  const rows=data.filter(x=>x.name&&x.slug);
  const imageFor=slug=>categoryImageMap[slug]||categoryImageMap.equipment;
  if(categoryGrid)categoryGrid.innerHTML=rows.map(x=>'<a class="category" href="category.html?category='+encodeURIComponent(x.slug)+'"><img src="'+imageFor(x.slug)+'" alt="'+esc(x.name)+'" loading="lazy"><strong>'+esc(x.name)+'</strong></a>').join('');
  const populate=(select,label,selected,values)=>{if(!select)return;select.replaceChildren(new Option(label,''),...values.map(x=>new Option(x.name,x.slug)));if(selected&&values.some(x=>x.slug===selected))select.value=selected;};
  const params=new URLSearchParams(location.search);
  populate($('#filterCategory'),'All categories',params.get('category')||'',rows);
  populate($('#category-filter'),'All categories',$('#category-filter')?.value?.toLowerCase()||params.get('category')||'',rows);
  const listingCategory=$('#marketplaceListingForm select[name="category"]');
  populate(listingCategory,'Choose a category',listingCategory?.value||'',rows);
  const businessCategory=$('#sellerApplicationForm select[name="business_category"]');
  if(businessCategory){const old=businessCategory.value;businessCategory.replaceChildren(new Option('Choose a category',''),...rows.map(x=>new Option(x.name,x.name)));if(old)businessCategory.value=old;}
  if(resultFilters)$('#filterCategory')?.dispatchEvent(new Event('change'));
  if(browseGrid)$('#category-filter')?.dispatchEvent(new Event('change'));
  if(catGrid){const active=params.get('category')||'';const found=rows.find(x=>x.slug===active);const heading=$('#categoryTitle');if(found&&heading)heading.textContent=found.name;}
 }
 // Load approved seller listings from Supabase so published products appear in the marketplace.
 async function loadLiveMarketplaceListings(){
  const client=await getBalmartAuthClient();
  await loadLiveMarketplaceCategories(client);
  const {data,error}=await client.from('marketplace_listings')
   .select('id,title,description,category,price,location,contact_phone,image_urls,created_at')
   .eq('status','active').order('created_at',{ascending:false});
  if(error){console.warn('Balmart live listings could not be loaded:',error.message);[$('#listingGrid'),$('#browse-listings'),$('#categoryListings'),$('#savedGrid')].filter(Boolean).forEach(g=>g.innerHTML='<p class="empty-state" style="display:block">We could not load listings. Check your connection and try again.</p>');return;}
  if(!Array.isArray(data))throw new Error('The live listings response was not valid.');
  const live=data.map(item=>({
   id:item.id,name:item.title,category:item.category,
   price:item.price===null?null:Number(item.price),location:item.location,
   image:Array.isArray(item.image_urls)&&item.image_urls[0]?item.image_urls[0]:'',
   description:item.description,contact_phone:item.contact_phone,isLive:true
  }));
  products.splice(0,products.length,...live);

  const params=new URLSearchParams(location.search);
  if(listingGrid){
   const cat=params.get('category')||'',query=params.get('q')||'';
   renderProducts(listingGrid,products.filter(p=>(!cat||p.category===cat)&&(!query||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(query.toLowerCase()))));
  }
  if(catGrid){
   const cat=params.get('category')||'';
   renderProducts(catGrid,products.filter(p=>!cat||p.category===cat));
   const count=$('#resultCount');if(count)count.textContent=products.filter(p=>!cat||p.category===cat).length+' listings';
  }
  if(browseGrid){
   const pageCategory=current==='vehicles'?'vehicles':current==='services'?'services':current==='property'?'property':'';
   const categoryMap={Electronics:'electronics',Home:'home-living','Home & Living':'home-living',Fashion:'fashion',Vehicles:'vehicles',Property:'property',Services:'services',Agriculture:'agriculture',Beauty:'beauty',Food:'food',Equipment:'equipment'};
   const selected=pageCategory||(categoryMap[$('#category-filter')?.value]||$('#category-filter')?.value?.toLowerCase()||params.get('category')||'');
   const q=($('#search-input')?.value||params.get('q')||'').trim().toLowerCase();
   const place=($('#location-filter')?.value||'').trim().toLowerCase();
   const items=products.filter(p=>(!selected||p.category===selected)&&(!q||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(q))&&(!place||p.location.toLowerCase().includes(place)));
   renderProducts(browseGrid,items);
   if(!items.length)browseGrid.innerHTML='<p class="empty-state" style="display:block">No approved listings match these filters yet.</p>';
  }
  if(resultFilters)$('#filterCategory').dispatchEvent(new Event('change'));
  if(savedGrid){
   const ids=readSaved();renderProducts(savedGrid,products.filter(p=>ids.includes(p.id)));
   if(!ids.length)$('#savedEmpty').hidden=false;
  }
  if(detail){
   const id=params.get('id'),p=products.find(item=>item.id===id);
   if(p){
    const safeName=esc(p.name),safeLocation=esc(p.location),safeDescription=esc(p.description);
    detail.innerHTML='<div class="product-detail"><img src="'+esc(p.image)+'" alt="'+safeName+'"><div><h1>'+safeName+'</h1><p class="price">'+money(p.price)+'</p><p class="place">📍 '+safeLocation+'</p><p>'+safeDescription+'</p><button class="cta-button" id="contactSeller">Contact seller</button></div></div>';
    $('#contactSeller').addEventListener('click',()=>{
     if(p.contact_phone){
      const phone=String(p.contact_phone).replace(/[^+0-9]/g,'');
      let whatsapp=phone.replace(/^\+/,'');
      if(whatsapp.startsWith('0'))whatsapp='256'+whatsapp.slice(1);
      else if(!whatsapp.startsWith('256'))whatsapp='256'+whatsapp;
      openDialog('Contact seller','<p class="page-intro">Contact the seller directly about this listing.</p><p><a class="dialog-action" href="tel:'+esc(phone)+'">Call seller</a></p><p><a class="dialog-action" target="_blank" rel="noopener" href="https://wa.me/'+esc(whatsapp)+'">WhatsApp seller</a></p>');
     }else openDialog('Contact seller','<p class="page-intro">Seller contact details are not available for this listing yet.</p>');
    });
   }
  }
 }
 loadLiveMarketplaceListings().catch(error=>console.warn('Balmart marketplace refresh failed:',error));

})();

// Cloudflare production redeployment trigger: no application behaviour changed.
