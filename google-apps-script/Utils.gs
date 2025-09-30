/**
 * Utility Functions
 * Common helper functions used across the ERP system
 */

/**
 * Create standardized API response
 */
function createResponse(success, message, data = null) {
  const response = {
    success: success,
    message: message,
    timestamp: new Date().toISOString()
  };
  
  if (data !== null) {
    response.data = data;
  }
  
  return response;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format
 */
function isValidPhone(phone) {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

/**
 * Generate unique ID with prefix
 */
function generateUniqueId(prefix = 'ID') {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Format currency amount
 */
function formatCurrency(amount, currency = '₹') {
  if (isNaN(amount)) return `${currency}0.00`;
  return `${currency}${parseFloat(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

/**
 * Format date to readable string
 */
function formatDate(date, format = 'DD/MM/YYYY') {
  if (!date) return '';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  
  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    default:
      return d.toLocaleDateString();
  }
}

/**
 * Calculate age from date of birth
 */
function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return 0;
  
  const dob = new Date(dateOfBirth);
  const today = new Date();
  
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * Sanitize string input
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>\"']/g, '');
}

/**
 * Validate required fields
 */
function validateRequiredFields(data, requiredFields) {
  const missingFields = [];
  
  requiredFields.forEach(field => {
    if (!data[field] || data[field].toString().trim() === '') {
      missingFields.push(field);
    }
  });
  
  return {
    isValid: missingFields.length === 0,
    missingFields: missingFields
  };
}

/**
 * Convert string to title case
 */
function toTitleCase(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}

/**
 * Generate random password
 */
function generateRandomPassword(length = 8) {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  return password;
}

/**
 * Hash password using SHA-256
 */
function hashPassword(password) {
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password);
  return hash.map(byte => (byte + 256) % 256)
             .map(byte => byte.toString(16).padStart(2, '0'))
             .join('');
}

/**
 * Log activity with timestamp
 */
function logActivity(action, userId, details = '') {
  const logEntry = {
    timestamp: new Date().toISOString(),
    action: action,
    userId: userId,
    details: details
  };
  
  Logger.log(`ACTIVITY: ${JSON.stringify(logEntry)}`);
  
  // Optionally store in a separate activity log sheet
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    let activitySheet;
    
    try {
      activitySheet = sheet.getSheetByName('Activity_Log');
    } catch (e) {
      activitySheet = sheet.insertSheet('Activity_Log');
      const headers = ['Timestamp', 'Action', 'User ID', 'Details'];
      activitySheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      activitySheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }
    
    activitySheet.appendRow([
      logEntry.timestamp,
      logEntry.action,
      logEntry.userId,
      logEntry.details
    ]);
  } catch (error) {
    Logger.log('Error logging activity: ' + error.toString());
  }
}

/**
 * Send notification email
 */
function sendNotificationEmail(to, subject, htmlBody, attachments = []) {
  try {
    if (!isValidEmail(to)) {
      throw new Error('Invalid email address');
    }
    
    const emailOptions = {
      htmlBody: htmlBody,
      name: 'EduCloud ERP System'
    };
    
    if (attachments.length > 0) {
      emailOptions.attachments = attachments;
    }
    
    GmailApp.sendEmail(to, subject, '', emailOptions);
    
    Logger.log(`Email sent to: ${to}, Subject: ${subject}`);
    return true;
  } catch (error) {
    Logger.log(`Error sending email: ${error.toString()}`);
    return false;
  }
}

/**
 * Create PDF from HTML content
 */
function createPdfFromHtml(htmlContent, fileName) {
  try {
    // Create a temporary document
    const doc = DocumentApp.create(fileName);
    const body = doc.getBody();
    
    // Clear existing content
    body.clear();
    
    // Add HTML content (simplified - Apps Script doesn't support full HTML)
    body.appendParagraph(htmlContent);
    
    // Save and get as PDF
    doc.saveAndClose();
    const pdfBlob = DriveApp.getFileById(doc.getId()).getAs('application/pdf');
    
    // Clean up temporary document
    DriveApp.getFileById(doc.getId()).setTrashed(true);
    
    return pdfBlob;
  } catch (error) {
    Logger.log('Error creating PDF: ' + error.toString());
    return null;
  }
}

/**
 * Backup sheet data to JSON
 */
function backupSheetToJson(sheetId, sheetName) {
  try {
    const sheet = SpreadsheetApp.openById(sheetId);
    const worksheet = sheet.getSheetByName(sheetName);
    const data = worksheet.getDataRange().getValues();
    
    if (data.length === 0) return null;
    
    const headers = data[0];
    const jsonData = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = {};
      headers.forEach((header, index) => {
        row[header] = data[i][index];
      });
      jsonData.push(row);
    }
    
    return {
      sheetName: sheetName,
      headers: headers,
      data: jsonData,
      backupDate: new Date().toISOString(),
      totalRecords: jsonData.length
    };
  } catch (error) {
    Logger.log('Error backing up sheet: ' + error.toString());
    return null;
  }
}

/**
 * Restore sheet data from JSON
 */
function restoreSheetFromJson(sheetId, sheetName, jsonData) {
  try {
    const sheet = SpreadsheetApp.openById(sheetId);
    const worksheet = sheet.getSheetByName(sheetName);
    
    // Clear existing data
    worksheet.clear();
    
    // Set headers
    worksheet.getRange(1, 1, 1, jsonData.headers.length)
             .setValues([jsonData.headers]);
    worksheet.getRange(1, 1, 1, jsonData.headers.length)
             .setFontWeight('bold');
    
    // Set data
    if (jsonData.data.length > 0) {
      const rows = jsonData.data.map(record => 
        jsonData.headers.map(header => record[header])
      );
      
      worksheet.getRange(2, 1, rows.length, jsonData.headers.length)
               .setValues(rows);
    }
    
    return {
      success: true,
      message: `Restored ${jsonData.data.length} records to ${sheetName}`
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get system configuration
 */
function getSystemConfig() {
  return {
    COLLEGE_NAME: 'EduCloud College',
    COLLEGE_ADDRESS: '123 Education Street, Knowledge City, State 12345',
    COLLEGE_PHONE: '+1-234-567-8900',
    COLLEGE_EMAIL: 'info@educloud.edu',
    COLLEGE_WEBSITE: 'https://www.educloud.edu',
    ACADEMIC_YEAR: '2024-2025',
    CURRENT_SEMESTER: 'Semester 1',
    SYSTEM_VERSION: '1.0.0',
    LAST_UPDATED: new Date().toISOString()
  };
}

/**
 * Validate student ID format
 */
function isValidStudentId(studentId) {
  // Format: CS24001, ME24002, etc.
  const studentIdRegex = /^[A-Z]{2}\d{5}$/;
  return studentIdRegex.test(studentId);
}

/**
 * Calculate business days between two dates
 */
function calculateBusinessDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  let businessDays = 0;
  const currentDate = new Date(start);
  
  while (currentDate <= end) {
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
      businessDays++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return businessDays;
}

/**
 * Format file size in human readable format
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Clean up old files in Drive folder
 */
function cleanupOldFiles(folderId, daysOld = 30) {
  try {
    const folder = DriveApp.getFolderById(folderId);
    const files = folder.getFiles();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    let deletedCount = 0;
    
    while (files.hasNext()) {
      const file = files.next();
      if (file.getDateCreated() < cutoffDate) {
        file.setTrashed(true);
        deletedCount++;
      }
    }
    
    return {
      success: true,
      deletedCount: deletedCount,
      message: `Cleaned up ${deletedCount} old files`
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get sheet statistics
 */
function getSheetStatistics(sheetId) {
  try {
    const sheet = SpreadsheetApp.openById(sheetId);
    const worksheets = sheet.getSheets();
    
    const stats = {
      totalSheets: worksheets.length,
      sheets: []
    };
    
    worksheets.forEach(worksheet => {
      const lastRow = worksheet.getLastRow();
      const lastColumn = worksheet.getLastColumn();
      
      stats.sheets.push({
        name: worksheet.getName(),
        rows: lastRow,
        columns: lastColumn,
        cells: lastRow * lastColumn,
        hasData: lastRow > 1
      });
    });
    
    return stats;
  } catch (error) {
    Logger.log('Error getting sheet statistics: ' + error.toString());
    return null;
  }
}

/**
 * Validate and format phone number
 */
function formatPhoneNumber(phone, countryCode = '+91') {
  if (!phone) return '';
  
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');
  
  // Add country code if not present
  if (digits.length === 10) {
    return `${countryCode}${digits}`;
  } else if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  
  return phone; // Return original if can't format
}

/**
 * Check if date is within academic year
 */
function isWithinAcademicYear(date, academicYear = '2024-2025') {
  const checkDate = new Date(date);
  const [startYear, endYear] = academicYear.split('-').map(y => parseInt(y));
  
  const academicStart = new Date(startYear, 5, 1); // June 1st
  const academicEnd = new Date(endYear, 4, 31); // May 31st
  
  return checkDate >= academicStart && checkDate <= academicEnd;
}

/**
 * Generate QR code data URL (placeholder - would need external service)
 */
function generateQRCode(data) {
  // This is a placeholder - in real implementation, you'd use a QR code service
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data)}`;
}

/**
 * Validate Indian PAN number format
 */
function isValidPAN(pan) {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan);
}

/**
 * Validate Indian Aadhaar number format
 */
function isValidAadhaar(aadhaar) {
  const aadhaarRegex = /^\d{12}$/;
  return aadhaarRegex.test(aadhaar.replace(/\s/g, ''));
}

/**
 * Get current academic semester based on date
 */
function getCurrentSemester(date = new Date()) {
  const month = date.getMonth() + 1; // JavaScript months are 0-indexed
  
  if (month >= 6 && month <= 11) {
    return 'Semester 1'; // June to November
  } else {
    return 'Semester 2'; // December to May
  }
}

/**
 * Calculate CGPA from grade points
 */
function calculateCGPA(gradePoints, credits) {
  if (!Array.isArray(gradePoints) || !Array.isArray(credits) || 
      gradePoints.length !== credits.length) {
    return 0;
  }
  
  let totalPoints = 0;
  let totalCredits = 0;
  
  for (let i = 0; i < gradePoints.length; i++) {
    totalPoints += gradePoints[i] * credits[i];
    totalCredits += credits[i];
  }
  
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
}