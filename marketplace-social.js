(function(){
'use strict';
const $=id=>document.getElementById(id);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n==null?'Quote on request':'UGX '+Number(n).toLocaleString('en-UG');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function getClient(){
 for(let i=0;i<60;i++){
  const c=window.BalmartSupabase||window.BalmartAuth;
  if(c)return c;
  await wait(150);
 }
 throw new Error('Balmart account service did not load. Refresh and try again.');
}
function visitorKey(){
 try{let k=sessionStorage.getItem('balmart_view_session');if(!k){k=crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2);sessionStorage.setItem('balmart_view_session',k)}return k}
 catch{return String(Date.now())+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)}
}
function imageViewer(src){
 const layer=document.createElement('div');layer.className='balmart-image-lightbox';layer.innerHTML='<button type="button" aria-label="Close image">×</button><img alt="Expanded listing photo">';
 layer.querySelector('img').src=src;layer.addEventListener('click',e=>{if(e.target===layer||e.target.tagName==='BUTTON')layer.remove()});
 document.body.append(layer);const key=e=>{if(e.key==='Escape'){layer.remove();document.removeEventListener('keydown',key)}};document.addEventListener('keydown',key);
}
async function cataloguePage(client){
 const grids=[$('listingGrid'),$('browse-listings'),$('categoryListings'),$('savedGrid')].filter(Boolean);
 if(!grids.length)return;
 const {data,error}=await client.from('marketplace_listings').select('id,title,description,category,price,location,image_urls,created_at').eq('status','active').order('created_at',{ascending:false}).limit(200);
 if(error){grids.forEach(g=>g.innerHTML='<p class="empty-state">Unable to load live listings. Please refresh.</p>');throw error}
 const items=data||[];
 // Keep the approved demo catalogue visible until the first real seller listing is published.
 // The base app already renders these cards; do not replace them with an empty state.
 if(!items.length)return;
 let savedIds=[];try{savedIds=JSON.parse(localStorage.getItem('balmart_saved')||'[]')}catch{}
 const card=p=>{
  const photo=Array.isArray(p.image_urls)?p.image_urls[0]:'';const saved=savedIds.includes(p.id);
  return '<article class="listing" tabindex="0" role="link" data-product="'+esc(p.id)+'"><div class="listing-photo"><img src="'+esc(photo||'')+'" alt="'+esc(p.title)+'" loading="lazy"><button class="fav'+(saved?' saved':'')+'" type="button" aria-label="Save '+esc(p.title)+'" data-save="'+esc(p.id)+'">'+(saved?'♥':'♡')+'</button></div><div class="listing-info"><div class="listing-title">'+esc(p.title)+'</div><div class="price">'+money(p.price)+'</div><div class="place">📍 '+esc(p.location)+'</div></div></article>';
 };
 const show=(grid,rows)=>{grid.innerHTML=rows.length?rows.map(card).join(''):'<p class="empty-state" style="display:block">No live listings here yet. Check back soon as sellers add products.</p>'};
 const params=new URLSearchParams(location.search);
 const page=location.pathname.split('/').pop()||'index.html';
 const pageCategory=page==='vehicles.html'?'vehicles':page==='services.html'?'services':page==='property.html'?'property':'';
 const listingGrid=$('listingGrid');
 if(listingGrid){
  const cat=params.get('category')||'',q=(params.get('q')||'').toLowerCase();
  show(listingGrid,items.filter(p=>(!cat||p.category===cat)&&(!q||(p.title+' '+p.description+' '+p.category).toLowerCase().includes(q))));
  const form=$('searchForm'),input=$('searchInput');
  if(form&&!form.dataset.liveBound){form.dataset.liveBound='1';form.addEventListener('submit',e=>{e.preventDefault();location.href='category.html?q='+encodeURIComponent(input?.value.trim()||'')})}
 }
 const browse=$('browse-listings');
 if(browse){
  const search=$('search-input'),category=$('category-filter'),district=$('location-filter');
  const apply=()=>{const q=(search?.value||params.get('q')||'').trim().toLowerCase();const cat=pageCategory||(category?.value||params.get('category')||'').toLowerCase();const place=(district?.value||'').trim().toLowerCase();show(browse,items.filter(p=>(!cat||p.category===cat)&&(!q||(p.title+' '+p.description+' '+p.category).toLowerCase().includes(q))&&(!place||String(p.location||'').toLowerCase().includes(place))))};
  const form=$('filter-form');if(form&&!form.dataset.liveBound){form.dataset.liveBound='1';form.addEventListener('submit',e=>{e.preventDefault();apply()})}
  [search,category,district].filter(Boolean).forEach(el=>el.addEventListener('change',apply));apply();
 }
 const categoryGrid=$('categoryListings');
 if(categoryGrid){
  const cat=params.get('category')||'';
  const apply=()=>{
   let rows=items.filter(p=>!cat||p.category===cat);
   const filter=$('filterCategory'),min=$('minPrice'),max=$('maxPrice'),sort=$('sortOrder');
   if(filter&&filter.value)rows=rows.filter(p=>p.category===filter.value);
   if(min&&min.value!=='')rows=rows.filter(p=>p.price!=null&&Number(p.price)>=Number(min.value));
   if(max&&max.value!=='')rows=rows.filter(p=>p.price!=null&&Number(p.price)<=Number(max.value));
   if(sort?.value==='low')rows.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
   if(sort?.value==='high')rows.sort((a,b)=>(b.price??-1)-(a.price??-1));
   show(categoryGrid,rows);
   if($('resultCount'))$('resultCount').textContent=rows.length+' listings';
  };
  ['filterCategory','minPrice','maxPrice','sortOrder'].map($).filter(Boolean).forEach(el=>el.addEventListener('change',apply));apply();
 }

 const savedGrid=$('savedGrid');
 if(savedGrid){
  let ids=[];try{ids=JSON.parse(localStorage.getItem('balmart_saved')||'[]')}catch{}
  const rows=items.filter(p=>ids.includes(p.id));
  const empty=$('savedEmpty');
  if(rows.length){show(savedGrid,rows);if(empty)empty.hidden=true}
  else{savedGrid.innerHTML='';if(empty){empty.hidden=false;empty.textContent=ids.length?'Your saved listings are not currently available.':'You have not saved any listings yet. Explore Balmart and tap the heart to save an item.'}}
  document.addEventListener('click',e=>{
   const save=e.target.closest('[data-save]');if(!save||!save.closest('#savedGrid'))return;
   window.setTimeout(()=>{
    let current=[];try{current=JSON.parse(localStorage.getItem('balmart_saved')||'[]')}catch{}
    if(!current.includes(save.dataset.save)){save.closest('[data-product]')?.remove();if(!savedGrid.querySelector('[data-product]')&&empty)empty.hidden=false}
   },0);
  });
 }
}
async function productPage(client){
 const root=$('productDetail');if(!root)return;
 const id=new URLSearchParams(location.search).get('id');if(!uuid.test(id||''))return;
 root.innerHTML='<p class="page-intro">Loading this Balmart listing…</p>';
 const {data:listing,error}=await client.from('marketplace_listings').select('id,seller_id,title,description,category,price,location,contact_phone,image_urls,created_at').eq('id',id).eq('status','active').maybeSingle();
 if(error)throw error;
 if(!listing){root.innerHTML='<section class="product-not-found"><h1>Listing unavailable</h1><p>This advert may have been closed or removed.</p><a class="cta-button" href="categories.html">Explore other listings</a></section>';return}
 const imgs=Array.isArray(listing.image_urls)?listing.image_urls.filter(Boolean):[];
 const {data:profile}=await client.from('marketplace_profiles').select('display_name,avatar_url').eq('user_id',listing.seller_id).maybeSingle();
 const {data:{user}}=await client.auth.getUser();
 client.rpc('record_balmart_listing_view',{p_listing_id:listing.id,p_visitor_key:user?null:visitorKey()}).then(()=>{}).catch(()=>{});
 const sellerName=profile?.display_name||'Balmart seller';
 root.innerHTML=
 '<div class="balmart-product-detail">'+
 '<div class="balmart-gallery-wrap"><div class="balmart-gallery" id="balmartGallery"><div class="balmart-gallery-track" id="balmartGalleryTrack">'+
 (imgs.length?imgs.map((src,i)=>'<button class="balmart-gallery-slide" type="button" data-image="'+i+'" aria-label="Enlarge photo '+(i+1)+'"><img src="'+esc(src)+'" alt="'+esc(listing.title)+' photo '+(i+1)+'" loading="'+(i?'lazy':'eager')+'"></button>').join(''):'<div class="balmart-gallery-empty">No photos available</div>')+
 '</div><button type="button" class="balmart-gallery-arrow prev" id="galleryPrev" aria-label="Previous photo">‹</button><button type="button" class="balmart-gallery-arrow next" id="galleryNext" aria-label="Next photo">›</button><span class="balmart-gallery-count" id="galleryCount">1 / '+Math.max(imgs.length,1)+'</span></div><div class="balmart-gallery-dots" id="galleryDots">'+imgs.map((_,i)=>'<button type="button" data-dot="'+i+'" aria-label="Show photo '+(i+1)+'" class="'+(i?'':'active')+'"></button>').join('')+'</div></div>'+
 '<section class="balmart-product-info"><p class="profile-eyebrow">'+esc(listing.category||'Marketplace listing')+'</p><h1>'+esc(listing.title)+'</h1><p class="balmart-product-price">'+money(listing.price)+'</p><p class="balmart-product-location">📍 '+esc(listing.location)+'</p><div class="balmart-product-description">'+esc(listing.description).replace(/\n/g,'<br>')+'</div><div class="balmart-seller-card"><div class="balmart-seller-avatar">'+(profile?.avatar_url?'<img src="'+esc(profile.avatar_url)+'" alt="">':esc(sellerName.charAt(0).toUpperCase()))+'</div><div><strong>'+esc(sellerName)+'</strong><small>Balmart seller</small></div></div><div class="balmart-product-actions"><button class="cta-button" id="messageSeller" type="button">Message seller</button>'+(user&&user.id===listing.seller_id?'<a class="profile-secondary-button" href="manage-listing.html?id='+encodeURIComponent(listing.id)+'">Manage your listing</a>':'')+'</div><p class="balmart-contact-note">Keep your conversations and buying questions safely inside Balmart.</p></section></div>';
 const track=$('balmartGalleryTrack'),gallery=$('balmartGallery');let current=0;
 function setIndex(i){if(!imgs.length)return;current=(i+imgs.length)%imgs.length;track.scrollTo({left:current*track.clientWidth,behavior:'smooth'});$('galleryCount').textContent=(current+1)+' / '+imgs.length;document.querySelectorAll('[data-dot]').forEach((b,j)=>b.classList.toggle('active',j===current))}
 $('galleryPrev').addEventListener('click',()=>setIndex(current-1));$('galleryNext').addEventListener('click',()=>setIndex(current+1));
 document.querySelectorAll('[data-dot]').forEach(b=>b.addEventListener('click',()=>setIndex(Number(b.dataset.dot))));
 track.addEventListener('scroll',()=>{if(!track.clientWidth)return;const i=Math.round(track.scrollLeft/track.clientWidth);if(i!==current){current=i;$('galleryCount').textContent=(current+1)+' / '+imgs.length;document.querySelectorAll('[data-dot]').forEach((b,j)=>b.classList.toggle('active',j===current))}});
 track.querySelectorAll('[data-image]').forEach(b=>b.addEventListener('click',()=>imageViewer(imgs[Number(b.dataset.image)])));
 $('messageSeller').addEventListener('click',async()=>{
  try{
   const {data:{user:me},error:userError}=await client.auth.getUser();if(userError)throw userError;
   if(!me){location.href='profile.html#profileSignInForm';return}
   if(me.id===listing.seller_id){location.href='manage-listing.html?id='+encodeURIComponent(listing.id);return}
   const {data:existing,error:findError}=await client.from('marketplace_conversations').select('id,status').eq('listing_id',listing.id).eq('buyer_id',me.id).eq('seller_id',listing.seller_id).maybeSingle();
   if(findError)throw findError;
   let conversation=existing;
   if(!conversation){
    const {error:insertError}=await client.from('marketplace_conversations').insert({listing_id:listing.id,buyer_id:me.id,seller_id:listing.seller_id,status:'open'});
    if(insertError&&insertError.code!=='23505')throw insertError;
    const {data:created,error:createdError}=await client.from('marketplace_conversations').select('id,status').eq('listing_id',listing.id).eq('buyer_id',me.id).eq('seller_id',listing.seller_id).single();
    if(createdError)throw createdError;conversation=created;
   }
   location.href='messages.html?conversation='+encodeURIComponent(conversation.id);
  }catch(e){alert(e.message||'Unable to start this conversation. Please try again.')}
 });
}
async function messagesPage(client){
 const app=$('balmartMessagesApp');if(!app)return;
 const {data:{user},error:userError}=await client.auth.getUser();if(userError)throw userError;
 if(!user){app.innerHTML='<div class="balmart-chat-empty"><h2>Sign in to view your messages</h2><p>Your private conversations are available after you sign in.</p><a class="cta-button" href="profile.html#profileSignInForm">Sign in</a></div>';return}
 let inbox=[],selected=new URLSearchParams(location.search).get('conversation')||'',busy=false,renderedMessageKey=null;
 app.innerHTML='<div class="balmart-chat-layout"><aside class="balmart-chat-sidebar"><h2>Your conversations</h2><div id="balmartChatList" class="balmart-chat-list">Loading conversations…</div></aside><section class="balmart-chat-main" id="balmartChatMain"><div class="balmart-chat-empty">Choose a conversation to start messaging.</div></section></div>';
 const list=$('balmartChatList'),main=$('balmartChatMain');
 async function refreshInbox(){
  const {data,error}=await client.rpc('get_balmart_chat_inbox');if(error)throw error;
  inbox=Array.isArray(data)?data:[];
  list.replaceChildren();
  if(!inbox.length){list.innerHTML='<div class="balmart-chat-empty"><p>No conversations yet.</p><a href="categories.html">Explore listings</a></div>';return}
  inbox.forEach(c=>{
   const b=document.createElement('button');b.type='button';b.className='balmart-chat-list-item'+(c.id===selected?' active':'');
   const avatar=c.other_avatar_url?'<img src="'+esc(c.other_avatar_url)+'" alt="">':esc((c.other_display_name||'B').charAt(0).toUpperCase());
   b.dataset.id=c.id;b.innerHTML='<span class="balmart-chat-avatar">'+avatar+'</span><span class="balmart-chat-list-copy"><strong>'+esc(c.other_display_name)+'</strong><small>'+esc(c.listing_title||'Balmart listing')+'</small><span>'+esc(c.last_message||'Start a conversation')+'</span></span>'+(Number(c.unread_count)>0?'<b class="balmart-unread">'+Number(c.unread_count)+'</b>':'');
   b.addEventListener('click',()=>{selected=c.id;history.replaceState(null,'','messages.html?conversation='+encodeURIComponent(selected));renderListActive();loadConversation()});list.append(b);
  });
 }
 function renderListActive(){list.querySelectorAll('.balmart-chat-list-item').forEach(b=>b.classList.toggle('active',b.dataset.id===selected));}
 async function loadConversation(){
  const c=inbox.find(x=>x.id===selected);if(!c){main.innerHTML='<div class="balmart-chat-empty">Choose a conversation to start messaging.</div>';return}
  app.querySelector('.balmart-chat-layout')?.classList.add('has-selected-conversation');
  main.innerHTML='<header class="balmart-chat-head"><div><h2>'+esc(c.other_display_name)+'</h2><small>About: '+esc(c.listing_title)+'</small></div><div class="balmart-chat-head-actions"><span class="balmart-chat-status">'+esc(c.status)+'</span><button type="button" class="profile-secondary-button" id="balmartBlockUser">'+(c.blocked_by_me?'Unblock user':'Block user')+'</button><button type="button" class="profile-secondary-button" id="balmartReportUser">Report</button></div></header><div class="balmart-chat-thread" id="balmartChatThread">Loading messages…</div><form id="balmartChatForm" class="balmart-chat-compose"><textarea name="body" rows="2" maxlength="4000" placeholder="Write a message…" aria-label="Message"></textarea><label class="balmart-chat-attach">＋ Photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp" hidden></label><button type="submit" class="cta-button">Send</button></form>';
  const backButton=document.createElement('button');backButton.type='button';backButton.className='balmart-chat-back profile-secondary-button';backButton.textContent='← Conversations';backButton.addEventListener('click',()=>{selected='';history.replaceState(null,'','messages.html');app.querySelector('.balmart-chat-layout')?.classList.remove('has-selected-conversation');main.innerHTML='<div class="balmart-chat-empty">Choose a conversation to start messaging.</div>';renderListActive()});main.querySelector('.balmart-chat-head')?.prepend(backButton);
  renderedMessageKey=null;
  $('balmartBlockUser').disabled=Boolean(c.blocked_me);
  $('balmartBlockUser').addEventListener('click',async()=>{
   try{
    if(c.blocked_by_me){const {error}=await client.from('marketplace_user_blocks').delete().eq('blocker_id',user.id).eq('blocked_user_id',c.other_user_id);if(error)throw error}
    else{if(!confirm('Block this person? They will no longer be able to message you.'))return;const {error}=await client.from('marketplace_user_blocks').insert({blocker_id:user.id,blocked_user_id:c.other_user_id});if(error&&error.code!=='23505')throw error}
    await refreshInbox();await loadConversation();
   }catch(err){alert(err.message||'Unable to update your block list.')}
  });
  $('balmartReportUser').addEventListener('click',async()=>{
   const details=prompt('Tell Balmart why you are reporting this person (at least 10 characters).');if(!details)return;
   if(details.trim().length<10){alert('Please provide at least 10 characters.');return}
   try{const {error}=await client.from('marketplace_user_reports').insert({reporter_id:user.id,reported_user_id:c.other_user_id,conversation_id:c.id,reason:'safety_concern',details:details.trim()});if(error)throw error;alert('Your report has been sent to Balmart for review.')}
   catch(err){alert(err.message||'Unable to submit your report.')}
  });
  if(c.blocked_by_me||c.blocked_me){const notice=document.createElement('p');notice.className='balmart-block-notice';notice.textContent=c.blocked_by_me?'You blocked this person. Unblock them to resume messaging.':'This person has blocked you. You cannot send messages.';main.insertBefore(notice,main.querySelector('.balmart-chat-compose'));main.querySelector('.balmart-chat-compose').hidden=true}
  if(c.status==='pending'&&c.viewer_role==='buyer'&&!c.blocked_by_me&&!c.blocked_me){
   const actions=document.createElement('div');actions.className='balmart-message-request';actions.innerHTML='<p>This seller would like to contact you about a listing you viewed. Accept the request to reply.</p><button type="button" class="cta-button" id="acceptRequest">Accept request</button><button type="button" class="profile-secondary-button" id="declineRequest">Decline</button>';
   main.insertBefore(actions,main.querySelector('.balmart-chat-compose'));
   $('acceptRequest').onclick=()=>changeRequest('open');$('declineRequest').onclick=()=>changeRequest('declined');
   main.querySelector('.balmart-chat-compose').hidden=true;
  }
  if(c.status==='declined'||c.status==='closed'||c.blocked_by_me||c.blocked_me)main.querySelector('.balmart-chat-compose').hidden=true;
  await loadMessages();
  const form=$('balmartChatForm');
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(busy)return;
   const body=form.elements.body.value.trim(),file=form.elements.image.files[0];
   if(!body&&!file)return;
   if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>6*1024*1024)){alert('Choose a JPG, PNG or WebP image no larger than 6 MB.');return}
   busy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Sending…';
   try{
    let path=null;
    if(file){const safe=file.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-');path=c.id+'/'+user.id+'/'+(crypto.randomUUID?crypto.randomUUID():Date.now())+'-'+safe;const {error:uploadError}=await client.storage.from('balmart-chat-images').upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError}
    const {error:sendError}=await client.from('marketplace_messages').insert({conversation_id:c.id,sender_id:user.id,body,image_path:path});
    if(sendError){if(path)await client.storage.from('balmart-chat-images').remove([path]);throw sendError}
    form.reset();await loadMessages();await refreshInbox();
   }catch(err){alert(err.message||'Your message could not be sent.')}
   finally{busy=false;button.disabled=false;button.textContent='Send'}
  });
 }
 async function changeRequest(status){
  const {error}=await client.from('marketplace_conversations').update({status}).eq('id',selected);if(error){alert(error.message);return}
  await refreshInbox();await loadConversation();
 }
 async function loadMessages(){
  const thread=$('balmartChatThread');if(!thread)return;
  const {data,error}=await client.from('marketplace_messages').select('id,sender_id,body,image_path,created_at,read_at').eq('conversation_id',selected).order('created_at',{ascending:true});
  if(error){thread.textContent='Unable to load messages: '+error.message;return}
  const signature=(data||[]).map(m=>m.id).join('|');
  if(renderedMessageKey===signature)return;
  const unread=(data||[]).filter(m=>m.sender_id!==user.id&&!m.read_at).map(m=>m.id);
  let readFailed=false;
  if(unread.length){const {error:readError}=await client.from('marketplace_messages').update({read_at:new Date().toISOString()}).in('id',unread);readFailed=Boolean(readError)}
  renderedMessageKey=readFailed?null:signature;
  const ids=[...new Set((data||[]).map(m=>m.sender_id))];
  const {data:profiles}=ids.length?await client.from('marketplace_profiles').select('user_id,display_name,avatar_url').in('user_id',ids):{data:[]};
  const names=new Map((profiles||[]).map(p=>[p.user_id,p.display_name]));
  thread.replaceChildren();
  if(!data?.length){thread.innerHTML='<p class="balmart-chat-empty">Say hello and ask about this listing.</p>';return}
  for(const m of data){
   const bubble=document.createElement('article');bubble.className='balmart-message-bubble'+(m.sender_id===user.id?' mine':'');
   const who=m.sender_id===user.id?'You':(names.get(m.sender_id)||'Balmart member');
   bubble.innerHTML='<small>'+esc(who)+' · '+new Date(m.created_at).toLocaleString()+'</small>'+(m.body?'<p>'+esc(m.body).replace(/\n/g,'<br>')+'</p>':'');
   if(m.image_path){const {data:signed}=await client.storage.from('balmart-chat-images').createSignedUrl(m.image_path,3600);if(signed?.signedUrl){const img=document.createElement('img');img.src=signed.signedUrl;img.alt='Shared photo';img.className='balmart-chat-photo';bubble.append(img)}}
   thread.append(bubble);
  }
  thread.scrollTop=thread.scrollHeight;
 }
 await refreshInbox();
 if(!selected&&inbox.length)selected=inbox[0].id;
 if(selected){history.replaceState(null,'','messages.html?conversation='+encodeURIComponent(selected));await refreshInbox();await loadConversation()}
 window.setInterval(async()=>{if(document.hidden)return;try{await refreshInbox();if(selected)await loadMessages()}catch(e){console.warn('Balmart chat refresh failed',e)}},5000);
}
async function listingInsights(client){
 const root=$('listingInsights');if(!root)return;
 const id=new URLSearchParams(location.search).get('id');if(!uuid.test(id||''))return;
 const {data:{user}}=await client.auth.getUser();if(!user)return;
 const {data,error}=await client.rpc('get_balmart_listing_insights',{p_listing_id:id});
 if(error){root.innerHTML='<p class="seller-status error">Unable to load listing insights: '+esc(error.message)+'</p>';return}
 root.innerHTML='<div class="balmart-insight-stats"><div><strong>'+Number(data.total_views||0).toLocaleString()+'</strong><span>Total views</span></div><div><strong>'+Number(data.unique_visitors||0).toLocaleString()+'</strong><span>Unique visitors</span></div></div><h3>People who chose to be visible</h3><p class="profile-muted">Only registered viewers who opted in appear here. Other visits are included in the counts anonymously.</p><div id="balmartListingViewers" class="balmart-viewer-list"></div>';
 const target=$('balmartListingViewers'),people=Array.isArray(data.visible_viewers)?data.visible_viewers:[];
 if(!people.length){target.innerHTML='<p class="balmart-chat-empty">No identifiable viewers yet. Viewers who prefer privacy remain anonymous.</p>';return}
 people.forEach(person=>{
  const row=document.createElement('article');row.className='balmart-viewer-row';
  row.innerHTML='<div class="balmart-viewer-person">'+(person.avatar_url?'<img src="'+esc(person.avatar_url)+'" alt="">':'<span>'+esc((person.display_name||'B').charAt(0).toUpperCase())+'</span>')+'<div><strong>'+esc(person.display_name)+'</strong><small>Viewed '+new Date(person.viewed_at).toLocaleString()+'</small></div></div><button type="button" class="profile-secondary-button">Message</button>';
  row.querySelector('button').addEventListener('click',async()=>{
   try{
    const {data:existing,error:findError}=await client.from('marketplace_conversations').select('id').eq('listing_id',id).eq('buyer_id',person.user_id).eq('seller_id',user.id).maybeSingle();
    if(findError)throw findError;let conv=existing;
    if(!conv){const {error:insertError}=await client.from('marketplace_conversations').insert({listing_id:id,buyer_id:person.user_id,seller_id:user.id,status:'pending'});if(insertError&&insertError.code!=='23505')throw insertError;const {data:created,error:createdError}=await client.from('marketplace_conversations').select('id').eq('listing_id',id).eq('buyer_id',person.user_id).eq('seller_id',user.id).single();if(createdError)throw createdError;conv=created}
    location.href='messages.html?conversation='+encodeURIComponent(conv.id);
   }catch(e){alert(e.message||'Unable to contact this viewer.')}
  });target.append(row);
 });
}
async function refreshMessageBadge(client){
 const links=document.querySelectorAll('[data-nav="messages"],.mobile-nav a[href="messages.html"]');if(!links.length)return;
 try{
  const {data:{user}}=await client.auth.getUser();if(!user){links.forEach(a=>a.querySelector('.balmart-nav-unread')?.remove());return}
  const {data,error}=await client.rpc('get_balmart_chat_inbox');if(error)throw error;
  const count=(Array.isArray(data)?data:[]).reduce((sum,row)=>sum+Number(row.unread_count||0),0);
  links.forEach(a=>{let badge=a.querySelector('.balmart-nav-unread');if(count>0){if(!badge){badge=document.createElement('span');badge.className='balmart-nav-unread';a.append(badge)}badge.textContent=count>99?'99+':String(count);a.setAttribute('aria-label','Messages, '+count+' unread')}else{badge?.remove();a.setAttribute('aria-label','Messages')}});
 }catch(e){console.warn('Balmart message badge could not refresh',e)}
}
async function start(){
 const client=await getClient();
 const tasks=await Promise.allSettled([cataloguePage(client),productPage(client),messagesPage(client),listingInsights(client),refreshMessageBadge(client)]);
 tasks.forEach((result,index)=>{if(result.status==='rejected')console.error('Balmart feature '+index+' failed:',result.reason)});
 const app=$('balmartMessagesApp'),list=$('balmartChatList');
 if(app&&list&&list.textContent.includes('Loading conversations')){
  app.innerHTML='<div class="balmart-chat-empty"><h2>We could not load your conversations</h2><p>Please check your connection and try again.</p><button type="button" class="cta-button" id="retryBalmartMessages">Try again</button></div>';
  $('retryBalmartMessages').addEventListener('click',()=>location.reload());
 }
 window.setInterval(()=>{if(!document.hidden)refreshMessageBadge(client)},15000);
}
function boot(){start().catch(error=>{console.error('Balmart marketplace features failed:',error);const app=$('balmartMessagesApp');if(app)app.innerHTML='<div class="balmart-chat-empty"><h2>Messages are temporarily unavailable</h2><p>' + esc(error.message||'Please check your connection and try again.') + '</p><button type="button" class="cta-button" id="retryBalmartMessages">Try again</button></div>';const retry=$('retryBalmartMessages');if(retry)retry.addEventListener('click',()=>location.reload())})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
})();