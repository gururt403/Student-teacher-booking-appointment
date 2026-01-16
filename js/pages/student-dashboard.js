/**
 * Student Dashboard Page Controller
 */

document.addEventListener('DOMContentLoaded', async function() {
    // Protect page - only students can access
    authService.protectPage('student');

    // Display student name
    const currentUser = authService.getCurrentUser();
    document.getElementById('studentName').textContent = `Welcome, ${currentUser.name || currentUser.email}`;

    // Set minimum date for appointments to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').setAttribute('min', today);

    // Load data
    await loadAppointments();
    await loadMessages();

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

    // Search on Enter key
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchTeachers();
        }
    });

    // Book appointment form
    document.getElementById('bookAppointmentForm').addEventListener('submit', handleBookAppointment);

    // Send message form
    document.getElementById('sendMessageForm').addEventListener('submit', handleSendMessage);
}

/**
 * Search for teachers
 */
async function searchTeachers() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    const container = document.getElementById('teachersContainer');

    try {
        container.innerHTML = '<p class="text-center">Searching...</p>';
        
        const teachers = await studentService.searchTeachers(searchTerm);

        if (teachers.length === 0) {
            container.innerHTML = '<p class="text-center">No teachers found</p>';
            return;
        }

        container.innerHTML = teachers.map(teacher => `
            <div class="card" style="margin-bottom: 1rem;">
                <div class="flex-between">
                    <div>
                        <h3>${teacher.name}</h3>
                        <p><strong>Department:</strong> ${teacher.department}</p>
                        <p><strong>Subject:</strong> ${teacher.subject}</p>
                        <p><strong>Qualification:</strong> ${teacher.qualification}</p>
                        <p><strong>Office:</strong> ${teacher.officeLocation}</p>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <button class="btn btn-primary" onclick="openBookModal('${teacher.id}')">
                            Book Appointment
                        </button>
                        <button class="btn btn-secondary" onclick="openMessageModal('${teacher.id}')">
                            Send Message
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error searching teachers:', error);
        showAlert('Failed to search teachers', 'error');
    }
}

/**
 * Open book appointment modal
 */
async function openBookModal(teacherId) {
    try {
        const teacher = await studentService.getTeacherDetails(teacherId);
        
        document.getElementById('bookTeacherId').value = teacher.id;
        document.getElementById('teacherInfo').innerHTML = `
            <h4>${teacher.name}</h4>
            <p>${teacher.department} - ${teacher.subject}</p>
            <p><strong>Office:</strong> ${teacher.officeLocation}</p>
        `;

        document.getElementById('bookModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading teacher details:', error);
        showAlert('Failed to load teacher details', 'error');
    }
}

/**
 * Close book appointment modal
 */
function closeBookModal() {
    document.getElementById('bookModal').style.display = 'none';
    document.getElementById('bookAppointmentForm').reset();
}

/**
 * Handle book appointment
 */
async function handleBookAppointment(e) {
    e.preventDefault();

    const currentUser = authService.getCurrentUser();
    const teacherId = document.getElementById('bookTeacherId').value;
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;
    const purpose = document.getElementById('appointmentPurpose').value.trim();

    const appointmentData = {
        studentId: currentUser.uid,
        teacherId: teacherId,
        date: date,
        time: time,
        purpose: purpose
    };

    try {
        await studentService.bookAppointment(appointmentData);
        showAlert('Appointment booked successfully! Waiting for teacher approval.', 'success');
        closeBookModal();
        await loadAppointments();
    } catch (error) {
        console.error('Error booking appointment:', error);
        showAlert('Failed to book appointment', 'error');
    }
}

/**
 * Open message modal
 */
async function openMessageModal(teacherId) {
    try {
        const teacher = await studentService.getTeacherDetails(teacherId);
        
        document.getElementById('messageTeacherId').value = teacher.id;
        document.getElementById('messageTeacherInfo').innerHTML = `
            <h4>${teacher.name}</h4>
            <p>${teacher.department} - ${teacher.subject}</p>
        `;

        document.getElementById('messageModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading teacher details:', error);
        showAlert('Failed to load teacher details', 'error');
    }
}

/**
 * Close message modal
 */
function closeMessageModal() {
    document.getElementById('messageModal').style.display = 'none';
    document.getElementById('sendMessageForm').reset();
}

/**
 * Handle send message
 */
async function handleSendMessage(e) {
    e.preventDefault();

    const currentUser = authService.getCurrentUser();
    const teacherId = document.getElementById('messageTeacherId').value;
    const subject = document.getElementById('messageSubject').value.trim();
    const message = document.getElementById('messageContent').value.trim();

    const messageData = {
        studentId: currentUser.uid,
        teacherId: teacherId,
        subject: subject,
        message: message
    };

    try {
        await studentService.sendMessage(messageData);
        showAlert('Message sent successfully!', 'success');
        closeMessageModal();
        await loadMessages();
    } catch (error) {
        console.error('Error sending message:', error);
        showAlert('Failed to send message', 'error');
    }
}

/**
 * Load appointments
 */
async function loadAppointments() {
    try {
        const currentUser = authService.getCurrentUser();
        const appointments = await studentService.getStudentAppointments(currentUser.uid);
        
        const tbody = document.getElementById('appointmentsBody');

        if (appointments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No appointments yet</td></tr>';
            return;
        }

        tbody.innerHTML = appointments.map(appointment => {
            const date = appointment.appointmentDate.toDate 
                ? appointment.appointmentDate.toDate().toLocaleDateString() 
                : new Date(appointment.appointmentDate).toLocaleDateString();

            const statusBadge = getStatusBadge(appointment.status);
            const actions = getAppointmentActions(appointment);

            return `
                <tr>
                    <td>${appointment.teacherName || 'Unknown'}</td>
                    <td>${appointment.teacherDepartment || 'N/A'}</td>
                    <td>${date}</td>
                    <td>${appointment.appointmentTime}</td>
                    <td>${appointment.purpose || 'N/A'}</td>
                    <td>${statusBadge}</td>
                    <td>${actions}</td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
        showAlert('Failed to load appointments', 'error');
    }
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
        return `<button class="btn btn-danger" onclick="cancelAppointment('${appointment.id}')">Cancel</button>`;
    } else {
        return '<span style="color: #999;">No actions</span>';
    }
}

/**
 * Cancel appointment
 */
async function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    try {
        await studentService.cancelAppointment(appointmentId);
        showAlert('Appointment cancelled successfully', 'success');
        await loadAppointments();
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        showAlert(error.message || 'Failed to cancel appointment', 'error');
    }
}

/**
 * Load messages
 */
async function loadMessages() {
    try {
        const currentUser = authService.getCurrentUser();
        const messages = await studentService.getSentMessages(currentUser.uid);
        
        const container = document.getElementById('messagesContainer');

        if (messages.length === 0) {
            container.innerHTML = '<p class="text-center">No messages sent yet</p>';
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
                            <h4>To: ${msg.teacherName || 'Unknown Teacher'}</h4>
                            <p style="color: #666; font-size: 0.9rem;">${msg.teacherEmail}</p>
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
        'search': 'searchTab',
        'appointments': 'appointmentsTab',
        'messages': 'messagesTab'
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
window.searchTeachers = searchTeachers;
window.openBookModal = openBookModal;
window.closeBookModal = closeBookModal;
window.openMessageModal = openMessageModal;
window.closeMessageModal = closeMessageModal;
window.cancelAppointment = cancelAppointment;
