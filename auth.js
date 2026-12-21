/* Balmart shared web authentication. The publishable key is safe for browser use;
   never place a Supabase secret/service-role key in this file. */
(function(){
 const SUPABASE_URL='https://znliszileyaoydkpvxav.supabase.co';
 const SUPABASE_PUBLISHABLE_KEY='sb_publishable_LvtHuAETehCc22Hcuzbxmw_Hcz6r1fy';
 const client=window.supabase?.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
 const $=id=>document.getElementById(id);
 if(!client){$('auth-message').textContent='Authentication could not start. Please refresh and try again.';$('auth-message').classList.remove('auth-hidden');return;}
 let mode='signin',pendingIdentity='',pendingType='phone';
 const form=$('auth-form'),message=$('auth-message');
 const setMessage=(text,error=false)=>{message.textContent=text;message.classList.remove('auth-hidden');message.classList.toggle('error',error);};
 const clearMessage=()=>{message.textContent='';message.classList.add('auth-hidden');message.classList.remove('error');};
 const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
 function normalizePhone(value){let v=value.replace(/[\s()-]/g,'');if(v.startsWith('00'))v='+'+v.slice(2);if(/^0\d{9}$/.test(v))v='+256'+v.slice(1);if(/^\d{9}$/.test(v))v='+256'+v;return v;}
 function identityValue(){const raw=$('identity').value.trim();return isEmail(raw)?{email:raw.toLowerCase(),type:'email'}:{phone:normalizePhone(raw),type:'phone'};}
 function setMode(next){mode=next;const signup=mode==='signup';$('tab-signin').setAttribute('aria-selected',String(!signup));$('tab-signup').setAttribute('aria-selected',String(signup));$('name-wrap').classList.toggle('auth-hidden',!signup);$('confirm-wrap').classList.toggle('auth-hidden',!signup);$('oauth-options').classList.toggle('auth-hidden',false);$('forgot-wrap').classList.toggle('auth-hidden',signup);$('auth-heading').textContent=signup?'Create your Balmart account.':'Welcome to Balmart.';$('auth-intro').textContent=signup?'Use an email address or phone number and a password. You can add the other contact method later.':'Sign in with Google, Apple, email and password, or phone and password.';$('auth-submit').textContent=signup?'Create account':'Sign in';$('password').autocomplete=signup?'new-password':'current-password';$('verify-wrap').classList.add('auth-hidden');form.classList.remove('auth-hidden');clearMessage();}
 $('tab-signin').addEventListener('click',()=>setMode('signin'));$('tab-signup').addEventListener('click',()=>setMode('signup'));
 form.addEventListener('submit',async e=>{
  e.preventDefault();clearMessage();const identity=identityValue(),password=$('password').value;
  if(identity.type==='phone'&&!/^\+\d{8,15}$/.test(identity.phone)){setMessage('Enter a valid phone number with country code, for example +256 7XX XXX XXX.',true);return;}
  if(mode==='signup'){
   const name=$('name-wrap').querySelector('input').value.trim();
   if(!name){setMessage('Please enter your full name.',true);return;}
   if(password.length<8){setMessage('Use a password with at least 8 characters.',true);return;}
   if(password!==$('confirm-password').value){setMessage('Your passwords do not match.',true);return;}
   const payload={password,options:{data:{full_name:name},emailRedirectTo:location.origin+'/login.html'}};
   if(identity.email)payload.email=identity.email;else payload.phone=identity.phone;
   const {data,error}=await client.auth.signUp(payload);
   if(error){setMessage(error.message,true);return;}
   pendingIdentity=identity.email||identity.phone;pendingType=identity.type;
   if(identity.type==='phone'&&!data.session){form.classList.add('auth-hidden');$('oauth-options').classList.add('auth-hidden');$('verify-wrap').classList.remove('auth-hidden');setMessage('We sent a verification code. Enter it below to finish creating your account.');}
   else if(identity.type==='email'&&!data.session){setMessage('Account started. Check your email and follow the confirmation link, then return here to sign in.');}
   else{setMessage('Your account is ready. You are signed in.');setTimeout(()=>location.href='profile.html',900);}
  }else{
   const credentials={password};if(identity.email)credentials.email=identity.email;else credentials.phone=identity.phone;
   const {data,error}=await client.auth.signInWithPassword(credentials);
   if(error){setMessage(error.message,true);return;}
   setMessage('Signed in successfully.');setTimeout(()=>location.href='profile.html',500);
  }
 });
 async function oauth(provider){clearMessage();const {error}=await client.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+'/login.html'}});if(error)setMessage(error.message,true);}
 $('google-signin').addEventListener('click',()=>oauth('google'));$('apple-signin').addEventListener('click',()=>oauth('apple'));
 $('verify-button').addEventListener('click',async()=>{const token=$('verify-code').value.trim();if(!token){setMessage('Enter the verification code.',true);return;}const {error}=await client.auth.verifyOtp({phone:pendingIdentity,token,type:'sms'});if(error){setMessage(error.message,true);return;}setMessage('Phone verified. Your Balmart account is ready.');setTimeout(()=>location.href='profile.html',700);});
 $('resend-button').addEventListener('click',async()=>{const {error}=await client.auth.resend({type:'sms',phone:pendingIdentity});setMessage(error?error.message:'A new verification code has been sent.',!!error);});
 $('forgot-button').addEventListener('click',async()=>{clearMessage();const identity=identityValue();if(!identity.email){setMessage('For password recovery, enter the email address linked to your account. Phone-based recovery needs the SMS recovery flow to be configured.',true);return;}const {error}=await client.auth.resetPasswordForEmail(identity.email,{redirectTo:location.origin+'/login.html'});setMessage(error?error.message:'If this email belongs to a Balmart account, a password-reset link has been sent.',!!error);});
 const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY')setMessage('You can now complete password recovery from the secure recovery link.');});
 window.addEventListener('beforeunload',()=>subscription.unsubscribe());
 if(location.hash.includes('access_token')||location.search.includes('code=')){setMessage('Authentication response received. If you were confirming your email, return to sign in.');}
})();
