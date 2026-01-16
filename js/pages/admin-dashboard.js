/**
 * Admin Dashboard Page Controller
 */

document.addEventListener('DOMContentLoaded', async function() {
    // Protect page - only admins can access
    authService.protectPage('admin');

    // Display admin name
    const currentUser = authService.getCurrentUser();
    document.getElementById('adminName').textContent = `Welcome, ${currentUser.name || currentUser.email}`;

    // Load dashboard data
    await loadDashboardStats();
    await loadPendingStudents();
    await loadAllTeachers();

    // Setup event listeners
    setupEventListeners();
});

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Add teacher form
    document.getElementById('addTeacherForm').addEventListener('submit', handleAddTeacher);

    // Edit teacher form
    document.getElementById('editTeacherForm').addEventListener('submit', handleUpdateTeacher);

    // Close modal
    document.querySelector('.close').addEventListener('click', closeEditModal);
}

/**
 * Load dashboard statistics
 */
async function loadDashboardStats() {
    try {
        const stats = await adminService.getDashboardStats();
        
        document.getElementById('totalStudents').textContent = stats.totalStudents;
        document.getElementById('totalTeachers').textContent = stats.totalTeachers;
        document.getElementById('totalAppointments').textContent = stats.totalAppointments;
        document.getElementById('pendingApprovals').textContent = stats.pendingApprovals;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showAlert('Failed to load dashboard statistics', 'error');
    }
}

/**
 * Load pending student registrations
 */
async function loadPendingStudents() {
    try {
        const students = await adminService.getPendingStudents();
        const tbody = document.getElementById('pendingStudentsBody');

        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No pending approvals</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.name}</td>
                <td>${student.studentId}</td>
                <td>${student.email}</td>
                <td>${student.department}</td>
                <td>${student.phone}</td>
                <td>
                    <button class="btn btn-success" onclick="approveStudent('${student.id}')">Approve</button>
                    <button class="btn btn-danger" onclick="rejectStudent('${student.id}')">Reject</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading pending students:', error);
        showAlert('Failed to load pending students', 'error');
    }
}

/**
 * Load all teachers
 */
