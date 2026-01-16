# Student-Teacher Booking Appointment System

![Project Status](https://img.shields.io/badge/status-active-success)
![License](https://img.shields.io/badge/license-MIT-blue)
![Versions](https://img.shields.io/badge/versions-Firebase%20%7C%20LocalStorage-blue)

A comprehensive web-based appointment booking system that facilitates efficient scheduling between students and teachers. **Available in TWO versions:**

## 🎯 Choose Your Version

### 🔥 Firebase Version (Cloud-Based)
- ✅ Production-ready with real-time sync
- ✅ Multi-user collaboration across devices
- ✅ 1 GB storage, email verification, server security
- ⚙️ Setup time: 15-30 minutes
- 📖 **Setup Guide:** [FIREBASE_SETUP.md](FIREBASE_SETUP.md)

### 💾 LocalStorage Version (Browser-Based) **⭐ NEW!**
- ✅ **Zero configuration** - works instantly!
- ✅ Offline-first, no internet required
- ✅ 100% free forever, lightning fast (<1ms)
- ✅ Perfect for demos, learning, prototypes
- 🚀 Setup time: 30 seconds
- 📖 **Setup Guide:** [LOCALSTORAGE_SETUP.md](LOCALSTORAGE_SETUP.md)
- 🎮 **Live Demo:** Open [demo.html](demo.html) after starting server

**📚 Quick Reference:** [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | **⚖️ Comparison:** [COMPARISON.md](COMPARISON.md)

---

## 🚀 Quick Start

### LocalStorage Version (Instant):
```bash
python -m http.server 8080
# Open: http://localhost:8080/demo.html
# Login: admin@test.com / Admin@123
```

### Firebase Version (Requires Setup):
See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for complete instructions.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [System Architecture](#system-architecture)
- [Installation & Setup](#installation--setup)
- [Usage Guide](#usage-guide)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

This appointment booking system streamlines the process of scheduling meetings between students and teachers. It eliminates the need for traditional queueing systems and provides a modern, web-based solution accessible from any device with internet connectivity.

### Problem Statement

Traditional appointment systems are inefficient, time-consuming, and lack real-time updates. This system addresses these issues by providing:
- Online appointment scheduling
- Real-time availability tracking
- Instant notifications
- Mobile and web accessibility
- Secure authentication and authorization

## ✨ Features

### Admin Features
- ✅ Add, update, and delete teachers
- ✅ Approve student registrations
- ✅ View system statistics and dashboard
- ✅ Manage all appointments
- ✅ Full system control

### Teacher Features
- ✅ View all appointment requests
- ✅ Approve/reject appointments
- ✅ View student messages
- ✅ Mark appointments as complete
- ✅ Update profile information
- ✅ Schedule management

### Student Features
- ✅ Search for teachers by name, department, or subject
- ✅ Book appointments with teachers
- ✅ Send messages to teachers
- ✅ View appointment status
- ✅ Cancel pending appointments
- ✅ Track appointment history

## 🛠 Technologies Used

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Structure and markup |
| **CSS3** | Styling and responsive design |
| **JavaScript (ES6+)** | Client-side logic and interactions |
| **Firebase Authentication** | User authentication and authorization |
| **Cloud Firestore** | Real-time database |
| **Firebase Hosting** | Web hosting (optional) |

## 🏗 System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client Layer (Browser)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  Admin   │  │ Teacher  │  │ Student  │              │
│  │Dashboard │  │Dashboard │  │Dashboard │              │
│  └─────┬────┘  └─────┬────┘  └─────┬────┘              │
└────────┼─────────────┼─────────────┼────────────────────┘
         │             │             │
         └─────────────┴─────────────┘
                       │
         ┌─────────────▼─────────────┐
         │   Application Services    │
         │  ┌──────────────────────┐ │
         │  │  Auth Service        │ │
         │  │  Admin Service       │ │
         │  │  Teacher Service     │ │
         │  │  Student Service     │ │
         │  │  Logger Service      │ │
         │  └──────────────────────┘ │
         └─────────────┬─────────────┘
                       │
         ┌─────────────▼─────────────┐
         │      Firebase Backend     │
         │  ┌──────────────────────┐ │
         │  │  Authentication      │ │
         │  │  Firestore Database  │ │
         │  │  Security Rules      │ │
         │  └──────────────────────┘ │
         └───────────────────────────┘
```

### Database Schema

#### Collections

**users**
```javascript
{
  uid: string,
  email: string,
  name: string,
  role: 'admin' | 'teacher' | 'student',
  approved: boolean,
  // Teacher-specific fields
  department: string,
  subject: string,
  qualification: string,
  phone: string,
  officeLocation: string,
  // Student-specific fields
  studentId: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**appointments**
```javascript
{
  studentId: string (ref),
  teacherId: string (ref),
  appointmentDate: timestamp,
  appointmentTime: string,
  purpose: string,
  status: 'pending' | 'approved' | 'cancelled' | 'completed',
  cancellationReason: string (optional),
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**messages**
```javascript
{
  studentId: string (ref),
  teacherId: string (ref),
  subject: string,
  message: string,
  createdAt: timestamp
}
```

**logs**
```javascript
{
  timestamp: string,
  level: 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG',
  action: string,
  details: object,
  userAgent: string,
  url: string
}
```

## 📦 Installation & Setup

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Firebase account
- Git (for version control)
- Text editor (VS Code recommended)

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/student-teacher-booking-appointment.git
cd student-teacher-booking-appointment
```

### Step 2: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Email/Password sign-in method
4. Create **Firestore Database** in production mode
5. Get your Firebase configuration from Project Settings → General → Your apps → Web app

### Step 3: Configure Firebase

Edit `js/config/firebase-config.js` and replace with your Firebase credentials:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### Step 4: Setup Firestore Security Rules

In Firebase Console → Firestore Database → Rules, add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth.uid == userId || 
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow delete: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Appointments collection
    match /appointments/{appointmentId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null;
    }
    
    // Messages collection
    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
    
    // Logs collection
    match /logs/{logId} {
      allow write: if request.auth != null;
      allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

### Step 5: Create Admin User

Since the first admin cannot be created through the UI, create it manually in Firebase:

1. Go to Authentication → Users → Add user
2. Create user with email and password
3. Copy the UID
4. Go to Firestore → users collection → Add document
5. Document ID: (paste the UID)
6. Fields:
   ```
   uid: [UID]
   email: admin@example.com
   name: System Admin
   role: admin
   approved: true
   createdAt: [current timestamp]
   updatedAt: [current timestamp]
   ```

### Step 6: Run the Application

#### Option 1: Using Live Server (VS Code)

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

#### Option 2: Using Python HTTP Server

```bash
python -m http.server 8080
```

Then open browser to `http://localhost:8080`

#### Option 3: Using Node.js HTTP Server

```bash
npx http-server -p 8080
```

## 📖 Usage Guide

### For Students

1. **Register**
   - Click "Register" on homepage
   - Fill in registration form
   - Wait for admin approval

2. **Login**
   - After approval, login with credentials
   - Select "Student" role

3. **Search Teachers**
   - Use search bar to find teachers
   - Search by name, department, or subject

4. **Book Appointment**
   - Click "Book Appointment" on teacher card
   - Select date and time
   - Enter purpose
   - Submit request

5. **Send Message**
   - Click "Send Message" on teacher card
   - Enter subject and message
   - Submit

### For Teachers

1. **Login**
   - Login with credentials provided by admin
   - Select "Teacher" role

2. **Manage Appointments**
   - View all appointment requests
   - Approve or reject requests
   - Mark completed appointments

3. **View Messages**
   - Check messages from students
   - Review student queries

### For Admin

1. **Login**
   - Login with admin credentials
   - Select "Admin" role

2. **Approve Students**
   - Review pending registrations
   - Approve or reject students

3. **Manage Teachers**
   - Add new teachers
   - Update teacher information
   - Delete teachers

## 📁 Project Structure

```
student-teacher-booking-appointment/
├── index.html                      # Landing page
├── package.json                    # Project metadata
├── .gitignore                      # Git ignore rules
├── README.md                       # This file
├── ARCHITECTURE.md                 # Detailed architecture document
├── LLD.md                         # Low-level design document
├── TEST_CASES.md                  # Test cases and scenarios
│
├── css/
│   ├── styles.css                 # Global styles
│   ├── home.css                   # Home page styles
│   └── dashboard.css              # Dashboard styles
│
├── js/
│   ├── config/
│   │   └── firebase-config.js     # Firebase configuration
│   │
│   ├── utils/
│   │   └── logger.js              # Logging utility
│   │
│   ├── services/
│   │   ├── auth-service.js        # Authentication service
│   │   ├── admin-service.js       # Admin operations
│   │   ├── teacher-service.js     # Teacher operations
│   │   └── student-service.js     # Student operations
│   │
│   └── pages/
│       ├── login.js               # Login page controller
│       ├── register.js            # Registration controller
│       ├── admin-dashboard.js     # Admin dashboard controller
│       ├── teacher-dashboard.js   # Teacher dashboard controller
│       └── student-dashboard.js   # Student dashboard controller
│
└── pages/
    ├── login.html                 # Login page
    ├── student-register.html      # Student registration
    ├── admin-dashboard.html       # Admin dashboard
    ├── teacher-dashboard.html     # Teacher dashboard
    └── student-dashboard.html     # Student dashboard
```

## 🧪 Testing

### Manual Testing Checklist

See [TEST_CASES.md](TEST_CASES.md) for comprehensive test cases.

### Test User Credentials (After Setup)

```
Admin:
Email: admin@example.com
Password: [your admin password]

Teacher (create via admin):
Email: teacher@example.com
Password: [set by admin]

Student (register via form):
Email: student@example.com
Password: [set during registration]
```

## 🚀 Deployment

### Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase:
```bash
firebase init hosting
```

4. Deploy:
```bash
firebase deploy
```

### GitHub Pages

1. Push code to GitHub repository
2. Go to Settings → Pages
3. Select branch and folder
4. Save and access via provided URL

Note: Firebase configuration must be public for client-side access.

## 🔒 Security Considerations

1. **Authentication**: All routes protected with Firebase Authentication
2. **Authorization**: Role-based access control implemented
3. **Data Validation**: Input validation on both client and server
4. **Logging**: All actions logged for audit trail
5. **HTTPS**: Use HTTPS in production
6. **Environment Variables**: Keep sensitive data secure

## 📊 Performance Optimization

- Modular JavaScript for better code splitting
- CSS optimization and minification
- Lazy loading for images
- Firebase query optimization with indexes
- Client-side caching

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Firebase documentation
- MDN Web Docs
- Stack Overflow community

## 📞 Contact

Project Link: [https://github.com/yourusername/student-teacher-booking-appointment](https://github.com/yourusername/student-teacher-booking-appointment)

---

**Note**: This is an educational project. Ensure proper security measures before deploying to production.
