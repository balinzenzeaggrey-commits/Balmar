(() => {
const SUPABASE_URL='https://znliszileyaoydkpvxav.supabase.co';
const SUPABASE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpubGlzemlsZXlhb3lka3B2eGF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTcxMTQsImV4cCI6MjExMzE5MzExNH0.RWwFfd2qS6Ig0x6aBBmEZJlHjOivaKh-CN3IO3TsxLo';
const db=window.BalmartAdminDB||(window.BalmartAdminDB=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY));
const $=id=>document.getElementById(id);
let currentUser=null, cache={sellers:[],listings:[],documents:[],settings:{},activity:[]};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v==null?'—':'UGX '+Number(v).toLocaleString('en-UG');
const date=v=>v?new Date(v).toLocaleString():'—';
function notify(message,error=false){const n=$('notice');n.textContent=message;n.classList.toggle('error',error);n.hidden=false;setTimeout(()=>n.hidden=true,5000);}
function status(v){return '<span class="pill '+esc(v)+'">'+esc(String(v||'unknown').replaceAll('_',' '))+'</span>';}
function setView(view){document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!=='view-'+view);document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('pageTitle').textContent=({overview:'Overview',sellers:'Seller applications',listings:'Marketplace listings',verification:'Identity checks',settings:'Website settings',activity:'Activity log',support:'Support inbox',reports:'Listing reports',categories:'Categories',users:'Customers',staff:'Staff access',advertising:'Advertising management'})[view]||'Overview';if(view==='sellers')renderSellers();if(view==='listings')renderListings();if(view==='verification')renderDocuments();if(view==='settings')loadSettings();if(view==='activity')loadActivity();}
async function log(action,table,id,details={}){const {error}=await db.from('admin_activity_log').insert({actor_id:currentUser.id,action,target_table:table,target_id:id?String(id):null,details});if(error)console.warn('Activity log insert failed',error.message);}
async function loadAll(){
 const role=window.balmartAdminRole||'admin';
 if(role==='support')return;
 const [s,l,d]=await Promise.all([
  db.from('seller_applications').select('id,user_id,seller_type,full_name,phone,email,location,business_name,business_category,status,admin_notes,created_at').order('created_at',{ascending:false}),
  db.from('marketplace_listings').select('id,seller_id,title,description,category,price,location,contact_phone,status,created_at').order('created_at',{ascending:false}),
  role==='moderator'?Promise.resolve({data:[],error:null}):db.from('verification_documents').select('id,application_id,user_id,document_type,storage_path,review_status,created_at').order('created_at',{ascending:false})
 ]);
 if(s.error||l.error||d.error){notify('Could not load management data: '+(s.error||l.error||d.error).message,true);return;}
 cache.sellers=s.data||[];cache.listings=l.data||[];cache.documents=d.data||[];
 $('sellerBadge').textContent=cache.sellers.filter(x=>x.status==='pending').length;
 $('listingBadge').textContent=cache.listings.filter(x=>x.status==='pending').length;
 $('verificationBadge').textContent=cache.documents.filter(x=>x.review_status==='pending').length;
 $('statSellers').textContent=cache.sellers.length;
 $('statPendingSellers').textContent=cache.sellers.filter(x=>x.status==='pending').length;
 $('statListings').textContent=cache.listings.length;
 $('statPendingListings').textContent=cache.listings.filter(x=>x.status==='pending').length;
 renderOverview();
}
function sellerRow(x){const latestDocument=cache.documents.find(d=>d.application_id===x.id);const docApproved=latestDocument?.review_status==='approved';const reviewable=x.status==='pending'||x.status==='corrections_required';const approve=window.balmartAdminRole==='moderator'?'':(docApproved?'<button class="small-btn approve" data-action="seller-approve" data-id="'+x.id+'">Approve</button>':'<span class="subline">Identity document must be approved first</span>');const actions=reviewable?approve+'<button class="small-btn reject" data-action="seller-reject" data-id="'+x.id+'">Reject</button><button class="small-btn" data-action="seller-correct" data-id="'+x.id+'">Request corrections</button>':'<button class="small-btn" data-action="seller-pending" data-id="'+x.id+'">Reopen</button>';return '<tr><td><b>'+esc(x.full_name)+'</b><span class="subline">'+esc(x.business_name||x.seller_type)+'</span></td><td>'+esc(x.phone)+'<span class="subline">'+esc(x.location)+'</span></td><td>'+status(x.status)+'</td><td>'+date(x.created_at)+'</td><td><div class="actions">'+actions+'</div></td></tr>';}
function listingRow(x){return '<tr><td><b>'+esc(x.title)+'</b><span class="subline">'+esc(x.category)+' · '+esc(x.location)+'</span></td><td>'+money(x.price)+'</td><td>'+status(x.status)+'</td><td>'+date(x.created_at)+'</td><td><div class="actions">'+(x.status!=='active'?'<button class="small-btn approve" data-action="listing-active" data-id="'+x.id+'">Publish</button>':'')+'<button class="small-btn reject" data-action="listing-rejected" data-id="'+x.id+'">Reject</button><button class="small-btn" data-action="listing-archived" data-id="'+x.id+'">Archive</button></div></td></tr>';}
function renderOverview(){
 const s=cache.sellers.filter(x=>x.status==='pending').slice(0,5),l=cache.listings.filter(x=>x.status==='pending').slice(0,5);
 $('overviewSellers').innerHTML=s.length?'<table class="data-table"><thead><tr><th>Seller</th><th>Status</th></tr></thead><tbody>'+s.map(x=>'<tr><td><b>'+esc(x.full_name)+'</b><span class="subline">'+esc(x.phone)+'</span></td><td>'+status(x.status)+'</td></tr>').join('')+'</tbody></table>':'<p class="empty">No pending seller applications.</p>';
 $('overviewListings').innerHTML=l.length?'<table class="data-table"><thead><tr><th>Listing</th><th>Price</th></tr></thead><tbody>'+l.map(x=>'<tr><td><b>'+esc(x.title)+'</b><span class="subline">'+esc(x.location)+'</span></td><td>'+money(x.price)+'</td></tr>').join('')+'</tbody></table>':'<p class="empty">No listings awaiting moderation.</p>';
}
function renderSellers(){const q=($('sellerSearch').value||'').toLowerCase(),f=$('sellerFilter').value;const rows=cache.sellers.filter(x=>(f==='all'||x.status===f)&&[x.full_name,x.business_name,x.phone,x.email,x.location].join(' ').toLowerCase().includes(q));$('sellerTable').innerHTML=rows.length?'<table class="data-table"><thead><tr><th>Seller</th><th>Contact / location</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead><tbody>'+rows.map(sellerRow).join('')+'</tbody></table>':'<p class="empty">No matching seller applications.</p>';}
function renderListings(){const q=($('listingSearch').value||'').toLowerCase(),f=$('listingFilter').value;const rows=cache.listings.filter(x=>(f==='all'||x.status===f)&&[x.title,x.category,x.location,x.contact_phone].join(' ').toLowerCase().includes(q));$('listingTable').innerHTML=rows.length?'<table class="data-table"><thead><tr><th>Listing</th><th>Price</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>'+rows.map(listingRow).join('')+'</tbody></table>':'<p class="empty">No matching listings.</p>';}
function renderDocuments(){const rows=cache.documents;$('verificationTable').innerHTML=rows.length?'<table class="data-table"><thead><tr><th>Document</th><th>Application</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><b>'+esc(x.document_type)+'</b><span class="subline">Private file · '+esc(x.storage_path.split('/').pop())+'</span></td><td>'+esc(x.application_id)+'</td><td>'+status(x.review_status)+'</td><td>'+date(x.created_at)+'</td><td><div class="actions"><button class="small-btn approve" data-action="doc-approved" data-id="'+x.id+'">Approve</button><button class="small-btn reject" data-action="doc-rejected" data-id="'+x.id+'">Reject</button></div></td></tr>').join('')+'</tbody></table>':'<p class="empty">No identity documents submitted.</p>';}
async function loadSettings(){const {data,error}=await db.from('site_settings').select('setting_key,setting_value').in('setting_key',['marketplace','contact']);if(error){notify('Could not load website settings: '+error.message,true);return;}const map=Object.fromEntries((data||[]).map(x=>[x.setting_key,x.setting_value]));cache.settings=map;$('settingSiteName').value=map.marketplace?.site_name||'Balmart';$('settingTagline').value=map.marketplace?.tagline||'';$('settingAnnouncement').value=map.marketplace?.announcement||'';$('settingMaintenance').checked=!!map.marketplace?.maintenance_mode;$('settingPhone').value=map.contact?.support_phone||'';}
async function loadActivity(){const {data,error}=await db.from('admin_activity_log').select('action,target_table,target_id,details,created_at').order('created_at',{ascending:false}).limit(100);if(error){$('activityTable').innerHTML='<p class="empty">Could not load activity log: '+esc(error.message)+'</p>';return;}cache.activity=data||[];$('activityTable').innerHTML=cache.activity.length?'<table class="data-table"><thead><tr><th>Action</th><th>Target</th><th>Details</th><th>Time</th></tr></thead><tbody>'+cache.activity.map(x=>'<tr><td>'+esc(x.action)+'</td><td>'+esc(x.target_table||'—')+'<span class="subline">'+esc(x.target_id||'')+'</span></td><td>'+esc(JSON.stringify(x.details))+'</td><td>'+date(x.created_at)+'</td></tr>').join('')+'</tbody></table>':'<p class="empty">No administrative activity recorded yet.</p>';}
async function updateRecord(table,id,values,action){const {error}=await db.from(table).update(values).eq('id',id);if(error){notify('Update failed: '+error.message,true);return false;}await log(action,table,id,values);notify('Saved successfully.');await loadAll();if($('view-sellers').hidden===false)renderSellers();if($('view-listings').hidden===false)renderListings();if($('view-verification').hidden===false)renderDocuments();return true;}
document.addEventListener('click',async e=>{
 const nav=e.target.closest('[data-view]');if(nav){setView(nav.dataset.view);return;}
 const go=e.target.closest('[data-go]');if(go){setView(go.dataset.go);return;}
 const b=e.target.closest('[data-action]');if(!b)return;
 const id=b.dataset.id,a=b.dataset.action;
 if(a.startsWith('seller-')){
  const application=cache.sellers.find(x=>x.id===id);
  if(a==='seller-approve'){
   if(window.balmartAdminRole==='moderator'||cache.documents.find(d=>d.application_id===id)?.review_status!=='approved'){
    notify('The applicant identity document must be approved by an administrator before seller approval.',true);return;
   }
  }
  const statusMap={'seller-approve':'approved','seller-reject':'rejected','seller-correct':'corrections_required','seller-pending':'pending'};
  let note=null;if(a==='seller-correct'||a==='seller-reject')note=prompt('Optional note for the seller:','');
  if(note===null&&a!=='seller-approve'&&a!=='seller-pending')return;
  await updateRecord('seller_applications',id,{status:statusMap[a],admin_notes:note??undefined,updated_at:new Date().toISOString()},a);
 }else if(a.startsWith('listing-')){
  await updateRecord('marketplace_listings',id,{status:a.replace('listing-',''),updated_at:new Date().toISOString()},a);
 }else if(a.startsWith('doc-')){
  const nextStatus=a.replace('doc-','');
  const saved=await updateRecord('verification_documents',id,{review_status:nextStatus},a);
  if(saved&&nextStatus==='rejected'){
   const doc=cache.documents.find(x=>x.id===id);
   const application=doc&&cache.sellers.find(x=>x.id===doc.application_id);
   if(application&&(application.status==='pending'||application.status==='approved')){
    await updateRecord('seller_applications',application.id,{status:'corrections_required',admin_notes:'Please submit a replacement identity document.',updated_at:new Date().toISOString()},'identity_document_corrections_required');
   }
  }
 }
});
$('adminLogin').addEventListener('submit',async e=>{e.preventDefault();$('loginMessage').textContent='Signing in…';const {data,error}=await db.auth.signInWithPassword({email:$('adminEmail').value.trim(),password:$('adminPassword').value});if(error){$('loginMessage').textContent=error.message;return;}const {data:member,error:memberError}=await db.from('admin_users').select('user_id,role').eq('user_id',data.user.id).maybeSingle();if(memberError||!member){await db.auth.signOut();$('loginMessage').textContent='This account is not authorized as a Balmart administrator. If it was just granted access, sign in again.';return;}currentUser=data.user;window.balmartAdminRole=member.role;const hiddenViews=member.role==='support'?['staff','users','settings','categories','listings','sellers','verification','reports','advertising']:member.role==='moderator'?['staff','users','settings','categories','support','verification','advertising']:[];hiddenViews.forEach(v=>{const item=$('adminNav').querySelector('[data-view='+v+']');if(item)item.hidden=true;});await enterApp();});
async function enterApp(){
 $('loginScreen').hidden=true;$('adminApp').hidden=false;$('adminIdentity').textContent=currentUser.email||'Authorized account';
 if(window.balmartAdminRole==='support'){
  for(let attempt=0;attempt<30;attempt++){
   const supportButton=$('adminNav')?.querySelector('[data-view="support"]');
   if(supportButton){supportButton.click();return;}
   await new Promise(resolve=>setTimeout(resolve,40));
  }
  notify('The support inbox could not be initialized. Refresh the Control Centre and try again.',true);
  return;
 }
 await loadAll();
}
$('logoutBtn').addEventListener('click',async()=>{await db.auth.signOut();location.reload();});
$('sellerSearch').addEventListener('input',renderSellers);$('sellerFilter').addEventListener('change',renderSellers);$('listingSearch').addEventListener('input',renderListings);$('listingFilter').addEventListener('change',renderListings);
$('settingsForm').addEventListener('submit',async e=>{e.preventDefault();const now=new Date().toISOString();const m={site_name:$('settingSiteName').value.trim(),tagline:$('settingTagline').value.trim(),announcement:$('settingAnnouncement').value.trim(),maintenance_mode:$('settingMaintenance').checked};const c={...(cache.settings.contact||{}),support_phone:$('settingPhone').value.trim()};const {error}=await db.from('site_settings').upsert([{setting_key:'marketplace',setting_value:m,is_public:true,updated_by:currentUser.id,updated_at:now},{setting_key:'contact',setting_value:c,is_public:true,updated_by:currentUser.id,updated_at:now}],{onConflict:'setting_key'});if(error){$('settingsMessage').textContent=error.message;return;}await log('update_website_settings','site_settings','marketplace',{site_name:m.site_name,maintenance_mode:m.maintenance_mode});$('settingsMessage').textContent='Website settings saved.';notify('Website settings saved.');});
(async()=>{const {data}=await db.auth.getSession();if(!data.session)return;const u=data.session.user;const {data:member}=await db.from('admin_users').select('user_id,role').eq('user_id',u.id).maybeSingle();if(member){currentUser=u;window.balmartAdminRole=member.role;const hiddenViews=member.role==='support'?['staff','users','settings','categories','listings','sellers','verification','reports']:member.role==='moderator'?['staff','users','settings','categories','support','verification']:[];hiddenViews.forEach(v=>{const item=$('adminNav').querySelector('[data-view='+v+']');if(item)item.hidden=true;});await enterApp();}})();
})();