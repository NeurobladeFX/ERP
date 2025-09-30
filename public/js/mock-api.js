// Mock API for client-side functionality (Netlify static hosting)

// Mock database
const mockData = {
    users: {
        student: [
            {
                id: 'STU001',
                username: 'student123',
                password: 'password',
                name: 'John Doe',
                email: 'john.doe@college.edu',
                course: 'Computer Science',
                year: '2nd Year',
                hostelRoom: 'A-101',
                role: 'student'
            }
        ],
        staff: [
            {
                id: 'STF001',
                username: 'staff123',
                password: 'password',
                name: 'Dr. Jane Smith',
                email: 'jane.smith@college.edu',
                department: 'Computer Science',
                position: 'Professor',
                role: 'staff'
            }
        ],
        admin: [
            {
                id: 'ADM001',
                username: 'admin123',
                password: 'password',
                name: 'Admin User',
                email: 'admin@college.edu',
                department: 'Administration',
                role: 'admin'
            }
        ]
    },
    admissions: [
        {
            id: 'ADM001',
            applicationNumber: 'APP2024001',
            personalInfo: {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@email.com',
                phone: '+91-9876543210',
                dateOfBirth: '2005-06-15',
                gender: 'Male',
                address: '123 Main Street, City, State - 123456'
            },
            academicInfo: {
                course: 'Computer Science',
                previousSchool: 'ABC High School',
                percentage: 85.5,
                subjects: ['Mathematics', 'Physics', 'Chemistry', 'English']
            },
            status: 'approved',
            submittedAt: new Date('2024-01-15'),
            reviewedAt: new Date('2024-01-20')
        }
    ],
    fees: [
        {
            id: 'FEE001',
            studentId: 'STU001',
            studentName: 'John Doe',
            course: 'Computer Science',
            semester: 'Fall 2024',
            fees: {
                tuition: 50000,
                hostel: 15000,
                library: 2000,
                lab: 5000,
                sports: 1000,
                total: 73000
            },
            paidAmount: 73000,
            dueAmount: 0,
            status: 'paid',
            paymentDate: new Date('2024-01-15'),
            transactionId: 'TXN123456789'
        }
    ],
    hostelRooms: [
        {
            id: 'ROOM001',
            roomNumber: 'A-101',
            block: 'A',
            floor: 1,
            capacity: 2,
            occupied: 1,
            type: 'shared',
            facilities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'],
            rent: 15000,
            status: 'available'
        },
        {
            id: 'ROOM002',
            roomNumber: 'A-102',
            block: 'A',
            floor: 1,
            capacity: 1,
            occupied: 1,
            type: 'single',
            facilities: ['WiFi', 'AC', 'Study Table', 'Wardrobe', 'Attached Bathroom'],
            rent: 25000,
            status: 'occupied'
        }
    ],
    books: [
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
    ]
};

// Mock API class
class MockAPI {
    constructor() {
        this.data = JSON.parse(JSON.stringify(mockData)); // Deep copy
        this.initializeLocalStorage();
    }

    initializeLocalStorage() {
        // Initialize localStorage with mock data if not exists
        if (!localStorage.getItem('mockData')) {
            localStorage.setItem('mockData', JSON.stringify(this.data));
        } else {
            this.data = JSON.parse(localStorage.getItem('mockData'));
        }
    }

    saveData() {
        localStorage.setItem('mockData', JSON.stringify(this.data));
    }

