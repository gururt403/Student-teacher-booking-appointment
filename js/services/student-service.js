/**
 * Student Service Module
 * Handles all student-related operations
 */

class StudentService {
    /**
     * Search teachers by name, department, or subject
     * @param {string} searchTerm - Search term
     * @returns {Promise<Array>} List of teachers
     */
    async searchTeachers(searchTerm) {
        try {
            await logger.info('SEARCH_TEACHERS', { searchTerm });

            const snapshot = await db.collection('users')
                .where('role', '==', 'teacher')
                .get();

            let teachers = [];
            snapshot.forEach(doc => {
                teachers.push({ id: doc.id, ...doc.data() });
            });

            // Client-side filtering for multiple fields
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                teachers = teachers.filter(teacher => 
                    teacher.name?.toLowerCase().includes(term) ||
                    teacher.department?.toLowerCase().includes(term) ||
                    teacher.subject?.toLowerCase().includes(term)
                );
            }

            await logger.logDatabase('READ', 'users', { count: teachers.length });
            return teachers;
        } catch (error) {
            await logger.error('SEARCH_TEACHERS_FAILED', { searchTerm, error: error.message });
            throw error;
        }
    }

    /**
     * Book an appointment with a teacher
     * @param {object} appointmentData - Appointment details
     * @returns {Promise<object>} Created appointment
     */
    async bookAppointment(appointmentData) {
        try {
            await logger.info('BOOK_APPOINTMENT', { 
                teacherId: appointmentData.teacherId,
                studentId: appointmentData.studentId 
            });

            const appointment = {
                studentId: appointmentData.studentId,
                teacherId: appointmentData.teacherId,
                appointmentDate: firebase.firestore.Timestamp.fromDate(new Date(appointmentData.date)),
                appointmentTime: appointmentData.time,
                purpose: appointmentData.purpose,
                status: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            const docRef = await db.collection('appointments').add(appointment);
            
            await logger.logDatabase('CREATE', 'appointments', { appointmentId: docRef.id });
            return { success: true, appointmentId: docRef.id };
        } catch (error) {
            await logger.error('BOOK_APPOINTMENT_FAILED', { error: error.message });
            throw error;
        }
    }

    /**
     * Get student's appointments
     * @param {string} studentId - Student user ID
     * @returns {Promise<Array>} List of appointments
     */
    async getStudentAppointments(studentId) {
        try {
            await logger.info('GET_STUDENT_APPOINTMENTS', { studentId });

            const snapshot = await db.collection('appointments')
                .where('studentId', '==', studentId)
                .orderBy('appointmentDate', 'desc')
                .get();

            const appointments = [];
            for (const doc of snapshot.docs) {
                const appointmentData = { id: doc.id, ...doc.data() };
                
                // Get teacher details
                const teacherDoc = await db.collection('users').doc(appointmentData.teacherId).get();
                if (teacherDoc.exists) {
                    appointmentData.teacherName = teacherDoc.data().name;
                    appointmentData.teacherEmail = teacherDoc.data().email;
                    appointmentData.teacherDepartment = teacherDoc.data().department;
                }

                appointments.push(appointmentData);
            }

            await logger.logDatabase('READ', 'appointments', { count: appointments.length });
            return appointments;
        } catch (error) {
            await logger.error('GET_STUDENT_APPOINTMENTS_FAILED', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Send message to teacher
     * @param {object} messageData - Message details
     * @returns {Promise<object>} Created message
     */
    async sendMessage(messageData) {
        try {
            await logger.info('SEND_MESSAGE', { 
                teacherId: messageData.teacherId,
                studentId: messageData.studentId 
            });

            const message = {
                studentId: messageData.studentId,
                teacherId: messageData.teacherId,
                subject: messageData.subject,
                message: messageData.message,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            const docRef = await db.collection('messages').add(message);
            
            await logger.logDatabase('CREATE', 'messages', { messageId: docRef.id });
            return { success: true, messageId: docRef.id };
        } catch (error) {
            await logger.error('SEND_MESSAGE_FAILED', { error: error.message });
            throw error;
        }
    }

    /**
     * Get sent messages
     * @param {string} studentId - Student user ID
     * @returns {Promise<Array>} List of messages
     */
    async getSentMessages(studentId) {
        try {
            await logger.info('GET_SENT_MESSAGES', { studentId });

            const snapshot = await db.collection('messages')
                .where('studentId', '==', studentId)
                .orderBy('createdAt', 'desc')
                .get();

            const messages = [];
            for (const doc of snapshot.docs) {
                const messageData = { id: doc.id, ...doc.data() };
                
                // Get teacher details
                const teacherDoc = await db.collection('users').doc(messageData.teacherId).get();
                if (teacherDoc.exists) {
                    messageData.teacherName = teacherDoc.data().name;
                    messageData.teacherEmail = teacherDoc.data().email;
                }

                messages.push(messageData);
            }

            await logger.logDatabase('READ', 'messages', { count: messages.length });
            return messages;
        } catch (error) {
            await logger.error('GET_SENT_MESSAGES_FAILED', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Cancel appointment (student can cancel pending appointments)
     * @param {string} appointmentId - Appointment ID
     * @returns {Promise<void>}
     */
    async cancelAppointment(appointmentId) {
        try {
            await logger.info('STUDENT_CANCEL_APPOINTMENT', { appointmentId });

            // Check if appointment is still pending
            const doc = await db.collection('appointments').doc(appointmentId).get();
            if (!doc.exists) {
                throw new Error('Appointment not found');
            }

            const appointment = doc.data();
            if (appointment.status !== 'pending') {
                throw new Error('Can only cancel pending appointments');
            }

            await db.collection('appointments').doc(appointmentId).update({
                status: 'cancelled',
                cancellationReason: 'Cancelled by student',
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('STUDENT_CANCEL_APPOINTMENT', appointmentId, { 
                status: 'cancelled' 
            });
            return { success: true };
        } catch (error) {
            await logger.error('STUDENT_CANCEL_APPOINTMENT_FAILED', { 
                appointmentId, 
                error: error.message 
            });
            throw error;
        }
    }

    /**
     * Get teacher details
     * @param {string} teacherId - Teacher user ID
     * @returns {Promise<object>} Teacher details
     */
    async getTeacherDetails(teacherId) {
        try {
            await logger.info('GET_TEACHER_DETAILS', { teacherId });

            const doc = await db.collection('users').doc(teacherId).get();
            
            if (!doc.exists) {
                throw new Error('Teacher not found');
            }

            return { id: doc.id, ...doc.data() };
        } catch (error) {
            await logger.error('GET_TEACHER_DETAILS_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const studentService = new StudentService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = studentService;
}
