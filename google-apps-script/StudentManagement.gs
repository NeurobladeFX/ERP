/**
 * Student Management Module
 * Handles all student-related operations
 */

/**
 * Create Student Master Sheet with proper structure
 */
function createStudentMasterSheet() {
  const sheet = SpreadsheetApp.create('Student Master Database');
  const worksheet = sheet.getActiveSheet();
  worksheet.setName('Students');
  
  // Set up headers
  const headers = [
    'Student ID', 'Application Number', 'First Name', 'Last Name', 'Email', 
    'Phone', 'Date of Birth', 'Gender', 'Address', 'Course', 'Year', 
    'Previous School', 'Percentage', 'Admission Status', 'Admission Date',
    'Fee Status', 'Total Fees', 'Paid Amount', 'Due Amount', 
    'Hostel Room', 'Hostel Status', 'Library Books', 'Created Date', 'Updated Date'
  ];
  
  worksheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  worksheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  worksheet.setFrozenRows(1);
  
  // Set column widths
  worksheet.autoResizeColumns(1, headers.length);
  
  return sheet;
}

/**
 * Generate unique Student ID
 */
function generateStudentId() {
  const currentYear = new Date().getFullYear();
  const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
  const worksheet = sheet.getSheetByName('Students');
  
  // Get last row to determine next ID
  const lastRow = worksheet.getLastRow();
  const nextNumber = lastRow; // Since row 1 is header, this gives us the count
  
  // Format: STU2024001, STU2024002, etc.
  const studentId = `STU${currentYear}${String(nextNumber).padStart(3, '0')}`;
  
  return studentId;
}

/**
 * Handle admission form submission
 */
function handleAdmissionSubmission(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
    const worksheet = sheet.getSheetByName('Students');
    
    // Generate unique IDs
    const studentId = generateStudentId();
    const applicationNumber = `APP${new Date().getFullYear()}${String(worksheet.getLastRow()).padStart(3, '0')}`;
    
    // Calculate fees based on course
    const feeStructure = getFeeStructureData();
    const courseFees = feeStructure[data.personalInfo.course] || feeStructure['Computer Science'];
    const totalFees = Object.values(courseFees).reduce((sum, fee) => sum + fee, 0);
    
    // Prepare row data
    const rowData = [
      studentId,
      applicationNumber,
      data.personalInfo.firstName,
      data.personalInfo.lastName,
      data.personalInfo.email,
      data.personalInfo.phone,
      data.personalInfo.dateOfBirth,
      data.personalInfo.gender,
      data.personalInfo.address,
      data.academicInfo.course,
      '1st Year', // Default for new admissions
      data.academicInfo.previousSchool,
      data.academicInfo.percentage,
      'Pending', // Default status
      new Date(),
      'Pending', // Fee status
      totalFees,
      0, // Paid amount
      totalFees, // Due amount
      '', // Hostel room (empty initially)
      'Not Applied', // Hostel status
      '', // Library books
      new Date(),
      new Date()
    ];
    
    // Add to sheet
    worksheet.appendRow(rowData);
    
    // Send confirmation email
    sendAdmissionConfirmationEmail(data.personalInfo.email, {
      studentId: studentId,
      applicationNumber: applicationNumber,
      name: `${data.personalInfo.firstName} ${data.personalInfo.lastName}`,
      course: data.academicInfo.course
    });
    
    return createResponse(true, 'Admission application submitted successfully', {
      studentId: studentId,
      applicationNumber: applicationNumber
    });
    
  } catch (error) {
    Logger.log(`Error in handleAdmissionSubmission: ${error.toString()}`);
    return createResponse(false, `Failed to submit admission: ${error.toString()}`);
  }
}

/**
 * Get student data by ID
 */
function getStudentData(studentId) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
    const worksheet = sheet.getSheetByName('Students');
    
    const data = worksheet.getDataRange().getValues();
    const headers = data[0];
    
    // Find student row
    const studentRow = data.find(row => row[0] === studentId);
    
    if (!studentRow) {
      return createResponse(false, 'Student not found');
    }
    
    // Convert to object
    const studentData = {};
    headers.forEach((header, index) => {
      studentData[header] = studentRow[index];
    });
    
    return createResponse(true, 'Student data retrieved', studentData);
    
  } catch (error) {
    Logger.log(`Error in getStudentData: ${error.toString()}`);
    return createResponse(false, `Failed to get student data: ${error.toString()}`);
  }
}

/**
 * Get list of all students (for admin)
 */
function getStudentList() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
    const worksheet = sheet.getSheetByName('Students');
    
    const data = worksheet.getDataRange().getValues();
    const headers = data[0];
    const students = [];
    
    // Convert rows to objects (skip header row)
    for (let i = 1; i < data.length; i++) {
      const student = {};
      headers.forEach((header, index) => {
        student[header] = data[i][index];
      });
      students.push(student);
    }
    
    return createResponse(true, 'Student list retrieved', students);
    
  } catch (error) {
    Logger.log(`Error in getStudentList: ${error.toString()}`);
    return createResponse(false, `Failed to get student list: ${error.toString()}`);
  }
}

/**
 * Send admission confirmation email
 */
function sendAdmissionConfirmationEmail(email, details) {
  try {
    const subject = `Admission Application Received - ${details.applicationNumber}`;
    const body = `
Dear ${details.name},

Thank you for applying to ${CONFIG.COLLEGE_NAME}!

Your admission application has been successfully received and is under review.

Application Details:
- Application Number: ${details.applicationNumber}
- Student ID: ${details.studentId}
- Course: ${details.course}
- Submission Date: ${new Date().toLocaleDateString()}

You will receive an email notification once your application is reviewed.

For any queries, please contact our admissions office.

Best regards,
${CONFIG.COLLEGE_NAME}
Admissions Office
    `;
    
    MailApp.sendEmail(email, subject, body);
    Logger.log(`Admission confirmation email sent to: ${email}`);
    
  } catch (error) {
    Logger.log(`Error sending admission email: ${error.toString()}`);
  }
}