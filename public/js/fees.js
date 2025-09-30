// Fee Management JavaScript for EduCloud ERP

let currentUser = null;
let feeStructure = null;
let paymentHistory = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    loadUserData();
    loadFeeStructure();
    loadPaymentHistory();
    initializePaymentForm();
});

function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    
    currentUser = JSON.parse(localStorage.getItem('userData'));
}

function loadUserData() {
    if (!currentUser) return;
    
    // Set user-specific data
    console.log('Current user:', currentUser);
}

async function loadFeeStructure() {
    try {
        const response = await fetch('/api/fees/structure', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            feeStructure = data.feeStructure;
            displayFeeStructure();
        }
    } catch (error) {
        console.error('Error loading fee structure:', error);
        showNotification('Failed to load fee structure', 'error');
    }
}

function displayFeeStructure() {
    const container = document.getElementById('feeStructure');
    
    if (!feeStructure || !currentUser.course) {
        container.innerHTML = '<p class="text-gray-500">No fee structure available</p>';
        return;
    }
    
    const courseFees = feeStructure[currentUser.course];
    if (!courseFees) {
        container.innerHTML = '<p class="text-gray-500">Fee structure not found for your course</p>';
        return;
    }
    
    let totalFees = 0;
    let feeHTML = '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    
    Object.entries(courseFees).forEach(([feeType, amount]) => {
        totalFees += amount;
        feeHTML += `
            <div class="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <span class="font-medium capitalize">${feeType.replace(/([A-Z])/g, ' $1').trim()}</span>
                <span class="text-lg font-bold">₹${amount.toLocaleString()}</span>
            </div>
        `;
    });
    
    feeHTML += '</div>';
    feeHTML += `
        <div class="mt-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
            <div class="flex justify-between items-center">
                <span class="text-lg font-semibold text-blue-900">Total Semester Fee</span>
                <span class="text-2xl font-bold text-blue-700">₹${totalFees.toLocaleString()}</span>
            </div>
        </div>
        <div class="mt-4 text-center">
            <button onclick="openPaymentModal(${totalFees})" 
                    class="bg-primary text-white px-6 py-3 rounded-lg hover:bg-secondary transition duration-300">
                <i class="fas fa-credit-card mr-2"></i>Pay Fees
            </button>
        </div>
    `;
    
    container.innerHTML = feeHTML;
    
    // Update total fees display
    document.getElementById('totalFees').textContent = `₹${totalFees.toLocaleString()}`;
}

async function loadPaymentHistory() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`/api/fees/student/${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            paymentHistory = data.fees;
            displayPaymentHistory();
            updateFeeSummary();
        }
    } catch (error) {
        console.error('Error loading payment history:', error);
        showNotification('Failed to load payment history', 'error');
    }
}

function displayPaymentHistory() {
    const container = document.getElementById('paymentHistory');
    
    if (paymentHistory.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8">
                <i class="fas fa-receipt text-gray-400 text-4xl mb-4"></i>
                <p class="text-gray-500">No payment history available</p>
            </div>
        `;
        return;
    }
    
    let historyHTML = '';
    
    paymentHistory.forEach(payment => {
        const statusColor = payment.status === 'paid' ? 'green' : 'yellow';
        const statusIcon = payment.status === 'paid' ? 'check-circle' : 'clock';
        
        historyHTML += `
            <div class="border border-gray-200 rounded-lg p-4">
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <h4 class="font-semibold">${payment.semester}</h4>
                        <p class="text-sm text-gray-600">${payment.course}</p>
                    </div>
                    <div class="text-right">
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${statusColor}-100 text-${statusColor}-800">
                            <i class="fas fa-${statusIcon} mr-1"></i>
                            ${payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                        <span class="text-gray-600">Total Amount:</span>
                        <p class="font-medium">₹${payment.fees.total.toLocaleString()}</p>
                    </div>
                    <div>
                        <span class="text-gray-600">Paid Amount:</span>
                        <p class="font-medium text-green-600">₹${payment.paidAmount.toLocaleString()}</p>
                    </div>
                    <div>
                        <span class="text-gray-600">Due Amount:</span>
                        <p class="font-medium text-red-600">₹${payment.dueAmount.toLocaleString()}</p>
                    </div>
                    <div>
                        <span class="text-gray-600">Payment Date:</span>
                        <p class="font-medium">${payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                </div>
                
                ${payment.transactionId ? `
                    <div class="mt-2 pt-2 border-t border-gray-100">
                        <span class="text-xs text-gray-500">Transaction ID: ${payment.transactionId}</span>
                    </div>
                ` : ''}
                
                ${payment.dueAmount > 0 ? `
                    <div class="mt-3">
                        <button onclick="openPaymentModal(${payment.dueAmount}, '${payment.semester}')" 
                                class="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 text-sm">
                            <i class="fas fa-credit-card mr-1"></i>Pay Remaining ₹${payment.dueAmount.toLocaleString()}
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    });
    
    container.innerHTML = historyHTML;
}

