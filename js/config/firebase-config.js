/**
 * Firebase Configuration
 * 
 * IMPORTANT: Replace these values with your own Firebase project credentials
 * Get these from: Firebase Console > Project Settings > Your Apps > Web App
 * 
 * Steps to set up Firebase:
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a new project or select existing project
 * 3. Add a web app to your project
 * 4. Copy the configuration object
 * 5. Replace the values below
 * 6. Enable Authentication (Email/Password) in Firebase Console
 * 7. Create Firestore Database in Firebase Console
 */

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
    measurementId: "YOUR_MEASUREMENT_ID"
};

// Initialize Firebase
let app, auth, db;

try {
    // Only initialize if Firebase is loaded
    if (typeof firebase !== 'undefined') {
        app = firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();
        
        console.log('Firebase initialized successfully');
    } else {
        console.warn('Firebase SDK not loaded yet');
    }
} catch (error) {
    console.error('Error initializing Firebase:', error);
    // Don't throw error to prevent breaking the page
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { app, auth, db };
}
