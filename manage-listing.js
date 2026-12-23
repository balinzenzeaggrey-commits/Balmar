(function(){
'use strict';
const client=window.BalmartSupabase;
const $=id=>document.getElementById(id);
const bucket='balmart-product-images';
let user=null, listing=null, photos=[], removed=[], pendingFiles=[], previewUrls=[];
const say=(msg,error=false)=>{const el=$('managerMessage');el.textContent=msg;el.classList.toggle('error',error);el.classList.toggle('success',!error)};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urlPath=url=>{try{const u=new URL(url);const marker='/storage/v1/object/public/'+bucket+'/';const i=u.pathname.indexOf(marker);return i<0?null:decodeURIComponent(u.pathname.slice(i+marker.length));}catch{return null;}};
function renderPhotos(){
 previewUrls.forEach(url=>URL.revokeObjectURL(url));previewUrls=[];
 const grid=$('listingPhotoGrid');grid.replaceChildren();
 photos.forEach((url,index)=>{const card=document.createElement('article');card.className='listing-photo-card';const img=document.createElement('img');img.src=url;img.alt='Listing photo '+(index+1);const remove=document.createElement('button');remove.type='button';remove.className='profile-secondary-button';remove.textContent='Remove photo';remove.addEventListener('click',()=>{removed.push(url);photos.splice(index,1);renderPhotos();});card.append(img,remove);grid.append(card);});
 pendingFiles.forEach((file,index)=>{const card=document.createElement('article');card.className='listing-photo-card listing-photo-pending';const img=document.createElement('img');img.alt='New photo preview';const preview=URL.createObjectURL(file);previewUrls.push(preview);img.src=preview;const remove=document.createElement('button');remove.type='button';remove.className='profile-secondary-button';remove.textContent='Remove new photo';remove.addEventListener('click',()=>{pendingFiles.splice(index,1);renderPhotos();});card.append(img,remove);grid.append(card);});
}
async function load(){
 if(!client){say('Balmart could not connect to your account service. Refresh and try again.',true);return;}
 const {data:{user:current},error}=await client.auth.getUser();if(error)throw error;if(!current){location.href='profile.html#profileSignInForm';return;}user=current;
 const id=new URLSearchParams(location.search).get('id');if(!id){say('This listing link is missing its listing ID.',true);return;}
 const result=await client.from('marketplace_listings').select('id,seller_id,title,description,category,price,location,contact_phone,image_urls,status,created_at').eq('id',id).eq('seller_id',user.id).maybeSingle();
 if(result.error)throw result.error;if(!result.data){say('We could not find this listing in your account.',true);return;}
 listing=result.data;photos=Array.isArray(listing.image_urls)?[...listing.image_urls]:[];
 $('managerTitle').textContent=listing.title;$('managerStatus').textContent='Status: '+String(listing.status).replaceAll('_',' ');
 const form=$('manageListingForm');for(const key of ['title','category','price','location','contact_phone','description'])form.elements[key].value=listing[key]??'';
 if(listing.status==='active'){$('publicListingLink').href='product.html?id='+encodeURIComponent(listing.id);$('publicListingLink').hidden=false;}
 const toggle=$('toggleListingStatus');toggle.hidden=!['active','closed'].includes(listing.status);toggle.textContent=listing.status==='active'?'Close listing':'Reopen listing';
 renderPhotos();
}
$('newListingPhotos').addEventListener('change',e=>{const incoming=Array.from(e.target.files||[]);if(photos.length+pendingFiles.length+incoming.length>5){say('A listing can have a maximum of 5 photos. Remove a photo first.',true);e.target.value='';return;}if(incoming.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>6*1024*1024)){say('Each photo must be JPG, PNG or WebP and no larger than 6 MB.',true);e.target.value='';return;}pendingFiles.push(...incoming);e.target.value='';renderPhotos();say('New photos are ready. Save your changes to upload them.');});
$('manageListingForm').addEventListener('submit',async e=>{
 e.preventDefault();if(!listing||!user)return;
 const form=e.currentTarget,button=form.querySelector('button[type=submit]');if(photos.length+pendingFiles.length<1){say('Keep at least one photo on your listing.',true);return;}
 button.disabled=true;button.textContent='Saving changes…';const uploaded=[];const originalPhotos=[...photos];const originalRemoved=[...removed];
 try{
  for(const file of pendingFiles){const id=crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2);const path=user.id+'/'+id+'-'+file.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-');const {error}=await client.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;uploaded.push(path);const {data}=client.storage.from(bucket).getPublicUrl(path);photos.push(data.publicUrl);}
  const raw=String(form.elements.price.value).trim();
  const update={title:form.elements.title.value.trim(),category:form.elements.category.value,price:raw?Number(raw):null,location:form.elements.location.value.trim(),contact_phone:form.elements.contact_phone.value.trim(),description:form.elements.description.value.trim(),image_urls:photos};
  const {data,error}=await client.from('marketplace_listings').update(update).eq('id',listing.id).eq('seller_id',user.id).eq('status',listing.status).select('id').maybeSingle();if(error)throw error;if(!data)throw new Error('The listing was not updated. Refresh the page and try again.');
  const paths=removed.map(urlPath).filter(Boolean);let cleanupWarning='';
  if(paths.length){const {error:removeError}=await client.storage.from(bucket).remove(paths);if(removeError)cleanupWarning='Listing saved, but one or more old photo files could not be deleted yet: '+removeError.message;else removed=[];}
  listing={...listing,...update};pendingFiles=[];renderPhotos();
  say(cleanupWarning||'Your listing and photos have been updated successfully.',Boolean(cleanupWarning));
 }catch(err){if(uploaded.length)await client.storage.from(bucket).remove(uploaded);photos=[...originalPhotos,...originalRemoved];removed=[];renderPhotos();say('Could not save your changes: '+(err.message||'Unknown error'),true);}
 finally{button.disabled=false;button.textContent='Save listing changes';}
});
$('toggleListingStatus').addEventListener('click',async()=>{
 if(!listing||!user)return;const next=listing.status==='active'?'closed':'active';if(!confirm(next==='closed'?'Close this listing? Buyers will no longer see it.':'Reopen this listing so buyers can find it again?'))return;
 const b=$('toggleListingStatus');b.disabled=true;b.textContent=next==='closed'?'Closing…':'Reopening…';
 try{const {data,error}=await client.from('marketplace_listings').update({status:next}).eq('id',listing.id).eq('seller_id',user.id).eq('status',listing.status).select('id,status').maybeSingle();if(error)throw error;if(!data)throw new Error('The listing status was not changed. Refresh and try again.');listing.status=next;$('managerStatus').textContent='Status: '+next;b.textContent=next==='closed'?'Reopen listing':'Close listing';if(next==='closed')$('publicListingLink').hidden=true;else{$('publicListingLink').href='product.html?id='+encodeURIComponent(listing.id);$('publicListingLink').hidden=false;}say(next==='closed'?'Your listing is now closed. You can reopen it at any time.':'Your listing is live again.');}
 catch(err){say(err.message||'Unable to change listing status.',true);b.textContent=listing.status==='active'?'Close listing':'Reopen listing';}
 finally{b.disabled=false;}
});
load().catch(e=>say(e.message||'Unable to load this listing.',true));
})();