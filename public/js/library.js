// Library Management JavaScript for EduCloud ERP

let currentUser = null;
let allBooks = [];
let borrowedBooks = [];
let selectedBook = null;
let selectedBorrowRecord = null;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    loadUserData();
    loadBooks();
    loadBorrowedBooks();
    initializeSearch();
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
    
    console.log('Current user:', currentUser);
}

async function loadBooks() {
    try {
        const response = await fetch('/api/library/books', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            allBooks = data.books;
            displayBooks(allBooks);
            updateLibraryStats();
        }
    } catch (error) {
        console.error('Error loading books:', error);
        showNotification('Failed to load books', 'error');
    }
}

function displayBooks(books) {
    const container = document.getElementById('booksGrid');
    
    if (books.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-8">
                <i class="fas fa-book text-gray-400 text-4xl mb-4"></i>
                <p class="text-gray-500">No books found</p>
            </div>
        `;
        return;
    }
    
    let booksHTML = '';
    
    books.forEach(book => {
        const isAvailable = book.availableCopies > 0;
        const availabilityPercentage = (book.availableCopies / book.totalCopies) * 100;
        
        booksHTML += `
            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-300 ${!isAvailable ? 'opacity-75' : ''}">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex-1">
                        <h4 class="font-semibold text-lg mb-1 line-clamp-2">${book.title}</h4>
                        <p class="text-sm text-gray-600 mb-1">by ${book.author}</p>
                        <p class="text-xs text-gray-500">${book.publisher} (${book.year})</p>
                    </div>
                    <span class="badge ${isAvailable ? 'badge-success' : 'badge-danger'} ml-2">
                        ${isAvailable ? 'Available' : 'Not Available'}
                    </span>
                </div>
                
                <div class="space-y-2 mb-4">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Category:</span>
                        <span class="font-medium">${book.category}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">ISBN:</span>
                        <span class="font-medium">${book.isbn}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Available:</span>
                        <span class="font-medium">${book.availableCopies}/${book.totalCopies}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Location:</span>
                        <span class="font-medium">${book.location}</span>
                    </div>
                </div>
                
                <div class="mb-4">
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-green-600 h-2 rounded-full" style="width: ${availabilityPercentage}%"></div>
                    </div>
                </div>
                
                <div class="flex space-x-2">
                    <button onclick="viewBookDetails('${book.id}')" 
                            class="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                        View Details
                    </button>
                    ${isAvailable ? `
                        <button onclick="borrowBookDirect('${book.id}')" 
                                class="flex-1 text-sm px-3 py-2 bg-primary text-white rounded-lg hover:bg-secondary">
                            Borrow
                        </button>
                    ` : `
                        <button disabled 
                                class="flex-1 text-sm px-3 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed">
                            Not Available
                        </button>
                    `}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = booksHTML;
}

async function loadBorrowedBooks() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`/api/library/student/${currentUser.id}/books`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            borrowedBooks = data.borrowedBooks;
            displayBorrowedBooks();
        }
    } catch (error) {
        console.error('Error loading borrowed books:', error);
    }
}

