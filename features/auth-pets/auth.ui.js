// Auth UI: the login / create-account page.
window.FeatureUI = window.FeatureUI || {};

FeatureUI.auth = {
  init() {
    const tabs = $$('.auth-tab');
    const loginForm = $('#login-form');
    const registerForm = $('#register-form');

    const show = (name) => {
      tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.tab === name));
      loginForm.hidden = name !== 'login';
      registerForm.hidden = name !== 'register';
    };

    tabs.forEach((tab) => {
      tab.onclick = () => show(tab.dataset.tab);
    });
    show('login');

    loginForm.onsubmit = async (event) => {
      event.preventDefault();
      try {
        const user = await api('/api/auth/login', {
          method: 'POST',
          body: {
            email: $('#login-email').value,
            password: $('#login-password').value,
          },
        });
        location.href = isStaff(user) ? '/admin.html' : '/user.html';
      } catch (error) {
        toast(error.message, true);
      }
    };

    registerForm.onsubmit = async (event) => {
      event.preventDefault();
      const password = $('#register-password').value;
      if (password !== $('#register-confirm').value) {
        toast('Passwords do not match.', true);
        return;
      }
      try {
        const user = await api('/api/auth/register', {
          method: 'POST',
          body: {
            full_name: $('#register-name').value,
            email: $('#register-email').value,
            phone: $('#register-phone').value,
            password,
          },
        });
        location.href = isStaff(user) ? '/admin.html' : '/user.html';
      } catch (error) {
        toast(error.message, true);
      }
    };
  },
};