function updateFeeSummary() {
    let totalPaid = 0;
    let totalPending = 0;
    let totalFees = 0;
    
    paymentHistory.forEach(payment => {
        totalPaid += payment.paidAmount;
        totalPending += payment.dueAmount;
        totalFees += payment.fees.total;
    });
    
    document.getElementById('totalPaid').textContent = `₹${totalPaid.toLocaleString()}`;
    document.getElementById('totalPending').textContent = `₹${totalPending.toLocaleString()}`;
    
    // Update total fees if not already set
    if (totalFees > 0) {
        document.getElementById('totalFees').textContent = `₹${totalFees.toLocaleString()}`;
    }
}

function openPaymentModal(amount, semester = null) {
    document.getElementById('paymentAmount').value = amount;
    document.getElementById('paymentModal').classList.remove('hidden');
    
    // Store semester info for payment
    document.getElementById('paymentForm').dataset.semester = semester || 'Current Semester';
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.add('hidden');
    document.getElementById('paymentForm').reset();
}

function initializePaymentForm() {
    const form = document.getElementById('paymentForm');
    form.addEventListener('submit', handlePayment);
}

async function handlePayment(event) {
    event.preventDefault();
    
    const form = event.target;
    const amount = parseFloat(document.getElementById('paymentAmount').value);
    const method = document.getElementById('paymentMethod').value;
    const remarks = document.getElementById('paymentRemarks').value;
    const semester = form.dataset.semester;
    
    if (!amount || !method) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';
    submitBtn.disabled = true;
    
    try {
        const paymentData = {
            studentId: currentUser.id,
            studentName: currentUser.name,
            course: currentUser.course,
            semester: semester,
            amount: amount,
            paymentMethod: method,
            remarks: remarks
        };
        
        const response = await fetch('/api/fees/payment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(paymentData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showPaymentSuccess(data.payment);
            closePaymentModal();
            loadPaymentHistory(); // Refresh payment history
        } else {
            showNotification(data.message || 'Payment failed', 'error');
        }
    } catch (error) {
        console.error('Payment error:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function showPaymentSuccess(payment) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <div class="text-center">
                <div class="text-green-500 text-6xl mb-4">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3 class="text-2xl font-bold text-gray-900 mb-4">Payment Successful!</h3>
                <p class="text-gray-600 mb-4">
                    Your payment has been processed successfully.
                </p>
                <div class="bg-gray-50 p-4 rounded-lg mb-6 text-left">
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-gray-600">Amount:</span>
                            <span class="font-medium">₹${payment.amount.toLocaleString()}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Transaction ID:</span>
                            <span class="font-medium">${payment.transactionId}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Date:</span>
                            <span class="font-medium">${new Date().toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
                <div class="flex space-x-4">
                    <button onclick="printReceipt('${payment.transactionId}', ${payment.amount})" 
                            class="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">
                        <i class="fas fa-print mr-2"></i>Print Receipt
                    </button>
                    <button onclick="this.parentElement.parentElement.parentElement.parentElement.remove()" 
                            class="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-secondary">
                        <i class="fas fa-check mr-2"></i>Done
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function printReceipt(transactionId, amount) {
    const printContent = `
        <div style="padding: 20px; font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="color: #3B82F6; margin: 0;">EduCloud ERP</h1>
                <h2 style="margin: 5px 0;">Fee Payment Receipt</h2>
            </div>
            
            <div style="border: 2px solid #3B82F6; border-radius: 8px; padding: 15px; margin: 20px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 5px 0;"><strong>Student Name:</strong></td>
                        <td style="text-align: right;">${currentUser.name}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Course:</strong></td>
                        <td style="text-align: right;">${currentUser.course}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Amount Paid:</strong></td>
                        <td style="text-align: right; font-weight: bold;">₹${amount.toLocaleString()}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Transaction ID:</strong></td>
                        <td style="text-align: right;">${transactionId}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Date:</strong></td>
                        <td style="text-align: right;">${new Date().toLocaleDateString()}</td>
                    </tr>
                </table>
            </div>
            
            <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #666;">
                <p>This is a computer-generated receipt.</p>
                <p>For queries, contact: finance@college.edu</p>
            </div>
        </div>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Fee Receipt - ${transactionId}</title>
                <style>
                    body { margin: 0; padding: 20px; }
                    @media print {
                        body { margin: 0; }
                    }
                </style>
            </head>
            <body>
                ${printContent}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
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