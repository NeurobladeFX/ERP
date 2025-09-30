# EduCloud ERP - Complete Educational Management System

A comprehensive Educational Resource Planning (ERP) system built with Google Apps Script and Google Sheets, designed to manage all aspects of educational institutions including student admissions, fee management, hostel allocation, exam management, and more.

## 🚀 Features

### Core Modules

1. **Student Management**
   - Student admission processing
   - Student record management
   - ID generation and tracking
   - Academic progress monitoring

2. **Fee Management**
   - Fee collection and tracking
   - Receipt generation
   - Outstanding fee reports
   - Payment method support
   - Late fee calculations

3. **Hostel Management**
   - Room allocation system
   - Occupancy tracking
   - Application processing
   - Maintenance requests

4. **Exam Management**
   - Exam scheduling
   - Result processing
   - Grade calculations
   - Transcript generation
   - Performance analytics

5. **User Management**
   - Role-based access control
   - Session management
   - User authentication
   - Permission system

6. **Reports & Analytics**
   - Comprehensive reporting
   - Dashboard analytics
   - Data export capabilities
   - Performance metrics

## 📁 File Structure

```
google-apps-script/
├── Code.gs                    # Main application entry point
├── StudentManagement.gs       # Student-related functions
├── FeeManagement.gs          # Fee collection and tracking
├── HostelManagement.gs       # Hostel operations
├── ExamManagement.gs         # Exam and results management
├── UserManagement.gs         # Authentication and user roles
├── ReportsAndAnalytics.gs    # Reporting and analytics
└── Utils.gs                  # Utility functions and helpers
```

## 🛠️ Installation & Setup

### Prerequisites
- Google Account with access to Google Apps Script
- Google Drive for file storage
- Gmail for email notifications

