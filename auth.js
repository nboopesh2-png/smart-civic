document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');
  
  // Initialize users array in local storage if not exists
  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify([]));
  }

  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const role = document.getElementById('role').value;
      const errorDiv = document.getElementById('registerError');
      
      const users = JSON.parse(localStorage.getItem('users'));
      
      // Check if email already exists
      if (users.some(u => u.email === email)) {
        errorDiv.textContent = 'Email is already registered.';
        errorDiv.style.display = 'block';
        return;
      }
      
      const newUser = {
        id: generateId(),
        name,
        email,
        password, // In a real app, this should be hashed!
        role
      };
      
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      // Auto login
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      
      window.location.href = role === 'admin' ? 'admin.html' : 'dashboard.html';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const errorDiv = document.getElementById('loginError');
      
      const users = JSON.parse(localStorage.getItem('users'));
      const user = users.find(u => u.email === email && u.password === password);
      
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
      } else {
        errorDiv.textContent = 'Invalid email or password.';
        errorDiv.style.display = 'block';
      }
    });
  }
});
