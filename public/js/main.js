// Main JavaScript file for EduCloud ERP

// Global variables
window.ERP = window.ERP || {};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 EduCloud ERP - Initializing...');
    
    // Initialize all components
    initializeNotifications();
    initializeTooltips();
    initializeNavigation();
    initializeAnimations();
    
    console.log('✅ EduCloud ERP - Ready!');
});

// Enhanced notification system
function showNotification(message, type = 'info', duration = 5000) {
    // Remove existing notifications of the same type
    const existingNotifications = document.querySelectorAll(`.notification-${type}`);
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type} fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm`;
    
    const icon = getNotificationIcon(type);
    const bgColor = getNotificationClass(type);
    
    notification.className += ` ${bgColor}`;
    notification.style.animation = 'slideInRight 0.3s ease-out';
    
    notification.innerHTML = `
        <div class="flex items-start">
            <i class="fas ${icon} mr-3 mt-1 flex-shrink-0"></i>
            <div class="flex-1">
                <p class="font-medium">${message}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    class="ml-3 text-white hover:text-gray-200 flex-shrink-0">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after duration
    if (duration > 0) {
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideOutRight 0.3s ease-in';
                setTimeout(() => notification.remove(), 300);
            }
        }, duration);
    }
    
    return notification;
}

function initializeNotifications() {
    // Add CSS animations for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// Initialize tooltips
function initializeTooltips() {
    const tooltip = document.getElementById('tooltip');
    if (!tooltip) return;
    
    const tooltipTriggers = document.querySelectorAll('.tooltip-trigger');

    tooltipTriggers.forEach(trigger => {
        trigger.addEventListener('mouseenter', function(e) {
            const tooltipText = this.getAttribute('data-tooltip');
            tooltip.textContent = tooltipText;
            tooltip.classList.remove('hidden');
            
            const rect = this.getBoundingClientRect();
            tooltip.style.left = rect.left + 'px';
            tooltip.style.top = (rect.bottom + 10) + 'px';
        });

        trigger.addEventListener('mouseleave', function() {
            tooltip.classList.add('hidden');
        });
    });
}

// Initialize navigation
function initializeNavigation() {
    // Add click handlers for navigation buttons
    document.addEventListener('click', function(e) {
        const target = e.target.closest('[data-action]');
        if (target) {
            const action = target.getAttribute('data-action');
            handleAction(action, target);
        }
    });
    
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Handle various actions
function handleAction(action, element) {
    switch (action) {
        case 'show-demo':
            showDemo();
            break;
        case 'close-demo':
            closeDemo();
            break;
        case 'navigate':
            const url = element.getAttribute('data-url');
            if (url) {
                window.location.href = url;
            }
            break;
        case 'login':
            window.location.href = '/login';
            break;
        case 'admission':
            window.location.href = '/admission';
            break;
        case 'fees':
            window.location.href = '/fees';
            break;
        case 'hostel':
            window.location.href = '/hostel';
            break;
        case 'library':
            window.location.href = '/library';
            break;
        case 'admin':
            window.location.href = '/admin';
            break;
        default:
            console.log('Unknown action:', action);
    }
}

// Demo functionality
function showDemo() {
    const demoModal = document.createElement('div');
    demoModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    demoModal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-2xl font-bold text-gray-900">System Demo</h3>
                <button data-action="close-demo" class="text-gray-500 hover:text-gray-700">
                    <i class="fas fa-times text-xl"></i>
                </button>
            </div>
            
            <div class="space-y-4">
                <div class="bg-blue-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-blue-900 mb-2">
                        <i class="fas fa-user-graduate mr-2"></i>Student Experience
                    </h4>
                    <p class="text-blue-800 text-sm">
                        Students can apply online, pay fees, check hostel allocation, and manage library books - all from their mobile devices.
                    </p>
                </div>
                
                <div class="bg-green-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-green-900 mb-2">
                        <i class="fas fa-chalkboard-teacher mr-2"></i>Staff Workflow
                    </h4>
                    <p class="text-green-800 text-sm">
                        Staff can process admissions, update records, manage room allocations, and handle library transactions with simple forms.
                    </p>
                </div>
                
                <div class="bg-red-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-red-900 mb-2">
                        <i class="fas fa-chart-line mr-2"></i>Admin Dashboard
                    </h4>
                    <p class="text-red-800 text-sm">
                        Real-time analytics, automated reports, and complete system oversight with Google Data Studio integration.
                    </p>
                </div>
            </div>
            
            <div class="mt-6 text-center">
                <button data-action="login" class="bg-primary text-white px-6 py-2 rounded-lg hover:bg-secondary transition duration-300">
                    Try Live Demo
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(demoModal);
}

function closeDemo() {
    const modal = document.querySelector('.fixed.inset-0');
    if (modal) {
        modal.remove();
    }
}

// Initialize animations
function initializeAnimations() {
    // Animation on scroll
    function animateOnScroll() {
        const elements = document.querySelectorAll('.animate-on-scroll');
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;
            
            if (elementTop < window.innerHeight - elementVisible) {
                element.classList.add('animate-fade-in');
            }
        });
    }

    window.addEventListener('scroll', animateOnScroll);
    
    // Initial animation check
    animateOnScroll();
}

// Mobile menu toggle
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) {
        mobileMenu.classList.toggle('hidden');
    }
}

function getNotificationClass(type) {
    switch (type) {
        case 'success': return 'bg-green-500 text-white';
        case 'error': return 'bg-red-500 text-white';
        case 'warning': return 'bg-yellow-500 text-white';
        default: return 'bg-blue-500 text-white';
    }
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// Form validation helper
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('border-red-500');
            isValid = false;
        } else {
            field.classList.remove('border-red-500');
        }
    });
    
    return isValid;
}

// Loading state management
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Loading...';
        element.disabled = true;
    }
}

function hideLoading(elementId, originalText) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = originalText;
        element.disabled = false;
    }
}

// Local storage helpers
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to storage:', error);
        return false;
    }
}

function getFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error reading from storage:', error);
        return null;
    }
}

// Date formatting helper
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Currency formatting helper
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}