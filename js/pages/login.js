/**
 * Login Page Controller
 */

document.addEventListener('DOMContentLoaded', function() {
    // Get role from URL parameter if present
    const urlParams = new URLSearchParams(window.location.search);
    const roleParam = urlParams.get('role');
    
    if (roleParam) {
        document.getElementById('role').value = roleParam;
        document.getElementById('loginTitle').textContent = `${roleParam.charAt(0).toUpperCase() + roleParam.slice(1)} Login`;
    }

    // Handle login form submission
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', handleLogin);

    // Handle forgot password
    document.getElementById('forgotPasswordLink').addEventListener('click', handleForgotPassword);
});

/**
 * Handle login form submission
 */
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    if (!role) {
        showAlert('Please select your role', 'error');
        return;
    }

    // Show loading state
    toggleLoadingState(true);

    try {
        const result = await authService.login(email, password, role);

        if (result.success) {
            showAlert('Login successful! Redirecting...', 'success');
            
            // Redirect based on role
            setTimeout(() => {
                switch(role) {
                    case 'admin':
                        window.location.href = 'admin-dashboard.html';
                        break;
                    case 'teacher':
                        window.location.href = 'teacher-dashboard.html';
                        break;
                    case 'student':
                        window.location.href = 'student-dashboard.html';
                        break;
                }
            }, 1500);
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert(error.message || 'Login failed. Please try again.', 'error');
    } finally {
        toggleLoadingState(false);
    }
}

/**
 * Handle forgot password
 */
async function handleForgotPassword(e) {
    e.preventDefault();

    const email = prompt('Enter your email address:');
    
    if (!email) return;

    try {
        await authService.resetPassword(email);
        showAlert('Password reset email sent! Please check your inbox.', 'success');
    } catch (error) {
        console.error('Password reset error:', error);
        showAlert(error.message || 'Failed to send password reset email.', 'error');
    }
}

/**
 * Show alert message
 */
function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-error';
    
    alertContainer.innerHTML = `
        <div class="alert ${alertClass}">
            ${message}
        </div>
    `;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

/**
 * Toggle loading state
 */
function toggleLoadingState(isLoading) {
    const submitBtn = document.querySelector('button[type="submit"]');
    const btnText = document.getElementById('loginBtnText');
    const loader = document.getElementById('loginLoader');

    submitBtn.disabled = isLoading;
    
    if (isLoading) {
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
    } else {
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
    }
}
