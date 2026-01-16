/**
 * Authentication Module
 * Handles user authentication, registration, and role-based access control
 */

class AuthService {
    constructor() {
        this.currentUser = null;
        this.userRole = null;
    }

    /**
     * Register a new student
     * @param {string} email - User email
     * @param {string} password - User password
     * @param {object} userData - Additional user data
     * @returns {Promise<object>} User object
     */
    async registerStudent(email, password, userData) {
        try {
            await logger.info('REGISTER_STUDENT_ATTEMPT', { email });

            // Create user in Firebase Auth
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Store user data in Firestore with pending approval
            const studentData = {
                uid: user.uid,
                email: email,
                name: userData.name,
                studentId: userData.studentId,
                department: userData.department,
                phone: userData.phone,
                role: 'student',
                approved: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            await db.collection('users').doc(user.uid).set(studentData);
            await logger.logAuth('REGISTER', user.uid, 'student');
            await logger.info('REGISTER_STUDENT_SUCCESS', { userId: user.uid });

            return { success: true, user: studentData };
        } catch (error) {
            await logger.error('REGISTER_STUDENT_FAILED', { email, error: error.message });
            throw error;
        }
    }

    /**
     * Login user
     * @param {string} email - User email
     * @param {string} password - User password
     * @param {string} expectedRole - Expected user role
     * @returns {Promise<object>} User object with role
     */
    async login(email, password, expectedRole) {
        try {
            await logger.info('LOGIN_ATTEMPT', { email, expectedRole });

            // Sign in with Firebase Auth
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Get user data from Firestore
            const userDoc = await db.collection('users').doc(user.uid).get();
            
            if (!userDoc.exists) {
                throw new Error('User data not found');
            }

            const userData = userDoc.data();

            // Check if role matches
            if (expectedRole && userData.role !== expectedRole) {
                await auth.signOut();
                throw new Error(`Access denied. This login is for ${expectedRole}s only.`);
            }

            // Check if student is approved
            if (userData.role === 'student' && !userData.approved) {
                await auth.signOut();
                throw new Error('Your account is pending approval by admin.');
            }

            this.currentUser = userData;
            this.userRole = userData.role;

            // Store user data in session
            sessionStorage.setItem('currentUser', JSON.stringify(userData));
            sessionStorage.setItem('userRole', userData.role);

            await logger.logAuth('LOGIN', user.uid, userData.role);
            await logger.info('LOGIN_SUCCESS', { userId: user.uid, role: userData.role });

            return { success: true, user: userData };
        } catch (error) {
            await logger.error('LOGIN_FAILED', { email, error: error.message });
            throw error;
        }
    }

    /**
     * Logout current user
     * @returns {Promise<void>}
     */
    async logout() {
        try {
            const userId = this.currentUser?.uid;
            const role = this.userRole;

            await auth.signOut();
            
            sessionStorage.removeItem('currentUser');
            sessionStorage.removeItem('userRole');
            
            this.currentUser = null;
            this.userRole = null;

            await logger.logAuth('LOGOUT', userId, role);
            await logger.info('LOGOUT_SUCCESS', { userId });

            return { success: true };
        } catch (error) {
            await logger.error('LOGOUT_FAILED', { error: error.message });
            throw error;
        }
    }

    /**
     * Get current user from session
     * @returns {object|null} Current user object
     */
    getCurrentUser() {
        if (this.currentUser) {
            return this.currentUser;
        }

        const userStr = sessionStorage.getItem('currentUser');
        if (userStr) {
            this.currentUser = JSON.parse(userStr);
            this.userRole = sessionStorage.getItem('userRole');
            return this.currentUser;
        }

        return null;
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} True if authenticated
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    /**
     * Check if user has specific role
     * @param {string} role - Role to check
     * @returns {boolean} True if user has role
     */
    hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    }

    /**
     * Protect page - redirect if not authenticated or wrong role
     * @param {string} requiredRole - Required role to access page
     */
    protectPage(requiredRole) {
        if (!this.isAuthenticated()) {
            window.location.href = '../pages/login.html';
            return;
        }

        if (requiredRole && !this.hasRole(requiredRole)) {
            alert('Access denied. You do not have permission to access this page.');
            window.location.href = '../index.html';
            return;
        }
    }

    /**
     * Reset password
     * @param {string} email - User email
     * @returns {Promise<void>}
     */
    async resetPassword(email) {
        try {
            await logger.info('PASSWORD_RESET_ATTEMPT', { email });
            await auth.sendPasswordResetEmail(email);
            await logger.info('PASSWORD_RESET_EMAIL_SENT', { email });
            return { success: true };
        } catch (error) {
            await logger.error('PASSWORD_RESET_FAILED', { email, error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const authService = new AuthService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = authService;
}
