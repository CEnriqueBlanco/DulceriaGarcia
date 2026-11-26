document.getElementById('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const error = document.getElementById('login-error');
    error.textContent = '';
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('username').value,
                password: document.getElementById('password').value
            })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'No se pudo iniciar sesión.');
        localStorage.setItem('dg_token', data.token);
        localStorage.setItem('dg_user', JSON.stringify(data.user));
        location.href = 'admin.html';
    } catch (requestError) {
        error.textContent = requestError.message;
    }
});
