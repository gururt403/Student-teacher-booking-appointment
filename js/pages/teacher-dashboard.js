/**
 * Teacher Dashboard Page Controller
 */

let allAppointments = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', async function() {
    // Protect page - only teachers can access
    authService.protectPage('teacher');

    // Display teacher name
    const currentUser = authService.getCurrentUser();
    document.getElementById('teacherName').textContent = `Welcome, ${currentUser.name || currentUser.email}`;

    // Load data
    await loadAppointments();
    await loadMessages();
    await loadProfile();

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

    // Cancel form
    document.getElementById('cancelForm').addEventListener('submit', handleCancelAppointment);
}

/**
 * Load appointments
 */
async function loadAppointments() {
    try {
        const currentUser = authService.getCurrentUser();
        allAppointments = await teacherService.getTeacherAppointments(currentUser.uid);
        displayAppointments();
    } catch (error) {
        console.error('Error loading appointments:', error);
        showAlert('Failed to load appointments', 'error');
    }
}

/**
 * Display appointments based on current filter
 */
function displayAppointments() {
    const tbody = document.getElementById('appointmentsBody');
    
    let filteredAppointments = allAppointments;
    if (currentFilter !== 'all') {
        filteredAppointments = allAppointments.filter(apt => apt.status === currentFilter);
    }

    if (filteredAppointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No appointments found</td></tr>';
        return;
    }

    tbody.innerHTML = filteredAppointments.map(appointment => {
        const date = appointment.appointmentDate.toDate 
            ? appointment.appointmentDate.toDate().toLocaleDateString() 
            : new Date(appointment.appointmentDate).toLocaleDateString();

        const statusBadge = getStatusBadge(appointment.status);
        const actions = getAppointmentActions(appointment);

        return `
            <tr>
                <td>${appointment.studentName || 'Unknown'}</td>
                <td>${date}</td>
                <td>${appointment.appointmentTime}</td>
                <td>${appointment.purpose || 'N/A'}</td>
                <td>${statusBadge}</td>
                <td>${actions}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Get status badge HTML
 */
function getStatusBadge(status) {
    const badges = {
        'pending': '<span style="background: #f39c12; color: white; padding: 0.25rem 0.75rem; border-radius: 4px;">Pending</span>',
        'approved': '<span style="background: #50c878; color: white; padding: 0.25rem 0.75rem; border-radius: 4px;">Approved</span>',
        'cancelled': '<span style="background: #e74c3c; color: white; padding: 0.25rem 0.75rem; border-radius: 4px;">Cancelled</span>',
        'completed': '<span style="background: #3498db; color: white; padding: 0.25rem 0.75rem; border-radius: 4px;">Completed</span>'
    };
    return badges[status] || status;
}

/**
 * Get appointment action buttons
 */
function getAppointmentActions(appointment) {
    if (appointment.status === 'pending') {
        return `
            <button class="btn btn-success" onclick="approveAppointment('${appointment.id}')">Approve</button>
            <button class="btn btn-danger" onclick="openCancelModal('${appointment.id}')">Reject</button>
        `;
    } else if (appointment.status === 'approved') {
        return `
            <button class="btn btn-primary" onclick="completeAppointment('${appointment.id}')">Mark Complete</button>
            <button class="btn btn-danger" onclick="openCancelModal('${appointment.id}')">Cancel</button>
        `;
    } else {
        return '<span style="color: #999;">No actions</span>';
    }
}

/**
 * Filter appointments
 */
function filterAppointments(status) {
    currentFilter = status;
    displayAppointments();
}

/**
 * Approve appointment
 */
async function approveAppointment(appointmentId) {
    if (!confirm('Are you sure you want to approve this appointment?')) return;

    try {
        await teacherService.approveAppointment(appointmentId);
        showAlert('Appointment approved successfully!', 'success');
        await loadAppointments();
    } catch (error) {
        console.error('Error approving appointment:', error);
        showAlert('Failed to approve appointment', 'error');
    }
}

/**
 * Open cancel modal
 */
function openCancelModal(appointmentId) {
    document.getElementById('cancelAppointmentId').value = appointmentId;
    document.getElementById('cancelModal').style.display = 'block';
}

/**
 * Close cancel modal
 */
function closeCancelModal() {
    document.getElementById('cancelModal').style.display = 'none';
    document.getElementById('cancelForm').reset();
}

/**
 * Handle cancel appointment
 */
async function handleCancelAppointment(e) {
    e.preventDefault();

    const appointmentId = document.getElementById('cancelAppointmentId').value;
    const reason = document.getElementById('cancelReason').value.trim();

    try {
        await teacherService.cancelAppointment(appointmentId, reason);
        showAlert('Appointment cancelled successfully', 'success');
        closeCancelModal();
        await loadAppointments();
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        showAlert('Failed to cancel appointment', 'error');
    }
}

/**
 * Complete appointment
 */
async function completeAppointment(appointmentId) {
    if (!confirm('Mark this appointment as completed?')) return;

    try {
        await teacherService.completeAppointment(appointmentId);
        showAlert('Appointment marked as completed', 'success');
        await loadAppointments();
    } catch (error) {
        console.error('Error completing appointment:', error);
        showAlert('Failed to complete appointment', 'error');
    }
}

/**
 * Load messages
 */
async function loadMessages() {
    try {
        const currentUser = authService.getCurrentUser();
        const messages = await teacherService.getTeacherMessages(currentUser.uid);
        
        const container = document.getElementById('messagesContainer');

        if (messages.length === 0) {
            container.innerHTML = '<p class="text-center">No messages yet</p>';
            return;
        }

        container.innerHTML = messages.map(msg => {
            const date = msg.createdAt?.toDate 
                ? msg.createdAt.toDate().toLocaleString() 
                : 'Unknown date';

            return `
                <div class="card" style="margin-bottom: 1rem;">
                    <div class="flex-between">
                        <div>
                            <h4>${msg.studentName || 'Unknown Student'}</h4>
                            <p style="color: #666; font-size: 0.9rem;">${msg.studentEmail}</p>
                        </div>
                        <small style="color: #999;">${date}</small>
                    </div>
                    <div style="margin-top: 1rem;">
                        <strong>Subject:</strong> ${msg.subject || 'No subject'}
                    </div>
                    <div style="margin-top: 0.5rem;">
                        <strong>Message:</strong><br>
                        ${msg.message}
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading messages:', error);
        showAlert('Failed to load messages', 'error');
    }
}

/**
 * Load profile
 */
async function loadProfile() {
    try {
        const currentUser = authService.getCurrentUser();
        const profile = await teacherService.getTeacherProfile(currentUser.uid);
        
        const container = document.getElementById('profileContainer');
        
        container.innerHTML = `
            <div class="form-group">
                <label><strong>Name:</strong></label>
                <p>${profile.name}</p>
            </div>
            <div class="form-group">
                <label><strong>Email:</strong></label>
                <p>${profile.email}</p>
            </div>
            <div class="form-group">
                <label><strong>Department:</strong></label>
                <p>${profile.department}</p>
            </div>
            <div class="form-group">
                <label><strong>Subject:</strong></label>
                <p>${profile.subject}</p>
            </div>
            <div class="form-group">
                <label><strong>Qualification:</strong></label>
                <p>${profile.qualification}</p>
            </div>
            <div class="form-group">
                <label><strong>Phone:</strong></label>
                <p>${profile.phone}</p>
            </div>
            <div class="form-group">
                <label><strong>Office Location:</strong></label>
                <p>${profile.officeLocation}</p>
            </div>
        `;
    } catch (error) {
        console.error('Error loading profile:', error);
        showAlert('Failed to load profile', 'error');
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
        'appointments': 'appointmentsTab',
        'messages': 'messagesTab',
        'profile': 'profileTab'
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

// Make functions available globally
window.filterAppointments = filterAppointments;
window.approveAppointment = approveAppointment;
window.openCancelModal = openCancelModal;
window.closeCancelModal = closeCancelModal;
window.completeAppointment = completeAppointment;
