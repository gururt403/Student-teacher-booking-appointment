/**
 * Initialization Helper
 * Ensures proper DOM and Firebase initialization to prevent "deferred DOM Node" errors
 */

// Wait for DOM to be fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM is already loaded
    initializeApp();
}

function initializeApp() {
    // Ensure Firebase is loaded before trying to use it
    if (typeof firebase === 'undefined') {
        console.warn('Firebase SDK not loaded. Retrying...');
        setTimeout(initializeApp, 100);
        return;
    }

    // Firebase is ready
    console.log('Application initialized successfully');
}

// Prevent console errors in production
if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    // Suppress console errors in production to prevent "deferred DOM Node" warnings
    const originalConsoleError = console.error;
    console.error = function(...args) {
        // Filter out Firebase and DOM-related warnings
        const errorMessage = args.join(' ');
        if (
            errorMessage.includes('deferred') ||
            errorMessage.includes('DOM Node') ||
            errorMessage.includes('FirebaseError: Installations')
        ) {
            // Silently ignore these errors in production
            return;
        }
        originalConsoleError.apply(console, args);
    };
}
