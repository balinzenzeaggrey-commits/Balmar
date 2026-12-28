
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
 const SUPABASE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpubGlzemlsZXlhb3lka3B2eGF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTcxMTQsImV4cCI6MjExMzE5MzExNH0.RWwFfd2qS6Ig0x6aBBmEZJlHjOivaKh-CN3IO3TsxLo';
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
   const signInSide=document.querySelector('.profile-signin-side');
  const signed=document.getElementById('profileSignedIn');
  const note=document.getElementById('profileMessage');
  if(!form||!signed)return;
  form.hidden=Boolean(session);
   if(signInSide)signInSide.hidden=Boolean(session);
  signed.hidden=!session;
  if(session){
   const user=session.user||{},meta=user.user_metadata||{};
   const name=document.getElementById('profileName');
   const identity=document.getElementById('profileIdentity');
   if(name)name.textContent=meta.full_name||meta.name||'Balmart customer';
   if(identity)identity.textContent=user.email||user.phone||'Signed-in account';
   if(note)note.textContent='';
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
 window.BalmartGetAuthClient=getBalmartAuthClient;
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

 // Password recovery: email links and verified-phone SMS codes.
 const forgotForm=document.getElementById('forgotPasswordForm');
 if(forgotForm&&!forgotForm.dataset.authBound){
  forgotForm.dataset.authBound='true';
  forgotForm.addEventListener('submit',async event=>{
   event.preventDefault();
   const email=String(forgotForm.elements.namedItem('email').value||'').trim().toLowerCase();
   const note=document.getElementById('forgotPasswordMessage');
   const button=forgotForm.querySelector('button[type="submit"]');
   const original=button?.textContent||'Send reset link';
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){if(note)note.textContent='Enter a valid email address.';return;}
   if(button){button.disabled=true;button.textContent='Sending…';}
   if(note)note.textContent='Requesting a secure reset link…';
   try{
    const client=await getBalmartAuthClient();
    const redirectTo=new URL('reset-password.html',location.href).href;
    const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo});
    if(error)throw error;
    if(note)note.textContent='If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.';
    forgotForm.reset();
   }catch(err){
    if(note)note.textContent=err.message||'We could not send the reset email. Please try again.';
   }finally{if(button){button.disabled=false;button.textContent=original;}}
  });
 }

 const phoneRequestForm=document.getElementById('phoneRecoveryRequestForm');
 const phoneCompleteForm=document.getElementById('phoneRecoveryCompleteForm');
 if(phoneRequestForm&&!phoneRequestForm.dataset.authBound){
  phoneRequestForm.dataset.authBound='true';
  phoneRequestForm.addEventListener('submit',async event=>{
   event.preventDefault();
   const note=document.getElementById('phoneRecoveryMessage');
   const button=phoneRequestForm.querySelector('button[type="submit"]');
   const original=button?.textContent||'Send SMS code';
   try{
    const identity=normalizeIdentity(phoneRequestForm.elements.namedItem('phone').value);
    if(!identity.phone)throw new Error('Enter a Ugandan mobile number.');
    if(button){button.disabled=true;button.textContent='Sending…';}
    if(note)note.textContent='Requesting a secure SMS code…';
    const client=await getBalmartAuthClient();
    const {data,error}=await client.functions.invoke('balmart-password-recovery',{body:{action:'request',phone:identity.phone}});
    if(error)throw error;
    if(data?.error)throw new Error(data.error);
    phoneCompleteForm.elements.namedItem('phone').value=identity.phone;
    phoneCompleteForm.hidden=false;
    if(note)note.textContent=data?.message||'If a verified Balmart account uses that number, a reset code has been sent.';
   }catch(err){
    if(note)note.textContent=err.message||'We could not send the SMS code. Please try again.';
   }finally{if(button){button.disabled=false;button.textContent=original;}}
  });
 }
 if(phoneCompleteForm&&!phoneCompleteForm.dataset.authBound){
  phoneCompleteForm.dataset.authBound='true';
  phoneCompleteForm.addEventListener('submit',async event=>{
   event.preventDefault();
   const values=phoneCompleteForm.elements;
   const phone=String(values.namedItem('phone').value||'').trim();
   const code=String(values.namedItem('code').value||'').trim();
   const password=String(values.namedItem('password').value||'');
   const confirm=String(values.namedItem('confirm_password').value||'');
   const note=document.getElementById('phoneRecoveryMessage');
   const button=phoneCompleteForm.querySelector('button[type="submit"]');
   const original=button?.textContent||'Change password';
   if(!/^\d{6}$/.test(code)){if(note)note.textContent='Enter the six-digit code sent to your phone.';return;}
   if(password.length<8){if(note)note.textContent='Your password must be at least 8 characters.';return;}
   if(password!==confirm){if(note)note.textContent='Your passwords do not match.';values.namedItem('confirm_password').focus();return;}
   if(button){button.disabled=true;button.textContent='Verifying…';}
   if(note)note.textContent='Verifying your code and updating your password…';
   try{
    const client=await getBalmartAuthClient();
    const {data,error}=await client.functions.invoke('balmart-password-recovery',{body:{action:'verify',phone,code,password}});
    if(error)throw error;
    if(data?.error)throw new Error(data.error);
    if(note)note.textContent=data?.message||'Your password has been changed. You can now sign in.';
    phoneCompleteForm.reset();
    phoneCompleteForm.hidden=true;
    phoneRequestForm.reset();
    setTimeout(()=>{location.href='profile.html';},1800);
   }catch(err){
    if(note)note.textContent=err.message||'We could not verify that code. Request a new code and try again.';
   }finally{if(button){button.disabled=false;button.textContent=original;}}
  });
 }
 // Password recovery completion: only a valid Supabase recovery session can update a password.
 const newPasswordForm=document.getElementById('newPasswordForm');
 if(newPasswordForm&&!newPasswordForm.dataset.authBound){
  newPasswordForm.dataset.authBound='true';
  newPasswordForm.addEventListener('submit',async event=>{
   event.preventDefault();
   const v=newPasswordForm.elements, password=v.namedItem('password').value, confirm=v.namedItem('confirm_password').value;
   const note=document.getElementById('newPasswordMessage'),button=newPasswordForm.querySelector('button[type="submit"]');
   const original=button?.textContent||'Save new password';
   if(password.length<8){if(note)note.textContent='Your password must be at least 8 characters.';return;}
   if(password!==confirm){if(note)note.textContent='Your passwords do not match.';v.namedItem('confirm_password').focus();return;}
   if(button){button.disabled=true;button.textContent='Updating…';}
   if(note)note.textContent='Verifying your recovery session…';
   try{
    const client=await getBalmartAuthClient();
    const {data:{session},error:sessionError}=await client.auth.getSession();
    if(sessionError)throw sessionError;
    if(!session)throw new Error('This reset link is invalid or has expired. Request a new password reset email.');
    const {error}=await client.auth.updateUser({password});
    if(error)throw error;
    await client.auth.signOut();
    if(note)note.textContent='Your password has been changed. You can now sign in with your new password.';
    newPasswordForm.reset();
    setTimeout(()=>{location.href='profile.html';},1800);
   }catch(err){
    if(note)note.textContent=err.message||'Password update failed. Request a new reset link and try again.';
   }finally{if(button){button.disabled=false;button.textContent=original;}}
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
   let identity=null;
   try{
    // Normalize and save the destination BEFORE loading Supabase. If the
    // authentication CDN is unavailable, we can still open the verification
    // screen and explain what failed instead of silently stranding the user.
    identity=normalizeIdentity(v.namedItem('identity').value);
    sessionStorage.setItem('balmart_pending_verification',JSON.stringify({...identity,display:identity.phone||identity.email}));
    sessionStorage.removeItem('balmart_verification_notice');
    const client=await getBalmartAuthClient();
    const {data,error}=await client.auth.signUp({...identity,password:v.namedItem('password').value,options:{data:{full_name:v.namedItem('full_name').value.trim(),district:v.namedItem('district').value.trim()}}});
    if(error)throw error;
    if(data.session&&identity.email){location.href='profile.html';return;}
    const pending={...identity,display:identity.phone||identity.email};
    sessionStorage.setItem('balmart_pending_verification',JSON.stringify(pending));
    location.href='verify.html';
   }catch(err){
    const detail=String(err?.message||'');
    if(identity&&(identity.phone||identity.email)&&/already registered|already exists|phone not confirmed|email not confirmed/i.test(detail)){
     sessionStorage.setItem('balmart_pending_verification',JSON.stringify({...identity,display:identity.phone||identity.email}));
     location.href='verify.html';
     return;
    }
    // Once the contact has been validated and saved, ALWAYS open the
    // verification screen on an authentication/provider/network failure.
    // The notice is explicit: opening the page does not mean an OTP was sent.
    if(identity&&(identity.phone||identity.email)){
     sessionStorage.setItem('balmart_pending_verification',JSON.stringify({...identity,display:identity.phone||identity.email}));
     sessionStorage.setItem('balmart_verification_notice',
      'Balmart could not confirm account creation or OTP delivery. You can still try Resend code. Technical detail: '+(detail||'Unknown authentication error'));
     location.href='verify.html';
     return;
    }
    sessionStorage.removeItem('balmart_pending_verification');
    sessionStorage.removeItem('balmart_verification_notice');
    message.textContent=detail||'Account creation failed. Please check your details and try again.';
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
