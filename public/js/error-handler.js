// Global Error Handler for EduCloud ERP

class ErrorHandler {
    constructor() {
        this.setupGlobalErrorHandling();
        this.errorLog = [];
    }

    setupGlobalErrorHandling() {
        // Handle JavaScript errors
        window.addEventListener('error', (event) => {
            this.logError({
                type: 'JavaScript Error',
                message: event.message,
                filename: event.filename,
                line: event.lineno,
                column: event.colno,
                stack: event.error?.stack,
                timestamp: new Date().toISOString()
            });
        });

        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.logError({
                type: 'Unhandled Promise Rejection',
                message: event.reason?.message || event.reason,
                stack: event.reason?.stack,
                timestamp: new Date().toISOString()
            });
        });

        // Handle network errors
        this.setupNetworkErrorHandling();
    }

    setupNetworkErrorHandling() {
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                
                if (!response.ok) {
                    this.logError({
                        type: 'Network Error',
                        message: `HTTP ${response.status}: ${response.statusText}`,
                        url: args[0],
                        status: response.status,
                        timestamp: new Date().toISOString()
                    });
                }
                
                return response;
            } catch (error) {
                this.logError({
                    type: 'Network Error',
                    message: error.message,
                    url: args[0],
                    timestamp: new Date().toISOString()
                });
                throw error;
            }
        };
    }

    logError(errorInfo) {
        // Add to error log
        this.errorLog.push(errorInfo);
        
        // Keep only last 50 errors
        if (this.errorLog.length > 50) {
            this.errorLog.shift();
        }

        // Log to console in development
        if (this.isDevelopment()) {
            console.error('ERP Error:', errorInfo);
        }

        // Store in localStorage for debugging
        try {
            localStorage.setItem('erp_error_log', JSON.stringify(this.errorLog));
        } catch (e) {
            // Storage might be full
        }

        // Show user-friendly error message for critical errors
        if (this.isCriticalError(errorInfo)) {
            this.showUserError(errorInfo);
        }
    }

    isCriticalError(errorInfo) {
        const criticalPatterns = [
            /network/i,
            /authentication/i,
            /permission/i,
            /server/i,
            /database/i
        ];

        return criticalPatterns.some(pattern => 
            pattern.test(errorInfo.message) || pattern.test(errorInfo.type)
        );
    }

    showUserError(errorInfo) {
        const userMessage = this.getUserFriendlyMessage(errorInfo);
        
        if (typeof showNotification === 'function') {
            showNotification(userMessage, 'error', 8000);
        } else {
            // Fallback notification
            this.showFallbackNotification(userMessage, 'error');
        }
    }

    getUserFriendlyMessage(errorInfo) {
        const messageMap = {
            'Network Error': 'Connection problem. Please check your internet and try again.',
            'JavaScript Error': 'Something went wrong. Please refresh the page.',
            'Authentication Error': 'Please log in again to continue.',
            'Permission Error': 'You don\'t have permission to perform this action.',
            'Validation Error': 'Please check your input and try again.'
        };

        return messageMap[errorInfo.type] || 'An unexpected error occurred. Please try again.';
    }

    showFallbackNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm ${
            type === 'error' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
        }`;
        
        notification.innerHTML = `
            <div class="flex items-start">
                <i class="fas fa-exclamation-circle mr-3 mt-1"></i>
                <div class="flex-1">
                    <p class="font-medium">${message}</p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        class="ml-3 text-white hover:text-gray-200">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 8000);
    }

    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1' ||
               window.location.hostname.includes('dev');
    }

    // Form validation error handling
    handleFormError(form, errors) {
        // Clear previous errors
        form.querySelectorAll('.error-message').forEach(el => el.remove());
        form.querySelectorAll('.border-red-500').forEach(el => {
            el.classList.remove('border-red-500');
        });

        // Show new errors
        Object.keys(errors).forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (field) {
                field.classList.add('border-red-500');
                
                const errorDiv = document.createElement('div');
                errorDiv.className = 'error-message text-red-500 text-sm mt-1';
                errorDiv.textContent = errors[fieldName];
                
                field.parentNode.appendChild(errorDiv);
            }
        });

        // Scroll to first error
        const firstError = form.querySelector('.border-red-500');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstError.focus();
        }
    }

    // API error handling
    handleAPIError(error, context = '') {
        let message = 'An error occurred';
        let type = 'error';

        if (error.status === 401) {
            message = 'Please log in to continue';
            // Redirect to login after showing message
            setTimeout(() => {
                window.location.href = '/login';
            }, 2000);
        } else if (error.status === 403) {
            message = 'You don\'t have permission to perform this action';
        } else if (error.status === 404) {
            message = 'The requested resource was not found';
        } else if (error.status >= 500) {
            message = 'Server error. Please try again later';
        } else if (error.message) {
            message = error.message;
        }

        if (context) {
            message = `${context}: ${message}`;
        }

        this.logError({
            type: 'API Error',
            message: message,
            status: error.status,
            context: context,
            timestamp: new Date().toISOString()
        });

        if (typeof showNotification === 'function') {
            showNotification(message, type);
        }

        return message;
    }

    // Get error log for debugging
    getErrorLog() {
        return this.errorLog;
    }

    // Clear error log
    clearErrorLog() {
        this.errorLog = [];
        localStorage.removeItem('erp_error_log');
    }

    // Export error log
    exportErrorLog() {
        const logData = {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            errors: this.errorLog
        };

        const blob = new Blob([JSON.stringify(logData, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `erp-error-log-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Create global error handler instance
window.errorHandler = new ErrorHandler();

// Utility functions for easy error handling
window.handleError = (error, context) => window.errorHandler.handleAPIError(error, context);
window.handleFormError = (form, errors) => window.errorHandler.handleFormError(form, errors);

console.log('🛡️ Error handler initialized');