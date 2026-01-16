/**
 * Local Admin Service
 * Handles admin operations using localStorage
 */

class LocalAdminService {
    constructor() {
        this.storage = window.localStorageService;
    }

    /**
     * Get pending student approvals
     */
    async getPendingStudents() {
        try {
            const users = this.storage.getUsers();
            const pending = users.filter(u => u.role === 'student' && !u.approved);
            return pending;
        } catch (error) {
            this.storage.addLog('error', 'Failed to get pending students', { error: error.message });
            throw error;
        }
    }

    /**
     * Approve student
     */
    async approveStudent(studentId) {
        try {
            this.storage.updateUser(studentId, { approved: true });
            this.storage.addLog('info', 'Student approved', { studentId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to approve student', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Reject student
     */
    async rejectStudent(studentId) {
        try {
            this.storage.deleteUser(studentId);
            this.storage.addLog('info', 'Student rejected', { studentId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to reject student', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Get all teachers
     */
    async getAllTeachers() {
        try {
            const users = this.storage.getUsers();
            return users.filter(u => u.role === 'teacher');
        } catch (error) {
            this.storage.addLog('error', 'Failed to get teachers', { error: error.message });
            throw error;
        }
    }

    /**
     * Add teacher
     */
    async addTeacher(teacherData) {
        try {
            const user = this.storage.createUser({
                ...teacherData,
                role: 'teacher',
                approved: true
            });
            this.storage.addLog('info', 'Teacher added', { teacherId: user.uid });
            return { success: true, user };
        } catch (error) {
            this.storage.addLog('error', 'Failed to add teacher', { error: error.message });
            throw error;
        }
    }

    /**
     * Update teacher
     */
    async updateTeacher(teacherId, updates) {
        try {
            this.storage.updateUser(teacherId, updates);
            this.storage.addLog('info', 'Teacher updated', { teacherId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to update teacher', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Delete teacher
     */
    async deleteTeacher(teacherId) {
        try {
            this.storage.deleteUser(teacherId);
            this.storage.addLog('info', 'Teacher deleted', { teacherId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to delete teacher', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Get dashboard statistics
     */
    async getDashboardStats() {
        try {
            return this.storage.getStatistics();
        } catch (error) {
            this.storage.addLog('error', 'Failed to get statistics', { error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const localAdminService = new LocalAdminService();

// Make it globally available
window.localAdminService = localAdminService;
