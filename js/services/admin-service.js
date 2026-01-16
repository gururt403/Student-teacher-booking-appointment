/**
 * Admin Service Module
 * Handles all admin-related operations
 */

class AdminService {
    /**
     * Get all pending student registrations
     * @returns {Promise<Array>} List of pending students
     */
    async getPendingStudents() {
        try {
            await logger.info('GET_PENDING_STUDENTS');
            
            const snapshot = await db.collection('users')
                .where('role', '==', 'student')
                .where('approved', '==', false)
                .get();

            const students = [];
            snapshot.forEach(doc => {
                students.push({ id: doc.id, ...doc.data() });
            });

            await logger.logDatabase('READ', 'users', { count: students.length });
            return students;
        } catch (error) {
            await logger.error('GET_PENDING_STUDENTS_FAILED', { error: error.message });
            throw error;
        }
    }

    /**
     * Approve student registration
     * @param {string} studentId - Student user ID
     * @returns {Promise<void>}
     */
    async approveStudent(studentId) {
        try {
            await logger.info('APPROVE_STUDENT', { studentId });

            await db.collection('users').doc(studentId).update({
                approved: true,
                approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('APPROVE_STUDENT', studentId, { approved: true });
            return { success: true };
        } catch (error) {
            await logger.error('APPROVE_STUDENT_FAILED', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Reject/Delete student registration
     * @param {string} studentId - Student user ID
     * @returns {Promise<void>}
     */
    async rejectStudent(studentId) {
        try {
            await logger.info('REJECT_STUDENT', { studentId });

            // Delete user document
            await db.collection('users').doc(studentId).delete();

            await logger.logUserAction('REJECT_STUDENT', studentId, { deleted: true });
            return { success: true };
        } catch (error) {
            await logger.error('REJECT_STUDENT_FAILED', { studentId, error: error.message });
            throw error;
        }
    }

    /**
     * Add new teacher
     * @param {object} teacherData - Teacher information
     * @returns {Promise<object>} Created teacher object
     */
    async addTeacher(teacherData) {
        try {
            await logger.info('ADD_TEACHER', { email: teacherData.email });

            // Create user in Firebase Auth
            const userCredential = await auth.createUserWithEmailAndPassword(
                teacherData.email, 
                teacherData.password
            );
            const user = userCredential.user;

            // Store teacher data in Firestore
            const teacher = {
                uid: user.uid,
                email: teacherData.email,
                name: teacherData.name,
                department: teacherData.department,
                subject: teacherData.subject,
                qualification: teacherData.qualification,
                phone: teacherData.phone,
                officeLocation: teacherData.officeLocation,
                role: 'teacher',
                approved: true,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            await db.collection('users').doc(user.uid).set(teacher);
            await logger.logDatabase('CREATE', 'users', { userId: user.uid, role: 'teacher' });

            return { success: true, teacher };
        } catch (error) {
            await logger.error('ADD_TEACHER_FAILED', { email: teacherData.email, error: error.message });
            throw error;
        }
    }

    /**
     * Get all teachers
     * @returns {Promise<Array>} List of teachers
     */
    async getAllTeachers() {
        try {
            await logger.info('GET_ALL_TEACHERS');

            const snapshot = await db.collection('users')
                .where('role', '==', 'teacher')
                .get();

            const teachers = [];
            snapshot.forEach(doc => {
                teachers.push({ id: doc.id, ...doc.data() });
            });

            await logger.logDatabase('READ', 'users', { count: teachers.length });
            return teachers;
        } catch (error) {
            await logger.error('GET_ALL_TEACHERS_FAILED', { error: error.message });
            throw error;
        }
    }

    /**
     * Update teacher information
     * @param {string} teacherId - Teacher user ID
     * @param {object} updateData - Updated teacher data
     * @returns {Promise<void>}
     */
    async updateTeacher(teacherId, updateData) {
        try {
            await logger.info('UPDATE_TEACHER', { teacherId });

            await db.collection('users').doc(teacherId).update({
                ...updateData,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            await logger.logUserAction('UPDATE_TEACHER', teacherId, updateData);
            return { success: true };
        } catch (error) {
            await logger.error('UPDATE_TEACHER_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Delete teacher
     * @param {string} teacherId - Teacher user ID
     * @returns {Promise<void>}
     */
    async deleteTeacher(teacherId) {
        try {
            await logger.info('DELETE_TEACHER', { teacherId });

            // Delete all related appointments
            const appointmentsSnapshot = await db.collection('appointments')
                .where('teacherId', '==', teacherId)
                .get();

            const batch = db.batch();
            appointmentsSnapshot.forEach(doc => {
                batch.delete(doc.ref);
            });

            // Delete user document
            batch.delete(db.collection('users').doc(teacherId));

            await batch.commit();

            await logger.logUserAction('DELETE_TEACHER', teacherId, { deleted: true });
            return { success: true };
        } catch (error) {
            await logger.error('DELETE_TEACHER_FAILED', { teacherId, error: error.message });
            throw error;
        }
    }

    /**
     * Get dashboard statistics
     * @returns {Promise<object>} Dashboard statistics
     */
    async getDashboardStats() {
        try {
            await logger.info('GET_DASHBOARD_STATS');

            const [studentsSnapshot, teachersSnapshot, appointmentsSnapshot, pendingSnapshot] = await Promise.all([
                db.collection('users').where('role', '==', 'student').where('approved', '==', true).get(),
                db.collection('users').where('role', '==', 'teacher').get(),
                db.collection('appointments').get(),
                db.collection('users').where('role', '==', 'student').where('approved', '==', false).get()
            ]);

            const stats = {
                totalStudents: studentsSnapshot.size,
                totalTeachers: teachersSnapshot.size,
                totalAppointments: appointmentsSnapshot.size,
                pendingApprovals: pendingSnapshot.size
            };

            await logger.logDatabase('READ', 'dashboard_stats', stats);
            return stats;
        } catch (error) {
            await logger.error('GET_DASHBOARD_STATS_FAILED', { error: error.message });
            throw error;
        }
    }
}

// Create singleton instance
const adminService = new AdminService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = adminService;
}