    // Authentication endpoints
    async login(credentials) {
        const { username, password, role } = credentials;
        
        const roleUsers = this.data.users[role];
        if (!roleUsers) {
            throw new Error('Invalid role');
        }

        const user = roleUsers.find(u => u.username === username && u.password === password);
        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Generate mock token
        const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 24 * 60 * 60 * 1000 }));
        
        const { password: _, ...userWithoutPassword } = user;
        
        return {
            message: 'Login successful',
            token,
            user: userWithoutPassword
        };
    }

    async getMe(token) {
        try {
            const decoded = JSON.parse(atob(token));
            if (decoded.exp < Date.now()) {
                throw new Error('Token expired');
            }

            const { role, userId } = decoded;
            const roleUsers = this.data.users[role];
            const user = roleUsers.find(u => u.id === userId);

            if (!user) {
                throw new Error('User not found');
            }

            const { password: _, ...userWithoutPassword } = user;
            return { user: userWithoutPassword };
        } catch (error) {
            throw new Error('Invalid token');
        }
    }

    // Admission endpoints
    async submitAdmission(applicationData) {
        const newApplication = {
            id: 'ADM' + String(this.data.admissions.length + 1).padStart(3, '0'),
            applicationNumber: `APP2024${String(this.data.admissions.length + 1).padStart(3, '0')}`,
            ...applicationData,
            status: 'pending',
            submittedAt: new Date(),
            reviewedAt: null
        };

        this.data.admissions.push(newApplication);
        this.saveData();

        return {
            message: 'Application submitted successfully',
            applicationNumber: newApplication.applicationNumber,
            application: newApplication
        };
    }

    async getAdmissions() {
        return {
            message: 'Applications retrieved successfully',
            applications: this.data.admissions,
            total: this.data.admissions.length
        };
    }

    // Fee endpoints
    async getFeeStructure() {
        const feeStructure = {
            'Computer Science': {
                tuition: 50000,
                hostel: 15000,
                library: 2000,
                lab: 5000,
                sports: 1000
            },
            'Mechanical Engineering': {
                tuition: 48000,
                hostel: 15000,
                library: 2000,
                lab: 6000,
                sports: 1000
            }
        };

        return {
            message: 'Fee structure retrieved successfully',
            feeStructure
        };
    }

    async getStudentFees(studentId) {
        const studentFees = this.data.fees.filter(fee => fee.studentId === studentId);
        return {
            message: 'Student fees retrieved successfully',
            fees: studentFees
        };
    }

    async processPayment(paymentData) {
        const newPayment = {
            id: 'PAY' + String(this.data.fees.length + 1).padStart(3, '0'),
            transactionId: `TXN${Date.now()}`,
            ...paymentData,
            paymentDate: new Date(),
            status: 'paid'
        };

        this.data.fees.push(newPayment);
        this.saveData();

        return {
            message: 'Payment processed successfully',
            payment: newPayment
        };
    }

    // Hostel endpoints
    async getAvailableRooms() {
        const availableRooms = this.data.hostelRooms.filter(room => 
            room.status === 'available' || room.occupied < room.capacity
        );

        return {
            message: 'Available rooms retrieved successfully',
            rooms: availableRooms
        };
    }

    // Library endpoints
    async getBooks() {
        return {
            message: 'Books retrieved successfully',
            books: this.data.books,
            total: this.data.books.length
        };
    }

    async searchBooks(query, category) {
        let filteredBooks = this.data.books;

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

        return {
            message: 'Books retrieved successfully',
            books: filteredBooks,
            total: filteredBooks.length
        };
    }

    // Admin endpoints
    async getDashboardStats() {
        return {
            message: 'Dashboard statistics retrieved successfully',
            stats: {
                students: {
                    total: 1250,
                    active: 1180,
                    newThisMonth: 45
                },
                admissions: {
                    total: this.data.admissions.length,
                    pending: this.data.admissions.filter(a => a.status === 'pending').length,
                    approved: this.data.admissions.filter(a => a.status === 'approved').length
                },
                fees: {
                    totalCollected: 8750000,
                    pending: 1250000,
                    overdueCount: 15
                },
                hostel: {
                    totalRooms: 200,
                    occupied: 165,
                    available: 35
                },
                library: {
                    totalBooks: this.data.books.reduce((sum, book) => sum + book.totalCopies, 0),
                    borrowedBooks: 450,
                    overdueBooks: 23
                }
            }
        };
    }
}

// Create global mock API instance
window.mockAPI = new MockAPI();

// Mock fetch function for API calls
window.originalFetch = window.fetch;
window.fetch = async function(url, options = {}) {
    // Check if it's an API call
    if (url.includes('/api/')) {
        return mockFetch(url, options);
    }
    
    // Use original fetch for other requests
    return window.originalFetch(url, options);
};

async function mockFetch(url, options) {
    const method = options.method || 'GET';
    const headers = options.headers || {};
    const body = options.body ? JSON.parse(options.body) : null;
    const token = headers.Authorization?.replace('Bearer ', '');

    try {
        let result;

        // Route API calls to mock functions
        if (url.includes('/api/auth/login')) {
            result = await window.mockAPI.login(body);
        } else if (url.includes('/api/auth/me')) {
            result = await window.mockAPI.getMe(token);
        } else if (url.includes('/api/admission/apply')) {
            result = await window.mockAPI.submitAdmission(body);
        } else if (url.includes('/api/admission/applications')) {
            result = await window.mockAPI.getAdmissions();
        } else if (url.includes('/api/fees/structure')) {
            result = await window.mockAPI.getFeeStructure();
        } else if (url.includes('/api/fees/student/')) {
            const studentId = url.split('/').pop();
            result = await window.mockAPI.getStudentFees(studentId);
        } else if (url.includes('/api/fees/payment')) {
            result = await window.mockAPI.processPayment(body);
        } else if (url.includes('/api/hostel/rooms/available')) {
            result = await window.mockAPI.getAvailableRooms();
        } else if (url.includes('/api/library/books/search')) {
            const urlParams = new URLSearchParams(url.split('?')[1]);
            result = await window.mockAPI.searchBooks(urlParams.get('query'), urlParams.get('category'));
        } else if (url.includes('/api/library/books')) {
            result = await window.mockAPI.getBooks();
        } else if (url.includes('/api/admin/dashboard')) {
            result = await window.mockAPI.getDashboardStats();
        } else {
            throw new Error('Endpoint not found');
        }

        return {
            ok: true,
            status: 200,
            json: async () => result,
            text: async () => JSON.stringify(result)
        };

    } catch (error) {
        return {
            ok: false,
            status: error.message.includes('Invalid credentials') ? 401 : 
                   error.message.includes('not found') ? 404 : 500,
            json: async () => ({ message: error.message }),
            text: async () => JSON.stringify({ message: error.message })
        };
    }
}

console.log('🔧 Mock API initialized for static hosting');