function displayBorrowedBooks() {
    const container = document.getElementById('borrowedBooksTable');
    
    if (borrowedBooks.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8">
                <i class="fas fa-book-open text-gray-400 text-4xl mb-4"></i>
                <p class="text-gray-500">No borrowed books</p>
            </div>
        `;
        return;
    }
    
    let tableHTML = `
        <div class="overflow-x-auto">
            <table class="table">
                <thead class="table-header">
                    <tr>
                        <th class="table-header-cell">Book Title</th>
                        <th class="table-header-cell">Borrow Date</th>
                        <th class="table-header-cell">Due Date</th>
                        <th class="table-header-cell">Status</th>
                        <th class="table-header-cell">Fine</th>
                        <th class="table-header-cell">Actions</th>
                    </tr>
                </thead>
                <tbody class="table-body">
    `;
    
    borrowedBooks.forEach(record => {
        const isOverdue = record.status === 'borrowed' && new Date() > new Date(record.dueDate);
        const daysOverdue = isOverdue ? Math.ceil((new Date() - new Date(record.dueDate)) / (1000 * 60 * 60 * 24)) : 0;
        
        tableHTML += `
            <tr>
                <td class="table-cell">
                    <div>
                        <p class="font-medium">${record.bookTitle}</p>
                        <p class="text-sm text-gray-500">ID: ${record.bookId}</p>
                    </div>
                </td>
                <td class="table-cell">${new Date(record.borrowDate).toLocaleDateString()}</td>
                <td class="table-cell">
                    <span class="${isOverdue ? 'text-red-600 font-medium' : ''}">${new Date(record.dueDate).toLocaleDateString()}</span>
                    ${isOverdue ? `<br><span class="text-xs text-red-500">${daysOverdue} days overdue</span>` : ''}
                </td>
                <td class="table-cell">
                    <span class="status-indicator ${record.status === 'returned' ? 'status-approved' : (isOverdue ? 'status-overdue' : 'status-pending')}">
                        ${record.status === 'returned' ? 'Returned' : (isOverdue ? 'Overdue' : 'Borrowed')}
                    </span>
                </td>
                <td class="table-cell">
                    ${record.fine > 0 ? `₹${record.fine}` : '-'}
                </td>
                <td class="table-cell">
                    ${record.status === 'borrowed' ? `
                        <button onclick="initiateReturn('${record.id}')" 
                                class="text-sm px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">
                            Return
                        </button>
                    ` : `
                        <span class="text-sm text-gray-500">Returned</span>
                    `}
                </td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHTML;
}

function updateLibraryStats() {
    const totalBooks = allBooks.reduce((sum, book) => sum + book.totalCopies, 0);
    const availableBooks = allBooks.reduce((sum, book) => sum + book.availableCopies, 0);
    const borrowedCount = borrowedBooks.filter(record => record.status === 'borrowed').length;
    const overdueCount = borrowedBooks.filter(record => {
        return record.status === 'borrowed' && new Date() > new Date(record.dueDate);
    }).length;
    
    document.getElementById('totalBooks').textContent = totalBooks;
    document.getElementById('availableBooks').textContent = availableBooks;
    document.getElementById('borrowedBooks').textContent = borrowedCount;
    document.getElementById('overdueBooks').textContent = overdueCount;
}

function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    
    searchInput.addEventListener('input', debounce(searchBooks, 300));
    categoryFilter.addEventListener('change', searchBooks);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

async function searchBooks() {
    const query = document.getElementById('searchInput').value.trim();
    const category = document.getElementById('categoryFilter').value;
    
    try {
        const params = new URLSearchParams();
        if (query) params.append('query', query);
        if (category) params.append('category', category);
        
        const response = await fetch(`/api/library/books/search?${params}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayBooks(data.books);
        }
    } catch (error) {
        console.error('Error searching books:', error);
        showNotification('Search failed', 'error');
    }
}

function viewBookDetails(bookId) {
    const book = allBooks.find(b => b.id === bookId);
    if (!book) return;
    
    const detailsHTML = `
        <div class="space-y-4">
            <div class="text-center">
                <h4 class="text-xl font-bold">${book.title}</h4>
                <p class="text-gray-600">by ${book.author}</p>
            </div>
            
            <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <span class="text-gray-600">ISBN:</span>
                    <p class="font-medium">${book.isbn}</p>
                </div>
                <div>
                    <span class="text-gray-600">Category:</span>
                    <p class="font-medium">${book.category}</p>
                </div>
                <div>
                    <span class="text-gray-600">Publisher:</span>
                    <p class="font-medium">${book.publisher}</p>
                </div>
                <div>
                    <span class="text-gray-600">Year:</span>
                    <p class="font-medium">${book.year}</p>
                </div>
                <div>
                    <span class="text-gray-600">Total Copies:</span>
                    <p class="font-medium">${book.totalCopies}</p>
                </div>
                <div>
                    <span class="text-gray-600">Available:</span>
                    <p class="font-medium">${book.availableCopies}</p>
                </div>
            </div>
            
            <div>
                <span class="text-gray-600 text-sm">Location:</span>
                <p class="font-medium">${book.location}</p>
            </div>
            
            <div class="p-3 bg-blue-50 rounded-lg">
                <p class="text-sm text-blue-800">
                    <i class="fas fa-info-circle mr-2"></i>
                    Books can be borrowed for 14 days. Late returns incur a fine of ₹5 per day.
                </p>
            </div>
        </div>
    `;
    
    document.getElementById('bookDetails').innerHTML = detailsHTML;
    selectedBook = book;
    
    // Update borrow button
    const borrowButton = document.getElementById('borrowButton');
    if (book.availableCopies > 0) {
        borrowButton.disabled = false;
        borrowButton.textContent = 'Borrow Book';
        borrowButton.className = 'flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary';
    } else {
        borrowButton.disabled = true;
        borrowButton.textContent = 'Not Available';
        borrowButton.className = 'flex-1 px-4 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed';
    }
    
    document.getElementById('bookModal').classList.remove('hidden');
}

function closeBookModal() {
    document.getElementById('bookModal').classList.add('hidden');
    selectedBook = null;
}

async function borrowBook() {
    if (!selectedBook || !currentUser) return;
    
    await borrowBookDirect(selectedBook.id);
    closeBookModal();
}

async function borrowBookDirect(bookId) {
    const book = allBooks.find(b => b.id === bookId);
    if (!book || book.availableCopies <= 0) {
        showNotification('Book is not available for borrowing', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/library/borrow', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify({
                studentId: currentUser.id,
                studentName: currentUser.name,
                bookId: bookId
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Book borrowed successfully!', 'success');
            loadBooks(); // Refresh books list
            loadBorrowedBooks(); // Refresh borrowed books
        } else {
            showNotification(data.message || 'Failed to borrow book', 'error');
        }
    } catch (error) {
        console.error('Borrow book error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

function initiateReturn(borrowId) {
    const record = borrowedBooks.find(r => r.id === borrowId);
    if (!record) return;
    
    const isOverdue = new Date() > new Date(record.dueDate);
    const daysOverdue = isOverdue ? Math.ceil((new Date() - new Date(record.dueDate)) / (1000 * 60 * 60 * 24)) : 0;
    const fine = daysOverdue * 5; // ₹5 per day
    
    const detailsHTML = `
        <div class="space-y-4">
            <div class="text-center">
                <h4 class="text-xl font-bold">${record.bookTitle}</h4>
                <p class="text-gray-600">Return Confirmation</p>
            </div>
            
            <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                    <span class="text-gray-600">Borrow Date:</span>
                    <span class="font-medium">${new Date(record.borrowDate).toLocaleDateString()}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Due Date:</span>
                    <span class="font-medium ${isOverdue ? 'text-red-600' : ''}">${new Date(record.dueDate).toLocaleDateString()}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Return Date:</span>
                    <span class="font-medium">${new Date().toLocaleDateString()}</span>
                </div>
                ${isOverdue ? `
                    <div class="flex justify-between">
                        <span class="text-gray-600">Days Overdue:</span>
                        <span class="font-medium text-red-600">${daysOverdue} days</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Fine Amount:</span>
                        <span class="font-medium text-red-600">₹${fine}</span>
                    </div>
                ` : ''}
            </div>
            
            ${isOverdue ? `
                <div class="p-3 bg-red-50 rounded-lg">
                    <p class="text-sm text-red-800">
                        <i class="fas fa-exclamation-triangle mr-2"></i>
                        This book is overdue. A fine of ₹${fine} will be charged.
                    </p>
                </div>
            ` : `
                <div class="p-3 bg-green-50 rounded-lg">
                    <p class="text-sm text-green-800">
                        <i class="fas fa-check-circle mr-2"></i>
                        Book is being returned on time. No fine applicable.
                    </p>
                </div>
            `}
        </div>
    `;
    
    document.getElementById('returnDetails').innerHTML = detailsHTML;
    selectedBorrowRecord = record;
    document.getElementById('returnModal').classList.remove('hidden');
}

function closeReturnModal() {
    document.getElementById('returnModal').classList.add('hidden');
    selectedBorrowRecord = null;
}

async function confirmReturn() {
    if (!selectedBorrowRecord) return;
    
    try {
        const response = await fetch('/api/library/return', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify({
                borrowId: selectedBorrowRecord.id
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            if (data.fine > 0) {
                showNotification(`Book returned successfully! Fine: ₹${data.fine}`, 'warning');
            } else {
                showNotification('Book returned successfully!', 'success');
            }
            
            closeReturnModal();
            loadBooks(); // Refresh books list
            loadBorrowedBooks(); // Refresh borrowed books
        } else {
            showNotification(data.message || 'Failed to return book', 'error');
        }
    } catch (error) {
        console.error('Return book error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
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