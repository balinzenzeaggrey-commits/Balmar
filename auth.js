(function () {
  const client = window.balmartSupabase;
  if (!client) return;

  const message = (id, text, error = false) => {
    const node = document.getElementById(id);
    if (node) {
      node.textContent = text;
      node.classList.toggle('error', error);
      node.classList.toggle('success', !error);
    }
  };

  const normalizeUgandanPhone = (value) => {
    let phone = value.replace(/[\\s()-]/g, '');
    if (phone.startsWith('0')) phone = '+256' + phone.slice(1);
    else if (phone.startsWith('256')) phone = '+' + phone;
    return phone;
  };

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(loginForm);
      const identity = String(data.get('identity') || '').trim();
      const password = String(data.get('password') || '');
      const isEmail = identity.includes('@');
      const login = isEmail
        ? { email: identity.toLowerCase(), password }
        : { phone: normalizeUgandanPhone(identity), password };

      const button = loginForm.querySelector('button[type="submit"],button:not([type])');
      if (button) { button.disabled = true; button.textContent = 'Signing in…'; }
      message('login-message', 'Signing in…');
      const { error } = await client.auth.signInWithPassword(login);
      if (button) { button.disabled = false; button.textContent = 'Continue'; }
      if (error) {
        message('login-message', error.message, true);
        return;
      }
      const params = new URLSearchParams(location.search);
      location.href = params.get('next') || 'index.html';
    });
  }

  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(signupForm);
      const fullName = String(data.get('full_name') || '').trim();
      const region = String(data.get('region') || '').trim();
      const identity = String(data.get('identity') || '').trim();
      const password = String(data.get('password') || '');
      const confirm = String(data.get('confirm_password') || '');
      if (password.length < 8) {
        message('signup-message', 'Use a password with at least 8 characters.', true);
        return;
      }
      if (password !== confirm) {
        message('signup-message', 'The passwords do not match.', true);
        return;
      }
      const isEmail = identity.includes('@');
      const credentials = isEmail
        ? { email: identity.toLowerCase(), password }
        : { phone: normalizeUgandanPhone(identity), password };
      const button = signupForm.querySelector('button[type="submit"],button:not([type])');
      if (button) { button.disabled = true; button.textContent = 'Creating account…'; }
      message('signup-message', 'Creating your account…');
      const { data: result, error } = await client.auth.signUp({
        ...credentials,
        options: { data: { full_name: fullName, region } }
      });
      if (button) { button.disabled = false; button.textContent = 'Create account'; }
      if (error) {
        message('signup-message', error.message, true);
        return;
      }
      if (result.session) {
        message('signup-message', 'Your account is ready. Taking you to Balmart…');
        location.href = 'index.html';
      } else {
        message('signup-message', 'Account created. Check your email or phone for the verification code/link, then return to sign in.');
      }
    });
  }

  client.auth.onAuthStateChange((_event, session) => {
    document.documentElement.dataset.authenticated = session ? 'true' : 'false';
  });
})();