async function loadAllTeachers() {
    try {
        const teachers = await adminService.getAllTeachers();
        const tbody = document.getElementById('teachersBody');

        if (teachers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No teachers found</td></tr>';
            return;
        }

        tbody.innerHTML = teachers.map(teacher => `
            <tr>
                <td>${teacher.name}</td>
                <td>${teacher.email}</td>
                <td>${teacher.department}</td>
                <td>${teacher.subject}</td>
                <td>${teacher.phone}</td>
                <td>${teacher.officeLocation}</td>
                <td>
                    <button class="btn btn-primary" onclick="openEditModal('${teacher.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteTeacher('${teacher.id}')">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading teachers:', error);
        showAlert('Failed to load teachers', 'error');
    }
}

/**
 * Approve student registration
 */
async function approveStudent(studentId) {
    if (!confirm('Are you sure you want to approve this student?')) return;

    try {
        await adminService.approveStudent(studentId);
        showAlert('Student approved successfully!', 'success');
        await loadPendingStudents();
        await loadDashboardStats();
    } catch (error) {
        console.error('Error approving student:', error);
        showAlert('Failed to approve student', 'error');
    }
}

/**
 * Reject student registration
 */
async function rejectStudent(studentId) {
    if (!confirm('Are you sure you want to reject this student? This action cannot be undone.')) return;

    try {
        await adminService.rejectStudent(studentId);
        showAlert('Student rejected and removed', 'success');
        await loadPendingStudents();
        await loadDashboardStats();
    } catch (error) {
        console.error('Error rejecting student:', error);
        showAlert('Failed to reject student', 'error');
    }
}

/**
 * Handle add teacher form submission
 */
async function handleAddTeacher(e) {
    e.preventDefault();

    const teacherData = {
        name: document.getElementById('teacherName').value.trim(),
        email: document.getElementById('teacherEmail').value.trim(),
        password: document.getElementById('teacherPassword').value,
        department: document.getElementById('teacherDepartment').value,
        subject: document.getElementById('teacherSubject').value.trim(),
        qualification: document.getElementById('teacherQualification').value.trim(),
        phone: document.getElementById('teacherPhone').value.trim(),
        officeLocation: document.getElementById('teacherOffice').value.trim()
    };

    try {
        await adminService.addTeacher(teacherData);
        showAlert('Teacher added successfully!', 'success');
        document.getElementById('addTeacherForm').reset();
        await loadAllTeachers();
        await loadDashboardStats();
    } catch (error) {
        console.error('Error adding teacher:', error);
        let errorMessage = 'Failed to add teacher';
        
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email is already registered';
        }
        
        showAlert(errorMessage, 'error');
    }
}

/**
 * Open edit teacher modal
 */
async function openEditModal(teacherId) {
    try {
        const teachers = await adminService.getAllTeachers();
        const teacher = teachers.find(t => t.id === teacherId);

        if (!teacher) {
            showAlert('Teacher not found', 'error');
            return;
        }

        document.getElementById('editTeacherId').value = teacher.id;
        document.getElementById('editTeacherName').value = teacher.name;
        document.getElementById('editTeacherDepartment').value = teacher.department;
        document.getElementById('editTeacherSubject').value = teacher.subject;
        document.getElementById('editTeacherQualification').value = teacher.qualification;
        document.getElementById('editTeacherPhone').value = teacher.phone;
        document.getElementById('editTeacherOffice').value = teacher.officeLocation;

        document.getElementById('editTeacherModal').style.display = 'block';
    } catch (error) {
        console.error('Error opening edit modal:', error);
        showAlert('Failed to load teacher data', 'error');
    }
}

/**
 * Close edit teacher modal
 */
function closeEditModal() {
    document.getElementById('editTeacherModal').style.display = 'none';
}

/**
 * Handle update teacher form submission
 */
async function handleUpdateTeacher(e) {
    e.preventDefault();

    const teacherId = document.getElementById('editTeacherId').value;
    const updateData = {
        name: document.getElementById('editTeacherName').value.trim(),
        department: document.getElementById('editTeacherDepartment').value,
        subject: document.getElementById('editTeacherSubject').value.trim(),
        qualification: document.getElementById('editTeacherQualification').value.trim(),
        phone: document.getElementById('editTeacherPhone').value.trim(),
        officeLocation: document.getElementById('editTeacherOffice').value.trim()
    };

    try {
        await adminService.updateTeacher(teacherId, updateData);
        showAlert('Teacher updated successfully!', 'success');
        closeEditModal();
        await loadAllTeachers();
    } catch (error) {
        console.error('Error updating teacher:', error);
        showAlert('Failed to update teacher', 'error');
    }
}

/**
 * Delete teacher
 */
async function deleteTeacher(teacherId) {
    if (!confirm('Are you sure you want to delete this teacher? All their appointments will also be deleted.')) return;

    try {
        await adminService.deleteTeacher(teacherId);
        showAlert('Teacher deleted successfully', 'success');
        await loadAllTeachers();
        await loadDashboardStats();
    } catch (error) {
        console.error('Error deleting teacher:', error);
        showAlert('Failed to delete teacher', 'error');
    }
}

/**
 * Switch tabs
 */
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    const tabMap = {
        'pending': 'pendingTab',
        'teachers': 'teachersTab',
        'addTeacher': 'addTeacherTab'
    };

    document.getElementById(tabMap[tabName]).classList.add('active');
}

/**
 * Handle logout
 */
async function handleLogout(e) {
    e.preventDefault();

    if (!confirm('Are you sure you want to logout?')) return;

    try {
        await authService.logout();
        window.location.href = '../index.html';
    } catch (error) {
        console.error('Logout error:', error);
        showAlert('Failed to logout', 'error');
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

    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

// Make functions available globally for inline onclick handlers
window.approveStudent = approveStudent;
window.rejectStudent = rejectStudent;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.deleteTeacher = deleteTeacher;
