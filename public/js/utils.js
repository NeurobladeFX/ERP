// Utility functions for EduCloud ERP

// Date and time utilities
const DateUtils = {
    formatDate: (date, format = 'long') => {
        const d = new Date(date);
        const options = {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { year: 'numeric', month: 'long', day: 'numeric' },
            time: { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }
        };
        return d.toLocaleDateString('en-US', options[format] || options.long);
    },

    getRelativeTime: (date) => {
        const now = new Date();
        const diff = now - new Date(date);
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        return 'Just now';
    },

    isOverdue: (dueDate) => {
        return new Date() > new Date(dueDate);
    }
};

// Currency utilities
const CurrencyUtils = {
    format: (amount, currency = 'INR') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },

    formatCompact: (amount) => {
        if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
        if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
        if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
        return `₹${amount}`;
    }
};

// Validation utilities
const ValidationUtils = {
    email: (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    phone: (phone) => {
        const regex = /^[\+]?[1-9][\d]{0,15}$/;
        return regex.test(phone.replace(/[\s\-\(\)]/g, ''));
    },

    studentId: (id) => {
        const regex = /^[A-Z]{2,3}\d{3,6}$/;
        return regex.test(id);
    },

    percentage: (value) => {
        const num = parseFloat(value);
        return !isNaN(num) && num >= 0 && num <= 100;
    },

    required: (value) => {
        return value && value.toString().trim().length > 0;
    }
};

// File utilities
const FileUtils = {
    getFileExtension: (filename) => {
        return filename.split('.').pop().toLowerCase();
    },

    isValidImageType: (filename) => {
        const validTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        return validTypes.includes(FileUtils.getFileExtension(filename));
    },

    isValidDocumentType: (filename) => {
        const validTypes = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
        return validTypes.includes(FileUtils.getFileExtension(filename));
    },

    formatFileSize: (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
};

// String utilities
const StringUtils = {
    capitalize: (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    titleCase: (str) => {
        return str.replace(/\w\S*/g, (txt) => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
    },

    truncate: (str, length = 50) => {
        return str.length > length ? str.substring(0, length) + '...' : str;
    },

    generateId: (prefix = '') => {
        return prefix + Math.random().toString(36).substr(2, 9).toUpperCase();
    },

    slugify: (str) => {
        return str.toLowerCase()
            .replace(/[^\w ]+/g, '')
            .replace(/ +/g, '-');
    }
};

// Array utilities
const ArrayUtils = {
    groupBy: (array, key) => {
        return array.reduce((groups, item) => {
            const group = item[key];
            groups[group] = groups[group] || [];
            groups[group].push(item);
            return groups;
        }, {});
    },

    sortBy: (array, key, direction = 'asc') => {
        return array.sort((a, b) => {
            const aVal = a[key];
            const bVal = b[key];
            if (direction === 'desc') {
                return bVal > aVal ? 1 : -1;
            }
            return aVal > bVal ? 1 : -1;
        });
    },

    unique: (array, key = null) => {
        if (key) {
            return array.filter((item, index, self) => 
                index === self.findIndex(t => t[key] === item[key])
            );
        }
        return [...new Set(array)];
    }
};

// DOM utilities
const DOMUtils = {
    createElement: (tag, className = '', innerHTML = '') => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (innerHTML) element.innerHTML = innerHTML;
        return element;
    },

    show: (element) => {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) element.classList.remove('hidden');
    },

    hide: (element) => {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) element.classList.add('hidden');
    },

    toggle: (element) => {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) element.classList.toggle('hidden');
    },

    scrollToTop: () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    copyToClipboard: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            return true;
        }
    }
};

// Print utilities
const PrintUtils = {
    printElement: (elementId) => {
        const element = document.getElementById(elementId);
        if (!element) return false;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Print</title>
                    <link rel="stylesheet" href="/css/styles.css">
                    <style>
                        body { margin: 20px; }
                        @media print {
                            .no-print { display: none !important; }
                            body { margin: 0; }
                        }
                    </style>
                </head>
                <body>
                    ${element.innerHTML}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
        return true;
    },

    generatePDF: (elementId, filename = 'document.pdf') => {
        // This would require a PDF library like jsPDF
        console.log('PDF generation requires additional library');
        return false;
    }
};

// Export utilities for use in other files
window.Utils = {
    Date: DateUtils,
    Currency: CurrencyUtils,
    Validation: ValidationUtils,
    File: FileUtils,
    String: StringUtils,
    Array: ArrayUtils,
    DOM: DOMUtils,
    Print: PrintUtils
};

// Backward compatibility
window.formatDate = DateUtils.formatDate;
window.formatCurrency = CurrencyUtils.format;
window.validateEmail = ValidationUtils.email;
window.validatePhone = ValidationUtils.phone;

console.log('🔧 Utility functions loaded');