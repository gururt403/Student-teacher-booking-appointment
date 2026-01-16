/**
 * Local Storage Service
 * Manages all data storage using browser's localStorage
 * Replaces Firebase backend with client-side storage
 */

class LocalStorageService {
    constructor() {
        this.initializeStorage();
    }

    /**
     * Initialize storage with default data structure
     */
    initializeStorage() {
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify([]));
        }
        if (!localStorage.getItem('appointments')) {
            localStorage.setItem('appointments', JSON.stringify([]));
        }
        if (!localStorage.getItem('messages')) {
            localStorage.setItem('messages', JSON.stringify([]));
        }
        if (!localStorage.getItem('logs')) {
            localStorage.setItem('logs', JSON.stringify([]));
        }
        if (!localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(null));
        }
        
        // Create default admin if no users exist
        const users = this.getUsers();
        if (users.length === 0) {
            this.createDefaultAdmin();
        }
    }

    /**
     * Create default admin user
     */
    createDefaultAdmin() {
        const adminUser = {
            uid: this.generateId(),
            email: 'admin@test.com',
            password: this.hashPassword('Admin@123'), // Simple hash
            name: 'System Administrator',
            role: 'admin',
            approved: true,
            createdAt: new Date().toISOString()
        };
        
        const users = this.getUsers();
        users.push(adminUser);
        localStorage.setItem('users', JSON.stringify(users));
        console.log('✅ Default admin created: admin@test.com / Admin@123');
    }

    /**
     * Generate unique ID
     */
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Simple password hashing (for demo purposes)
     */
    hashPassword(password) {
        // Simple hash - in production use proper encryption
        return btoa(password + 'salt_key_123');
    }

    /**
     * Verify password
     */
    verifyPassword(password, hashedPassword) {
        return this.hashPassword(password) === hashedPassword;
    }

    // ==================== USER OPERATIONS ====================

    /**
     * Get all users
     */
    getUsers() {
        return JSON.parse(localStorage.getItem('users') || '[]');
    }

    /**
     * Get user by ID
     */
    getUserById(uid) {
        const users = this.getUsers();
        return users.find(u => u.uid === uid);
    }

    /**
     * Get user by email
     */
    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }

    /**
     * Create new user
     */
    createUser(userData) {
        const users = this.getUsers();
        
        // Check if email already exists
        if (this.getUserByEmail(userData.email)) {
            throw new Error('Email already exists');
        }

        const newUser = {
            uid: this.generateId(),
            ...userData,
            password: this.hashPassword(userData.password),
            approved: userData.role === 'admin' || userData.role === 'teacher' ? true : false,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        return { uid: newUser.uid, email: newUser.email };
    }

    /**
     * Update user
     */
    updateUser(uid, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.uid === uid);
        
        if (index === -1) {
            throw new Error('User not found');
        }

        users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
        localStorage.setItem('users', JSON.stringify(users));
        return users[index];
    }

    /**
     * Delete user
     */
    deleteUser(uid) {
        const users = this.getUsers();
        const filtered = users.filter(u => u.uid !== uid);
        localStorage.setItem('users', JSON.stringify(filtered));
    }

    /**
     * Login user
     */
    login(email, password) {
        const user = this.getUserByEmail(email);
        
        if (!user) {
            throw new Error('User not found');
        }

        if (!this.verifyPassword(password, user.password)) {
            throw new Error('Invalid password');
        }

        if (!user.approved && user.role === 'student') {
            throw new Error('Your account is pending admin approval');
        }

        // Set current user (without password)
        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        sessionStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        return userWithoutPassword;
    }

    /**
     * Logout user
     */
    logout() {
        localStorage.setItem('currentUser', JSON.stringify(null));
        sessionStorage.removeItem('user');
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        const user = sessionStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    // ==================== APPOINTMENT OPERATIONS ====================

    /**
     * Get all appointments
     */
    getAppointments() {
        return JSON.parse(localStorage.getItem('appointments') || '[]');
    }

    /**
     * Create appointment
     */
    createAppointment(appointmentData) {
        const appointments = this.getAppointments();
        
        const newAppointment = {
            id: this.generateId(),
            ...appointmentData,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        appointments.push(newAppointment);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        return newAppointment;
    }

    /**
     * Update appointment
     */
    updateAppointment(id, updates) {
        const appointments = this.getAppointments();
        const index = appointments.findIndex(a => a.id === id);
        
        if (index === -1) {
            throw new Error('Appointment not found');
        }

        appointments[index] = { ...appointments[index], ...updates, updatedAt: new Date().toISOString() };
        localStorage.setItem('appointments', JSON.stringify(appointments));
        return appointments[index];
    }

    /**
     * Delete appointment
     */
    deleteAppointment(id) {
        const appointments = this.getAppointments();
        const filtered = appointments.filter(a => a.id !== id);
        localStorage.setItem('appointments', JSON.stringify(filtered));
    }

    /**
     * Get appointments by student ID
     */
    getAppointmentsByStudent(studentId) {
        const appointments = this.getAppointments();
        return appointments.filter(a => a.studentId === studentId);
    }

    /**
     * Get appointments by teacher ID
     */
    getAppointmentsByTeacher(teacherId) {
        const appointments = this.getAppointments();
        return appointments.filter(a => a.teacherId === teacherId);
    }

    // ==================== MESSAGE OPERATIONS ====================

    /**
     * Get all messages
     */
    getMessages() {
        return JSON.parse(localStorage.getItem('messages') || '[]');
    }

    /**
     * Create message
     */
    createMessage(messageData) {
        const messages = this.getMessages();
        
        const newMessage = {
            id: this.generateId(),
            ...messageData,
            read: false,
            createdAt: new Date().toISOString()
        };

        messages.push(newMessage);
        localStorage.setItem('messages', JSON.stringify(messages));
        return newMessage;
    }

    /**
     * Mark message as read
     */
    markMessageAsRead(id) {
        const messages = this.getMessages();
        const index = messages.findIndex(m => m.id === id);
        
        if (index !== -1) {
            messages[index].read = true;
            localStorage.setItem('messages', JSON.stringify(messages));
        }
    }

    /**
     * Get messages by teacher ID
     */
    getMessagesByTeacher(teacherId) {
        const messages = this.getMessages();
        return messages.filter(m => m.teacherId === teacherId);
    }

    // ==================== LOG OPERATIONS ====================

    /**
     * Add log entry
     */
    addLog(level, message, data = {}) {
        const logs = JSON.parse(localStorage.getItem('logs') || '[]');
        
        const logEntry = {
            id: this.generateId(),
            level,
            message,
            data,
            timestamp: new Date().toISOString()
        };

        logs.push(logEntry);
        
        // Keep only last 1000 logs
        if (logs.length > 1000) {
            logs.shift();
        }

        localStorage.setItem('logs', JSON.stringify(logs));
    }

    /**
     * Get all logs
     */
    getLogs(level = null) {
        const logs = JSON.parse(localStorage.getItem('logs') || '[]');
        if (level) {
            return logs.filter(log => log.level === level);
        }
        return logs;
    }

    // ==================== STATISTICS ====================

    /**
     * Get dashboard statistics
     */
    getStatistics() {
        const users = this.getUsers();
        const appointments = this.getAppointments();
        const messages = this.getMessages();

        return {
            totalStudents: users.filter(u => u.role === 'student').length,
            totalTeachers: users.filter(u => u.role === 'teacher').length,
            pendingApprovals: users.filter(u => u.role === 'student' && !u.approved).length,
            totalAppointments: appointments.length,
            pendingAppointments: appointments.filter(a => a.status === 'pending').length,
            approvedAppointments: appointments.filter(a => a.status === 'approved').length,
            completedAppointments: appointments.filter(a => a.status === 'completed').length,
            unreadMessages: messages.filter(m => !m.read).length
        };
    }

    // ==================== DATA MANAGEMENT ====================

    /**
     * Export all data
     */
    exportData() {
        return {
            users: this.getUsers(),
            appointments: this.getAppointments(),
            messages: this.getMessages(),
            logs: this.getLogs(),
            exportedAt: new Date().toISOString()
        };
    }

    /**
     * Import data
     */
    importData(data) {
        if (data.users) localStorage.setItem('users', JSON.stringify(data.users));
        if (data.appointments) localStorage.setItem('appointments', JSON.stringify(data.appointments));
        if (data.messages) localStorage.setItem('messages', JSON.stringify(data.messages));
        if (data.logs) localStorage.setItem('logs', JSON.stringify(data.logs));
    }

    /**
     * Clear all data
     */
    clearAllData() {
        localStorage.removeItem('users');
        localStorage.removeItem('appointments');
        localStorage.removeItem('messages');
        localStorage.removeItem('logs');
        localStorage.removeItem('currentUser');
        sessionStorage.clear();
        this.initializeStorage();
    }

    /**
     * Get storage size
     */
    getStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return {
            bytes: total,
            kilobytes: (total / 1024).toFixed(2),
            megabytes: (total / 1024 / 1024).toFixed(2)
        };
    }
}

// Create singleton instance
const localStorageService = new LocalStorageService();

// Make it globally available
window.localStorageService = localStorageService;
