const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { authenticated, staffOrAdmin, adminOnly } = require('../middleware/auth');

// Mock database for library
let books = [
    {
        id: 'BOOK001',
        isbn: '978-0134685991',
        title: 'Effective Java',
        author: 'Joshua Bloch',
        category: 'Programming',
        publisher: 'Addison-Wesley',
        year: 2017,
        totalCopies: 5,
        availableCopies: 3,
        location: 'Section A, Shelf 12'
    },
    {
        id: 'BOOK002',
        isbn: '978-0596517748',
        title: 'JavaScript: The Good Parts',
        author: 'Douglas Crockford',
        category: 'Programming',
        publisher: "O'Reilly Media",
        year: 2008,
        totalCopies: 3,
        availableCopies: 1,
        location: 'Section A, Shelf 15'
    }
];

let borrowRecords = [
    {
        id: 'BOR001',
        studentId: 'STU001',
        studentName: 'John Doe',
        bookId: 'BOOK001',
        bookTitle: 'Effective Java',
        borrowDate: new Date('2024-01-10'),
        dueDate: new Date('2024-01-24'),
        returnDate: null,
        status: 'borrowed',
        fine: 0
    }
];

// Search books
router.get('/books/search', authenticated, async (req, res) => {
    try {
        const { query, category } = req.query;
        let filteredBooks = books;

        if (query) {
            filteredBooks = filteredBooks.filter(book => 
                book.title.toLowerCase().includes(query.toLowerCase()) ||
                book.author.toLowerCase().includes(query.toLowerCase()) ||
                book.isbn.includes(query)
            );
        }

        if (category) {
            filteredBooks = filteredBooks.filter(book => 
                book.category.toLowerCase() === category.toLowerCase()
            );
        }

        res.json({
            message: 'Books retrieved successfully',
            books: filteredBooks,
            total: filteredBooks.length
        });
    } catch (error) {
        console.error('Search books error:', error);
        res.status(500).json({
            message: 'Failed to search books',
            error: error.message
        });
    }
});

// Get all books
router.get('/books', authenticated, async (req, res) => {
    try {
        res.json({
            message: 'All books retrieved successfully',
            books: books,
            total: books.length
        });
    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({
            message: 'Failed to retrieve books',
            error: error.message
        });
    }
});

// Borrow book
router.post('/borrow', authenticated, async (req, res) => {
    try {
        const { studentId, studentName, bookId } = req.body;
        
        const book = books.find(b => b.id === bookId);
        if (!book) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }

        if (book.availableCopies <= 0) {
            return res.status(400).json({
                message: 'Book not available for borrowing'
            });
        }

        // Check if student already has this book
        const existingBorrow = borrowRecords.find(
            record => record.studentId === studentId && record.bookId === bookId && record.status === 'borrowed'
        );

        if (existingBorrow) {
            return res.status(400).json({
                message: 'Student has already borrowed this book'
            });
        }

        const borrowRecord = {
            id: uuidv4(),
            studentId,
            studentName,
            bookId,
            bookTitle: book.title,
            borrowDate: new Date(),
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
            returnDate: null,
            status: 'borrowed',
            fine: 0
        };

        borrowRecords.push(borrowRecord);
        
        // Update book availability
        const bookIndex = books.findIndex(b => b.id === bookId);
        books[bookIndex].availableCopies -= 1;

        res.status(201).json({
            message: 'Book borrowed successfully',
            borrowRecord
        });
    } catch (error) {
        console.error('Borrow book error:', error);
        res.status(500).json({
            message: 'Failed to borrow book',
            error: error.message
        });
    }
});

// Return book
router.post('/return', authenticated, async (req, res) => {
    try {
        const { borrowId } = req.body;
        
        const borrowIndex = borrowRecords.findIndex(record => record.id === borrowId);
        if (borrowIndex === -1) {
            return res.status(404).json({
                message: 'Borrow record not found'
            });
        }

        const borrowRecord = borrowRecords[borrowIndex];
        if (borrowRecord.status === 'returned') {
            return res.status(400).json({
                message: 'Book already returned'
            });
        }

        const returnDate = new Date();
        let fine = 0;

        // Calculate fine if overdue
        if (returnDate > borrowRecord.dueDate) {
            const overdueDays = Math.ceil((returnDate - borrowRecord.dueDate) / (1000 * 60 * 60 * 24));
            fine = overdueDays * 5; // ₹5 per day fine
        }

        borrowRecords[borrowIndex].returnDate = returnDate;
        borrowRecords[borrowIndex].status = 'returned';
        borrowRecords[borrowIndex].fine = fine;

        // Update book availability
        const bookIndex = books.findIndex(b => b.id === borrowRecord.bookId);
        if (bookIndex !== -1) {
            books[bookIndex].availableCopies += 1;
        }

        res.json({
            message: 'Book returned successfully',
            borrowRecord: borrowRecords[borrowIndex],
            fine
        });
    } catch (error) {
        console.error('Return book error:', error);
        res.status(500).json({
            message: 'Failed to return book',
            error: error.message
        });
    }
});

// Get student's borrowed books
router.get('/student/:studentId/books', authenticated, async (req, res) => {
    try {
        const { studentId } = req.params;
        const studentBooks = borrowRecords.filter(record => record.studentId === studentId);

        res.json({
            message: 'Student books retrieved successfully',
            borrowedBooks: studentBooks
        });
    } catch (error) {
        console.error('Get student books error:', error);
        res.status(500).json({
            message: 'Failed to retrieve student books',
            error: error.message
        });
    }
});

// Get all borrow records (admin only)
router.get('/records', staffOrAdmin, async (req, res) => {
    try {
        res.json({
            message: 'All borrow records retrieved successfully',
            records: borrowRecords,
            total: borrowRecords.length
        });
    } catch (error) {
        console.error('Get borrow records error:', error);
        res.status(500).json({
            message: 'Failed to retrieve borrow records',
            error: error.message
        });
    }
});

module.exports = router;