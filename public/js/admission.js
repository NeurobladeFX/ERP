// Admission JavaScript for EduCloud ERP

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeForm();
});

function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
}

function initializeForm() {
    const form = document.getElementById('admissionForm');
    form.addEventListener('submit', handleFormSubmission);
    
    // Add real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    // Remove existing error styling
    field.classList.remove('border-red-500');
    
    // Check if required field is empty
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    // Specific validations
    switch (field.type) {
        case 'email':
            if (value && !isValidEmail(value)) {
                showFieldError(field, 'Please enter a valid email address');
                return false;
            }
            break;
        case 'tel':
            if (value && !isValidPhone(value)) {
                showFieldError(field, 'Please enter a valid phone number');
                return false;
            }
            break;
        case 'number':
            if (field.name === 'percentage') {
                const num = parseFloat(value);
                if (value && (num < 0 || num > 100)) {
                    showFieldError(field, 'Percentage must be between 0 and 100');
                    return false;
                }
            }
            break;
        case 'date':
            if (field.name === 'dateOfBirth' && value) {
                const birthDate = new Date(value);
                const today = new Date();
                const age = today.getFullYear() - birthDate.getFullYear();
                if (age < 16 || age > 25) {
                    showFieldError(field, 'Age must be between 16 and 25 years');
                    return false;
                }
            }
            break;
    }
    
    return true;
}

function clearFieldError(event) {
    const field = event.target;
    field.classList.remove('border-red-500');
    
    // Remove error message if exists
    const errorMsg = field.parentNode.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}

function showFieldError(field, message) {
    field.classList.add('border-red-500');
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message text-red-500 text-sm mt-1';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

async function handleFormSubmission(event) {
    event.preventDefault();
    
    // Validate all fields
    const form = event.target;
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        showNotification('Please fix the errors in the form', 'error');
        return;
    }
    
    // Collect form data
    const formData = new FormData(form);
    const applicationData = {
        personalInfo: {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            dateOfBirth: formData.get('dateOfBirth'),
            gender: formData.get('gender'),
            address: formData.get('address')
        },
        academicInfo: {
            course: formData.get('course'),
            previousSchool: formData.get('previousSchool'),
            percentage: parseFloat(formData.get('percentage')),
            subjects: ['Mathematics', 'Physics', 'Chemistry', 'English'] // Default subjects
        },
        documents: {
            photo: formData.get('photo') ? 'uploaded' : 'pending',
            marksheet: formData.get('marksheet') ? 'uploaded' : 'pending',
            certificate: formData.get('certificate') ? 'uploaded' : 'pending',
            idProof: formData.get('idProof') ? 'uploaded' : 'pending'
        }
    };
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch('/api/admission/apply', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(applicationData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccessModal(data.applicationNumber);
        } else {
            showNotification(data.message || 'Failed to submit application', 'error');
        }
    } catch (error) {
        console.error('Submission error:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function showSuccessModal(applicationNumber) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <div class="text-center">
                <div class="text-green-500 text-6xl mb-4">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3 class="text-2xl font-bold text-gray-900 mb-4">Application Submitted!</h3>
                <p class="text-gray-600 mb-4">
                    Your admission application has been submitted successfully.
                </p>
                <div class="bg-gray-50 p-4 rounded-lg mb-6">
                    <p class="text-sm text-gray-600">Application Number:</p>
                    <p class="text-xl font-bold text-primary">${applicationNumber}</p>
                </div>
                <p class="text-sm text-gray-500 mb-6">
                    Please save this application number for future reference. 
                    You will receive an email confirmation shortly.
                </p>
                <div class="flex space-x-4">
                    <button onclick="printApplication('${applicationNumber}')" 
                            class="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">
                        <i class="fas fa-print mr-2"></i>Print
                    </button>
                    <button onclick="goToDashboard()" 
                            class="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-secondary">
                        <i class="fas fa-home mr-2"></i>Dashboard
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function printApplication(applicationNumber) {
    const printContent = `
        <div style="padding: 20px; font-family: Arial, sans-serif;">
            <h1 style="text-align: center; color: #3B82F6;">EduCloud ERP</h1>
            <h2 style="text-align: center;">Admission Application Receipt</h2>
            <div style="margin: 20px 0; padding: 15px; border: 2px solid #3B82F6; border-radius: 8px;">
                <p><strong>Application Number:</strong> ${applicationNumber}</p>
                <p><strong>Submission Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Status:</strong> Submitted Successfully</p>
            </div>
            <p style="margin-top: 20px; font-size: 14px; color: #666;">
                Please keep this receipt for your records. You will be notified about the status of your application via email.
            </p>
        </div>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

function goToDashboard() {
    window.location.href = '/dashboard';
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    
    showNotification('Logged out successfully', 'success');
    
    setTimeout(() => {
        window.location.href = '/login';
    }, 1000);
}

// File upload preview
document.addEventListener('change', function(event) {
    if (event.target.type === 'file') {
        const file = event.target.files[0];
        if (file) {
            const fileSize = (file.size / 1024 / 1024).toFixed(2); // Size in MB
            const maxSize = 5; // 5MB limit
            
            if (fileSize > maxSize) {
                showNotification(`File size (${fileSize}MB) exceeds the limit of ${maxSize}MB`, 'error');
                event.target.value = '';
                return;
            }
            
            // Show file name next to input
            let fileInfo = event.target.parentNode.querySelector('.file-info');
            if (!fileInfo) {
                fileInfo = document.createElement('div');
                fileInfo.className = 'file-info text-sm text-green-600 mt-1';
                event.target.parentNode.appendChild(fileInfo);
            }
            fileInfo.innerHTML = `<i class="fas fa-check mr-1"></i>${file.name} (${fileSize}MB)`;
        }
    }
});

// Auto-save form data to localStorage
function autoSaveForm() {
    const form = document.getElementById('admissionForm');
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (value) data[key] = value;
    }
    
    localStorage.setItem('admissionFormData', JSON.stringify(data));
}

// Load saved form data
function loadSavedFormData() {
    const savedData = localStorage.getItem('admissionFormData');
    if (savedData) {
        const data = JSON.parse(savedData);
        const form = document.getElementById('admissionForm');
        
        Object.keys(data).forEach(key => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field && field.type !== 'file') {
                field.value = data[key];
            }
        });
    }
}

// Auto-save every 30 seconds
setInterval(autoSaveForm, 30000);

// Load saved data on page load
document.addEventListener('DOMContentLoaded', loadSavedFormData);

// Clear saved data on successful submission
function clearSavedFormData() {
    localStorage.removeItem('admissionFormData');
}