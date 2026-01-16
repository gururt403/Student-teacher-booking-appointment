/**
 * Local Authentication Service
 * Handles authentication using localStorage
 */

class LocalAuthService {
    constructor() {
        this.storage = window.localStorageService;
    }

    /**
     * Register new user
     */
    async register(email, password, userData) {
        try {
            const user = this.storage.createUser({
                email,
                password,
                ...userData
            });

            this.storage.addLog('info', 'User registered', { email, role: userData.role });
            return { success: true, user };
        } catch (error) {
            this.storage.addLog('error', 'Registration failed', { email, error: error.message });
            throw error;
        }
    }

    /**
     * Login user
     */
    async login(email, password, role) {
        try {
            const user = this.storage.login(email, password);

            // Verify role matches
            if (user.role !== role) {
                throw new Error(`Invalid credentials for ${role}`);
            }

            this.storage.addLog('info', 'User logged in', { email, role });
            return { success: true, user };
        } catch (error) {
            this.storage.addLog('error', 'Login failed', { email, error: error.message });
            throw error;
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            const currentUser = this.getCurrentUser();
            this.storage.logout();
            this.storage.addLog('info', 'User logged out', { email: currentUser?.email });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Logout failed', { error: error.message });
            throw error;
        }
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.storage.getCurrentUser();
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    /**
     * Validate user role
     */
    validateRole(requiredRole) {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.href = '../pages/login.html';
            return false;
        }

        if (user.role !== requiredRole) {
            alert('Unauthorized access');
            window.location.href = '../index.html';
            return false;
        }

        return true;
    }

    /**
     * Update password
     */
    async updatePassword(newPassword) {
        const user = this.getCurrentUser();
        if (!user) {
            throw new Error('No user logged in');
        }

        this.storage.updateUser(user.uid, {
            password: this.storage.hashPassword(newPassword)
        });

        this.storage.addLog('info', 'Password updated', { userId: user.uid });
        return { success: true };
    }

    /**
     * Update profile
     */
    async updateProfile(updates) {
        const user = this.getCurrentUser();
        if (!user) {
            throw new Error('No user logged in');
        }

        const updatedUser = this.storage.updateUser(user.uid, updates);
        
        // Update session
        const { password: _, ...userWithoutPassword } = updatedUser;
        sessionStorage.setItem('user', JSON.stringify(userWithoutPassword));

        this.storage.addLog('info', 'Profile updated', { userId: user.uid });
        return { success: true, user: userWithoutPassword };
    }
}

// Create singleton instance
const localAuthService = new LocalAuthService();

// Make it globally available
window.localAuthService = localAuthService;
