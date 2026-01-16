/**
 * Student Registration Page Controller
 * Uses localStorage instead of Firebase
 */

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    registerForm.addEventListener('submit', handleRegistration);
});

/**
 * Handle registration form submission
 */
async function handleRegistration(e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const studentId = document.getElementById('studentId').value.trim();
    const email = document.getElementById('email').value.trim();
    const department = document.getElementById('department').value;
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate password match
    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }

    // Validate password length
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters long', 'error');
        return;
    }

    // Show loading state
    toggleLoadingState(true);

    try {
        const userData = {
            name,
            studentId,
            department,
            phone,
            role: 'student'
        };

        const result = await localAuthService.register(email, password, userData);

        if (result.success) {
            showAlert('Registration successful! Your account is pending admin approval. You will be notified once approved.', 'success');
            
            // Clear form
            document.getElementById('registerForm').reset();
            
            // Redirect to login after 3 seconds
            setTimeout(() => {
                window.location.href = 'login.html?role=student';
            }, 3000);
        }
    } catch (error) {
        console.error('Registration error:', error);
        
        let errorMessage = 'Registration failed. Please try again.';
        
        if (error.message === 'Email already exists') {
            errorMessage = 'This email is already registered. Please use a different email or login.';
        }
        
        showAlert(errorMessage, 'error');
    } finally {
        toggleLoadingState(false);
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
    const btnText = document.getElementById('registerBtnText');
    const loader = document.getElementById('registerLoader');

    submitBtn.disabled = isLoading;
    
    if (isLoading) {
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
    } else {
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
    }
}