### Step 1: Create Google Apps Script Project
1. Go to [Google Apps Script](https://script.google.com)
2. Create a new project
3. Replace the default `Code.gs` with the provided files

### Step 2: Add All Script Files
Copy and paste each `.gs` file from the `google-apps-script/` directory into your Apps Script project:

1. `Code.gs` - Main application file
2. `StudentManagement.gs` - Student operations
3. `FeeManagement.gs` - Fee management
4. `HostelManagement.gs` - Hostel operations
5. `ExamManagement.gs` - Exam management
6. `UserManagement.gs` - User authentication
7. `ReportsAndAnalytics.gs` - Reports and analytics
8. `Utils.gs` - Utility functions

### Step 3: Initialize the System
1. In the Apps Script editor, select the `initializeERP` function
2. Click the "Run" button to execute
3. Grant necessary permissions when prompted
4. The system will create all required Google Sheets automatically

### Step 4: Deploy as Web App
1. Click "Deploy" > "New deployment"
2. Choose "Web app" as the type
3. Set execute as "Me" and access to "Anyone"
4. Click "Deploy" and copy the web app URL

## 🔧 Configuration

### Default Users
The system creates default users during initialization:

- **Admin**: `admin` / `admin123`
- **Registrar**: `registrar` / `registrar123`
- **Accounts**: `accounts` / `accounts123`

### System Settings
Key configuration options are stored in script properties and can be modified in the `Utils.gs` file:

```javascript
const CONFIG = {
  COLLEGE_NAME: 'EduCloud College',
  COLLEGE_ADDRESS: '123 Education Street, Knowledge City',
  COLLEGE_PHONE: '+1-234-567-8900',
  COLLEGE_EMAIL: 'info@educloud.edu'
};
```

## 📊 Database Schema

### Student Master Sheet
- Student ID, Name, Email, Phone, Course, Year, Semester
- Admission Date, Fee Status, Hostel Room, Exam Status
- Guardian Information, Address, Emergency Contacts

### Fee Records Sheet
- Transaction ID, Student ID, Amount, Payment Method
- Receipt Number, Academic Year, Late Fees, Discounts
- Payment Gateway Information, Processing Details

### Hostel Management Sheets
- **Rooms**: Room details, capacity, occupancy, facilities
- **Allocations**: Student room assignments, dates, payments
- **Applications**: Hostel application processing

### Exam Management Sheets
- **Subjects**: Course subjects and credit information
- **Exams**: Exam scheduling and details
- **Results**: Student marks and grade calculations
- **Transcripts**: CGPA and academic records

### User Management Sheets
- **Users**: User accounts, roles, and permissions
- **Sessions**: Active user sessions and activity
- **Permissions**: Role-based access control

## 🔌 API Endpoints

### GET Endpoints
```
/exec?action=getStudents - Get all students
/exec?action=getStudent&studentId=ID - Get specific student
/exec?action=getFees&studentId=ID - Get fee records
/exec?action=getHostel - Get hostel data
/exec?action=getExams&studentId=ID - Get exam data
/exec?action=getDashboardStats - Get dashboard statistics
/exec?action=validateUser&username=USER&password=PASS - User login
```

### POST Endpoints
```javascript
// Submit admission application
{
  "action": "submitAdmission",
  "personalInfo": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  },
  "academicInfo": {
    "course": "Computer Science"
  }
}

// Process fee payment
{
  "action": "processFee",
  "studentId": "CS24001",
  "amount": 25000,
  "paymentMethod": "Online"
}

// Allocate hostel room
{
  "action": "allocateHostel",
  "studentId": "CS24001",
  "roomNumber": "A101",
  "monthlyRent": 8000
}
```

## 📈 Features in Detail

### Student Management
- **Admission Processing**: Complete application workflow with email confirmations
- **ID Generation**: Automatic student ID generation based on course and year
- **Record Tracking**: Comprehensive student information management
- **Status Updates**: Real-time updates on academic and administrative status

### Fee Management
- **Payment Processing**: Multiple payment method support
- **Receipt Generation**: Automatic PDF receipt creation and email delivery
- **Late Fee Calculation**: Automatic late fee computation based on due dates
- **Outstanding Tracking**: Real-time outstanding fee monitoring

### Hostel Management
- **Room Allocation**: Intelligent room assignment based on preferences
- **Occupancy Tracking**: Real-time room availability monitoring
- **Application Processing**: Priority-based hostel application system
- **Maintenance Management**: Room maintenance request tracking

### Exam Management
- **Result Processing**: Comprehensive exam result management
- **Grade Calculation**: Automatic grade and CGPA computation
- **Transcript Generation**: Official transcript creation
- **Performance Analytics**: Detailed academic performance reports

### Reporting & Analytics
- **Dashboard Statistics**: Real-time system metrics
- **Custom Reports**: Flexible report generation with filters
- **Data Export**: Export capabilities to Google Sheets
- **Performance Metrics**: Comprehensive analytics across all modules

## 🔒 Security Features

- **Role-Based Access Control**: Different permission levels for different user types
- **Session Management**: Secure session handling with timeout
- **Password Hashing**: SHA-256 password encryption
- **Account Lockout**: Automatic account lockout after failed attempts
- **Activity Logging**: Comprehensive audit trail of all system activities

## 🚀 Advanced Features

### Automated Workflows
- **Email Notifications**: Automatic email notifications for all major events
- **Daily Backups**: Scheduled daily backups of all data
- **Session Cleanup**: Automatic cleanup of expired sessions
- **Maintenance Tasks**: Scheduled system maintenance

### Integration Capabilities
- **Google Drive**: File storage and backup integration
- **Gmail**: Email notification system
- **Google Sheets**: Database and reporting integration
- **Google Docs**: Document generation for receipts and reports

## 📱 Usage Examples

### Student Admission
```javascript
// Submit new admission
const admissionData = {
  personalInfo: {
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    phone: "+1234567890",
    guardianName: "John Smith",
    address: "123 Main Street"
  },
  academicInfo: {
    course: "Computer Science"
  },
  year: "1st Year"
};

const result = submitAdmissionApplication(admissionData);
```

### Fee Payment Processing
```javascript
// Process fee payment
const paymentData = {
  studentId: "CS24001",
  studentName: "Jane Smith",
  amount: 50000,
  paymentMethod: "Credit Card",
  feeType: "Semester Fee"
};

const result = processFeePayment(paymentData);
```

### Generate Reports
```javascript
// Generate student summary report
const reportData = {
  type: "student_summary",
  filters: {
    course: "Computer Science",
    year: "1st Year"
  }
};

const report = generateReport(reportData);
```

## 🔧 Maintenance

### Regular Tasks
- **Daily Backups**: Automatic daily backups at midnight
- **Session Cleanup**: Expired sessions cleaned every 24 hours
- **Data Validation**: Regular data integrity checks
- **Performance Monitoring**: System performance tracking

### Manual Maintenance
```javascript
// Perform system maintenance
performMaintenance();

// Reset system (use with caution)
resetSystem();

// Get system status
getSystemStatus();
```

## 📞 Support

For technical support or questions:
- Check the system logs in Google Apps Script
- Review the API documentation: `/exec?action=getAPIDocumentation`
- Monitor system status: `/exec?action=getSystemStatus`

## 🔄 Updates and Versioning

Current Version: **1.0.0**

### Version History
- **1.0.0**: Initial release with all core modules
  - Student Management
  - Fee Management
  - Hostel Management
  - Exam Management
  - User Management
  - Reports & Analytics

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 🙏 Acknowledgments

- Google Apps Script platform
- Google Workspace integration
- Educational institutions for requirements and feedback

---

**EduCloud ERP** - Transforming Educational Management with Technology