/**
 * Teacher Service Module
 * Handles all teacher-related operations
 */

class TeacherService {
    /**
     * Get all appointments for a teacher
     * @param {string} teacherId - Teacher user ID
     * @returns {Promise<Array>} List of appointments
     */
    async getTeacherAppointments(teacherId) {
        try {
            await logger.info('GET_TEACHER_APPOINTMENTS', { teacherId });

            const snapshot = await db.collection('appointments')
                .where('teacherId', '==', teacherId)
                .orderBy('appointmentDate', 'desc')
                .get();

            const appointments = [];
            for (const doc of snapshot.docs) {
                const appointmentData = { id: doc.id, ...doc.data() };
                
                // Get student details
                const studentDoc = await db.collection('users').doc(appointmentData.studentId).get();
                if (studentDoc.exists) {
                    appointmentData.studentName = studentDoc.data().name;
                    appointmentData.studentEmail = studentDoc.data().email;
                }

                appointments.push(appointmentData);
            }

            await logger.logDatabase('READ', 'appointments', { count: appointments.length });
            return appointments;
        } catch (error) {
            await logger.error('GET_TEACHER_APPOINTMENTS_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Approve appointment
     * @param {string} appointmentId - Appointment ID
     * @returns {Promise<void>}
     */
    async approveAppointment(appointmentId) {
        try {
            await logger.info('APPROVE_APPOINTMENT', { appointmentId });

            await db.collection('appointments').doc(appointmentId).update({
                status: 'approved',
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('APPROVE_APPOINTMENT', appointmentId, { status: 'approved' });
            return { success: true };
        } catch (error) {
            await logger.error('APPROVE_APPOINTMENT_FAILED', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Cancel/Reject appointment
     * @param {string} appointmentId - Appointment ID
     * @param {string} reason - Cancellation reason
     * @returns {Promise<void>}
     */
    async cancelAppointment(appointmentId, reason) {
        try {
            await logger.info('CANCEL_APPOINTMENT', { appointmentId, reason });

            await db.collection('appointments').doc(appointmentId).update({
                status: 'cancelled',
                cancellationReason: reason || 'No reason provided',
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('CANCEL_APPOINTMENT', appointmentId, { 
                status: 'cancelled',
                reason 
            });
            return { success: true };
        } catch (error) {
            await logger.error('CANCEL_APPOINTMENT_FAILED', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Complete appointment
     * @param {string} appointmentId - Appointment ID
     * @returns {Promise<void>}
     */
    async completeAppointment(appointmentId) {
        try {
            await logger.info('COMPLETE_APPOINTMENT', { appointmentId });

            await db.collection('appointments').doc(appointmentId).update({
                status: 'completed',
                completedAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('COMPLETE_APPOINTMENT', appointmentId, { status: 'completed' });
            return { success: true };
        } catch (error) {
            await logger.error('COMPLETE_APPOINTMENT_FAILED', { appointmentId, error: error.message });
            throw error;
        }
    }

    /**
     * Get messages for teacher
     * @param {string} teacherId - Teacher user ID
     * @returns {Promise<Array>} List of messages
     */
    async getTeacherMessages(teacherId) {
        try {
            await logger.info('GET_TEACHER_MESSAGES', { teacherId });

            const snapshot = await db.collection('messages')
                .where('teacherId', '==', teacherId)
                .orderBy('createdAt', 'desc')
                .get();

            const messages = [];
            for (const doc of snapshot.docs) {
                const messageData = { id: doc.id, ...doc.data() };
                
                // Get student details
                const studentDoc = await db.collection('users').doc(messageData.studentId).get();
                if (studentDoc.exists) {
                    messageData.studentName = studentDoc.data().name;
                    messageData.studentEmail = studentDoc.data().email;
                }

                messages.push(messageData);
            }

            await logger.logDatabase('READ', 'messages', { count: messages.length });
            return messages;
        } catch (error) {
            await logger.error('GET_TEACHER_MESSAGES_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Update teacher availability
     * @param {string} teacherId - Teacher user ID
     * @param {Array} availability - Availability schedule
     * @returns {Promise<void>}
     */
    async updateAvailability(teacherId, availability) {
        try {
            await logger.info('UPDATE_AVAILABILITY', { teacherId });

            await db.collection('users').doc(teacherId).update({
                availability: availability,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('UPDATE_AVAILABILITY', teacherId, { availability });
            return { success: true };
        } catch (error) {
            await logger.error('UPDATE_AVAILABILITY_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Get teacher profile
     * @param {string} teacherId - Teacher user ID
     * @returns {Promise<object>} Teacher profile
     */
    async getTeacherProfile(teacherId) {
        try {
            await logger.info('GET_TEACHER_PROFILE', { teacherId });

            const doc = await db.collection('users').doc(teacherId).get();
            
            if (!doc.exists) {
                throw new Error('Teacher not found');
            }

            return { id: doc.id, ...doc.data() };
        } catch (error) {
            await logger.error('GET_TEACHER_PROFILE_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const teacherService = new TeacherService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = teacherService;
}
