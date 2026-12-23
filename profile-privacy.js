(function(){
'use strict';
const checkbox=document.getElementById('showListingViewsToSellers');
const note=document.getElementById('listingPrivacyMessage');
if(!checkbox)return;
const say=(text,error)=>{if(note){note.textContent=text;note.classList.toggle('error',!!error)}};
async function start(){
 let client=null;
 for(let i=0;i<60&&!client;i++){client=window.BalmartAuth||window.BalmartSupabase;if(!client)await new Promise(r=>setTimeout(r,150))}
 if(!client){checkbox.disabled=true;say('Account service unavailable. Refresh and try again.',true);return}
 const {data:{user},error:userError}=await client.auth.getUser();
 if(userError)throw userError;
 if(!user){checkbox.disabled=true;say('Sign in to change this privacy setting.',false);return}
 const {data,error}=await client.from('viewer_privacy_settings').select('show_listing_views_to_sellers').eq('user_id',user.id).maybeSingle();
 if(error)throw error;
 checkbox.checked=Boolean(data?.show_listing_views_to_sellers);
 checkbox.addEventListener('change',async()=>{
  checkbox.disabled=true;say('Saving your privacy choice…',false);
  try{
   const {error:saveError}=await client.from('viewer_privacy_settings').upsert({user_id:user.id,show_listing_views_to_sellers:checkbox.checked,updated_at:new Date().toISOString()},{onConflict:'user_id'});
   if(saveError)throw saveError;
   say(checkbox.checked?'Sellers can now see your profile when you view their listings.':'Your listing views will remain anonymous to sellers.',false);
  }catch(e){checkbox.checked=!checkbox.checked;say(e.message||'Could not save this setting.',true)}
  finally{checkbox.disabled=false}
 });
}
start().catch(e=>{checkbox.disabled=true;say(e.message||'Could not load your privacy setting.',true)});
})();