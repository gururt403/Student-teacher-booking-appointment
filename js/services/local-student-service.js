/**
 * Local Student Service
 * Handles student operations using localStorage
 */

class LocalStudentService {
    constructor() {
        this.storage = window.localStorageService;
    }

    /**
     * Search teachers
     */
    async searchTeachers(searchQuery = '') {
        try {
            const users = this.storage.getUsers();
            const teachers = users.filter(u => u.role === 'teacher');

            if (!searchQuery) {
                return teachers;
            }

            const query = searchQuery.toLowerCase();
            return teachers.filter(teacher => 
                teacher.name.toLowerCase().includes(query) ||
                (teacher.department && teacher.department.toLowerCase().includes(query)) ||
                (teacher.subject && teacher.subject.toLowerCase().includes(query))
            );
        } catch (error) {
            this.storage.addLog('error', 'Failed to search teachers', { error: error.message });
            throw error;
        }
    }

    /**
     * Book appointment
     */
    async bookAppointment(appointmentData) {
        try {
            const appointment = this.storage.createAppointment(appointmentData);
            this.storage.addLog('info', 'Appointment booked', { appointmentId: appointment.id });
            return { success: true, appointment };
        } catch (error) {
            this.storage.addLog('error', 'Failed to book appointment', { error: error.message });
            throw error;
        }
    }

    /**
     * Get student appointments
     */
    async getStudentAppointments(studentId) {
        try {
            return this.storage.getAppointmentsByStudent(studentId);
        } catch (error) {
            this.storage.addLog('error', 'Failed to get student appointments', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Cancel appointment
     */
    async cancelAppointment(appointmentId) {
        try {
            this.storage.updateAppointment(appointmentId, { status: 'cancelled' });
            this.storage.addLog('info', 'Appointment cancelled by student', { appointmentId });
            return { success: true };
        } catch (error) {
            this.storage.addLog('error', 'Failed to cancel appointment', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Send message to teacher
     */
    async sendMessage(messageData) {
        try {
            const message = this.storage.createMessage(messageData);
            this.storage.addLog('info', 'Message sent', { messageId: message.id });
            return { success: true, message };
        } catch (error) {
            this.storage.addLog('error', 'Failed to send message', { error: error.message });
            throw error;
        }
    }

    /**
     * Get student profile
     */
    async getStudentProfile(studentId) {
        try {
            return this.storage.getUserById(studentId);
        } catch (error) {
            this.storage.addLog('error', 'Failed to get student profile', { studentId, error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const localStudentService = new LocalStudentService();

// Make it globally available
window.localStudentService = localStudentService;
