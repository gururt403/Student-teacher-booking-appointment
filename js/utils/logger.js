/**
 * Logger Utility Module
 * Provides comprehensive logging functionality for all application activities
 * Logs are stored in Firestore for audit trails and debugging
 */

class Logger {
    constructor() {
        this.logLevel = {
            INFO: 'INFO',
            WARNING: 'WARNING',
            ERROR: 'ERROR',
            DEBUG: 'DEBUG'
        };
        this.consoleEnabled = true;
    }

    /**
     * Format log message with timestamp
     * @param {string} level - Log level
     * @param {string} action - Action being performed
     * @param {object} details - Additional details
     * @returns {object} Formatted log entry
     */
    formatLog(level, action, details) {
        return {
            timestamp: new Date().toISOString(),
            level: level,
            action: action,
            details: details || {},
            userAgent: navigator.userAgent,
            url: window.location.href
        };
    }

    /**
     * Write log to console
     * @param {object} logEntry - Formatted log entry
     */
    logToConsole(logEntry) {
        if (!this.consoleEnabled) return;

        const message = `[${logEntry.timestamp}] [${logEntry.level}] ${logEntry.action}`;
        
        switch(logEntry.level) {
            case this.logLevel.ERROR:
                console.error(message, logEntry.details);
                break;
            case this.logLevel.WARNING:
                console.warn(message, logEntry.details);
                break;
            case this.logLevel.DEBUG:
                console.debug(message, logEntry.details);
                break;
            default:
                console.log(message, logEntry.details);
        }
    }

    /**
     * Write log to Firestore
     * @param {object} logEntry - Formatted log entry
     */
    async logToFirestore(logEntry) {
        try {
            // Check if Firebase is initialized and db exists
            if (typeof firebase !== 'undefined' && typeof db !== 'undefined' && db) {
                await db.collection('logs').add(logEntry);
            }
        } catch (error) {
            // Silently fail to avoid blocking the application
            // Only log to console in development
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                console.error('Failed to write log to Firestore:', error);
            }
        }
    }

    /**
     * Log info level message
     * @param {string} action - Action being performed
     * @param {object} details - Additional details
     */
    async info(action, details) {
        const logEntry = this.formatLog(this.logLevel.INFO, action, details);
        this.logToConsole(logEntry);
        await this.logToFirestore(logEntry);
    }

    /**
     * Log warning level message
     * @param {string} action - Action being performed
     * @param {object} details - Additional details
     */
    async warning(action, details) {
        const logEntry = this.formatLog(this.logLevel.WARNING, action, details);
        this.logToConsole(logEntry);
        await this.logToFirestore(logEntry);
    }

    /**
     * Log error level message
     * @param {string} action - Action being performed
     * @param {object} details - Additional details
     */
    async error(action, details) {
        const logEntry = this.formatLog(this.logLevel.ERROR, action, details);
        this.logToConsole(logEntry);
        await this.logToFirestore(logEntry);
    }

    /**
     * Log debug level message
     * @param {string} action - Action being performed
     * @param {object} details - Additional details
     */
    async debug(action, details) {
        const logEntry = this.formatLog(this.logLevel.DEBUG, action, details);
        this.logToConsole(logEntry);
        await this.logToFirestore(logEntry);
    }

    /**
     * Log authentication events
     * @param {string} event - Auth event type
     * @param {string} userId - User ID
     * @param {string} role - User role
     */
    async logAuth(event, userId, role) {
        await this.info(`AUTH_${event.toUpperCase()}`, {
            userId: userId,
            role: role
        });
    }

    /**
     * Log database operations
     * @param {string} operation - DB operation type
     * @param {string} collection - Collection name
     * @param {object} data - Operation data
     */
    async logDatabase(operation, collection, data) {
        await this.info(`DB_${operation.toUpperCase()}`, {
            collection: collection,
            data: data
        });
    }

    /**
     * Log user actions
     * @param {string} action - User action
     * @param {string} userId - User ID
     * @param {object} details - Action details
     */
    async logUserAction(action, userId, details) {
        await this.info(`USER_ACTION_${action.toUpperCase()}`, {
            userId: userId,
            ...details
        });
    }
}

// Create singleton instance
const logger = new Logger();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = logger;
}
