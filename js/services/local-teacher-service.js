/**
 * Local Teacher Service
 * Handles teacher operations using localStorage
 */

class LocalTeacherService {
    constructor() {
        this.storage = window.localStorageService;
    }

    /**
     * Get teacher appointments
     */
    async getTeacherAppointments(teacherId) {
        try {
            return this.storage.getAppointmentsByTeacher(teacherId);
        } catch (error) {
            this.storage.addLog('error', 'Failed to get teacher appointments', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Approve appointment
     */
    async approveAppointment(appointmentId) {
        try {
            this.storage.updateAppointment(appointmentId, { status: 'approved' });
            this.storage.addLog('info', 'Appointment approved', { appointmentId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to approve appointment', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Cancel appointment
     */
    async cancelAppointment(appointmentId) {
        try {
            this.storage.updateAppointment(appointmentId, { status: 'cancelled' });
            this.storage.addLog('info', 'Appointment cancelled', { appointmentId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to cancel appointment', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Complete appointment
     */
    async completeAppointment(appointmentId) {
        try {
            this.storage.updateAppointment(appointmentId, { status: 'completed' });
            this.storage.addLog('info', 'Appointment completed', { appointmentId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to complete appointment', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Get teacher messages
     */
    async getTeacherMessages(teacherId) {
        try {
            return this.storage.getMessagesByTeacher(teacherId);
        } catch (error) {
            this.storage.addLog('error', 'Failed to get teacher messages', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Mark message as read
     */
    async markMessageAsRead(messageId) {
        try {
            this.storage.markMessageAsRead(messageId);
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to mark message as read', { messageId, error: error.message });
            throw error;
        }
    }

    /**
     * Get teacher profile
     */
    async getTeacherProfile(teacherId) {
        try {
            return this.storage.getUserById(teacherId);
        } catch (error) {
            this.storage.addLog('error', 'Failed to get teacher profile', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Update teacher profile
     */
    async updateTeacherProfile(teacherId, updates) {
        try {
            this.storage.updateUser(teacherId, updates);
            this.storage.addLog('info', 'Teacher profile updated', { teacherId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to update teacher profile', { teacherId, error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const localTeacherService = new LocalTeacherService();

// Make it globally available
window.localTeacherService = localTeacherService;
