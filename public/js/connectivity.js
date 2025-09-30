// EduCloud ERP - Frontend Connectivity Manager
class ConnectivityManager {
    constructor() {
        this.baseURL = window.location.origin;
        this.isOnline = navigator.onLine;
        this.retryAttempts = 3;
        this.retryDelay = 1000;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Monitor online/offline status
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.showNotification('Connection restored', 'success');
            this.retryFailedRequests();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.showNotification('Connection lost. Working offline...', 'warning');
        });

        // Monitor page visibility for reconnection
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.isOnline) {
                this.checkConnectivity();
            }
        });
    }

    async checkConnectivity() {
        try {
            const response = await fetch(`${this.baseURL}/api/auth/me`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                },
                timeout: 5000
            });

            if (response.status === 401) {
                // Token expired, redirect to login
                this.handleAuthError();
                return false;
            }

            return response.ok;
        } catch (error) {
            console.warn('Connectivity check failed:', error);
            return false;
        }
    }

    async makeRequest(method, endpoint, data = null, options = {}) {
        const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint}`;
        
        const config = {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add auth token if available
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        // Add request body for POST/PUT requests
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            config.body = JSON.stringify(data);
        }

        let lastError;
        
        // Retry logic
        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
            try {
                if (!this.isOnline) {
                    throw new Error('No internet connection');
                }

                const response = await fetch(url, config);
                
                // Handle different response statuses
                if (response.ok) {
                    const contentType = response.headers.get('content-type');
                    if (contentType && contentType.includes('application/json')) {
                        return await response.json();
                    }
                    return await response.text();
                }

                // Handle specific error statuses
                if (response.status === 401) {
                    this.handleAuthError();
                    throw new Error('Authentication required');
                }

                if (response.status === 403) {
                    throw new Error('Access denied');
                }

                if (response.status === 404) {
                    throw new Error('Resource not found');
                }

                if (response.status >= 500) {
                    throw new Error('Server error. Please try again.');
                }

                // Try to get error message from response
                try {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `Request failed with status ${response.status}`);
                } catch {
                    throw new Error(`Request failed with status ${response.status}`);
                }

            } catch (error) {
                lastError = error;
                
                // Don't retry for certain errors
                if (error.message.includes('Authentication required') || 
                    error.message.includes('Access denied') ||
                    error.message.includes('Resource not found')) {
                    throw error;
                }

                // Wait before retry (except on last attempt)
                if (attempt < this.retryAttempts) {
                    await this.delay(this.retryDelay * attempt);
                    console.log(`Retrying request (${attempt + 1}/${this.retryAttempts})...`);
                }
            }
        }

        // All retries failed
        throw lastError;
    }

    handleAuthError() {
        // Clear stored auth data
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userData');

        // Show notification
        this.showNotification('Session expired. Please login again.', 'warning');

        // Redirect to login after a short delay
        setTimeout(() => {
            window.location.href = '/login';
        }, 2000);
    }

    async retryFailedRequests() {
        // This could be enhanced to store and retry failed requests
        console.log('Connection restored. Retrying failed requests...');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showNotification(message, type = 'info') {
        // Use existing notification system
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }

    // Convenience methods for different HTTP methods
    async get(endpoint, options = {}) {
        return this.makeRequest('GET', endpoint, null, options);
    }

    async post(endpoint, data, options = {}) {
        return this.makeRequest('POST', endpoint, data, options);
    }

    async put(endpoint, data, options = {}) {
        return this.makeRequest('PUT', endpoint, data, options);
    }

    async delete(endpoint, options = {}) {
        return this.makeRequest('DELETE', endpoint, null, options);
    }

    // Test all critical endpoints
    async testConnectivity() {
        const tests = [
            { name: 'Authentication', endpoint: '/api/auth/me' },
            { name: 'Fee Structure', endpoint: '/api/fees/structure' },
            { name: 'Available Rooms', endpoint: '/api/hostel/rooms/available' },
            { name: 'Library Books', endpoint: '/api/library/books' }
        ];

        const results = [];

        for (const test of tests) {
            try {
                await this.get(test.endpoint);
                results.push({ name: test.name, status: 'OK' });
                console.log(`✅ ${test.name} - Connected`);
            } catch (error) {
                results.push({ name: test.name, status: 'FAIL', error: error.message });
                console.log(`❌ ${test.name} - Failed: ${error.message}`);
            }
        }

        return results;
    }
}

// Create global instance
window.connectivity = new ConnectivityManager();

// Enhanced fetch wrapper for backward compatibility
window.apiRequest = async (method, endpoint, data = null, options = {}) => {
    return window.connectivity.makeRequest(method, endpoint, data, options);
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConnectivityManager;
}