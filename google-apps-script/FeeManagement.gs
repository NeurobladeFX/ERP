/**
 * Fee Management Module
 * Handles fee payments, receipts, and financial operations
 */

/**
 * Create Fee Management Sheet
 */
function createFeeSheet() {
  const sheet = SpreadsheetApp.create('Fee Management Database');
  const worksheet = sheet.getActiveSheet();
  worksheet.setName('Fee_Transactions');
  
  // Set up headers
  const headers = [
    'Transaction ID', 'Student ID', 'Student Name', 'Course', 'Semester',
    'Fee Type', 'Amount', 'Payment Method', 'Payment Date', 'Status',
    'Receipt Number', 'Academic Year', 'Due Date', 'Late Fee', 'Total Amount',
    'Payment Gateway ID', 'Created Date', 'Updated Date'
  ];
  
  worksheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  worksheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  worksheet.setFrozenRows(1);
  worksheet.autoResizeColumns(1, headers.length);
  
  // Create Fee Structure sheet
  const feeStructureSheet = sheet.insertSheet('Fee_Structure');
  const feeHeaders = ['Course', 'Tuition', 'Hostel', 'Library', 'Lab', 'Sports', 'Total'];
  feeStructureSheet.getRange(1, 1, 1, feeHeaders.length).setValues([feeHeaders]);
  feeStructureSheet.getRange(1, 1, 1, feeHeaders.length).setFontWeight('bold');
  
  // Add sample fee structure
  const feeData = [
    ['Computer Science', 50000, 15000, 2000, 5000, 1000, 73000],
    ['Mechanical Engineering', 48000, 15000, 2000, 6000, 1000, 72000],
    ['Civil Engineering', 45000, 15000, 2000, 4000, 1000, 67000],
    ['Electrical Engineering', 47000, 15000, 2000, 5500, 1000, 70500]
  ];
  
  feeStructureSheet.getRange(2, 1, feeData.length, feeData[0].length).setValues(feeData);
  feeStructureSheet.autoResizeColumns(1, feeHeaders.length);
  
  return sheet;
}

/**
 * Get fee structure data
 */
function getFeeStructureData() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.FEE_SHEET_ID);
    const worksheet = sheet.getSheetByName('Fee_Structure');
    
    const data = worksheet.getDataRange().getValues();
    const feeStructure = {};
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      feeStructure[row[0]] = {
        tuition: row[1],
        hostel: row[2],
        library: row[3],
        lab: row[4],
        sports: row[5],
        total: row[6]
      };
    }
    
    return feeStructure;
    
  } catch (error) {
    Logger.log(`Error getting fee structure: ${error.toString()}`);
    return {
      'Computer Science': { tuition: 50000, hostel: 15000, library: 2000, lab: 5000, sports: 1000, total: 73000 }
    };
  }
}

/**
 * Get fee structure for API
 */
function getFeeStructure() {
  const feeStructure = getFeeStructureData();
  return createResponse(true, 'Fee structure retrieved', feeStructure);
}

/**
 * Handle fee payment
 */
function handleFeePayment(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.FEE_SHEET_ID);
    const transactionSheet = sheet.getSheetByName('Fee_Transactions');
    
    // Generate transaction ID
    const transactionId = `TXN${Date.now()}`;
    const receiptNumber = `RCP${new Date().getFullYear()}${String(transactionSheet.getLastRow()).padStart(4, '0')}`;
    
    // Prepare transaction data
    const transactionData = [
      transactionId,
      data.studentId,
      data.studentName,
      data.course,
      data.semester || 'Current',
      data.feeType || 'Semester Fee',
      data.amount,
      data.paymentMethod,
      new Date(),
      'Completed',
      receiptNumber,
      new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
      data.dueDate || new Date(),
      data.lateFee || 0,
      data.amount + (data.lateFee || 0),
      data.paymentGatewayId || '',
      new Date(),
      new Date()
    ];
    
    // Add transaction to sheet
    transactionSheet.appendRow(transactionData);
    
    // Update student master sheet
    updateStudentFeeStatus(data.studentId, data.amount);
    
    // Generate and email receipt
    const receiptPdf = generateFeeReceipt({
      transactionId: transactionId,
      receiptNumber: receiptNumber,
      studentName: data.studentName,
      course: data.course,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      paymentDate: new Date()
    });
    
    // Email receipt to student
    emailFeeReceipt(data.studentEmail || getStudentEmail(data.studentId), receiptPdf, receiptNumber);
    
    return createResponse(true, 'Payment processed successfully', {
      transactionId: transactionId,
      receiptNumber: receiptNumber,
      amount: data.amount
    });
    
  } catch (error) {
    Logger.log(`Error in handleFeePayment: ${error.toString()}`);
    return createResponse(false, `Payment processing failed: ${error.toString()}`);
  }
}

/**
 * Update student fee status in master sheet
 */
function updateStudentFeeStatus(studentId, paidAmount) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
    const worksheet = sheet.getSheetByName('Students');
    
    const data = worksheet.getDataRange().getValues();
    
    // Find student row
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === studentId) {
        const currentPaid = data[i][17] || 0; // Paid Amount column
        const totalFees = data[i][16]; // Total Fees column
        const newPaidAmount = currentPaid + paidAmount;
        const newDueAmount = totalFees - newPaidAmount;
        
        // Update paid amount, due amount, and fee status
        worksheet.getRange(i + 1, 18).setValue(newPaidAmount); // Paid Amount
        worksheet.getRange(i + 1, 19).setValue(newDueAmount); // Due Amount
        worksheet.getRange(i + 1, 16).setValue(newDueAmount <= 0 ? 'Paid' : 'Partial'); // Fee Status
        worksheet.getRange(i + 1, 24).setValue(new Date()); // Updated Date
        
        break;
      }
    }
    
  } catch (error) {
    Logger.log(`Error updating student fee status: ${error.toString()}`);
  }
}

/**
 * Generate fee receipt PDF
 */
function generateFeeReceipt(receiptData) {
  try {
    // Create a new Google Doc for the receipt
    const doc = DocumentApp.create(`Fee Receipt - ${receiptData.receiptNumber}`);
    const body = doc.getBody();
    
    // Clear existing content
    body.clear();
    
    // Add college header
    const header = body.appendParagraph(CONFIG.COLLEGE_NAME);
    header.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    header.setHeading(DocumentApp.ParagraphHeading.TITLE);
    
    body.appendParagraph('Fee Payment Receipt').setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    body.appendParagraph(''); // Empty line
    
    // Receipt details
    body.appendParagraph(`Receipt Number: ${receiptData.receiptNumber}`);
    body.appendParagraph(`Transaction ID: ${receiptData.transactionId}`);
    body.appendParagraph(`Date: ${receiptData.paymentDate.toLocaleDateString()}`);
    body.appendParagraph(''); // Empty line
    
    // Student details
    body.appendParagraph('Student Details:');
    body.appendParagraph(`Name: ${receiptData.studentName}`);
    body.appendParagraph(`Course: ${receiptData.course}`);
    body.appendParagraph(''); // Empty line
    
    // Payment details
    body.appendParagraph('Payment Details:');
    body.appendParagraph(`Amount Paid: ₹${receiptData.amount.toLocaleString()}`);
    body.appendParagraph(`Payment Method: ${receiptData.paymentMethod}`);
    body.appendParagraph(''); // Empty line
    
    // Footer
    body.appendParagraph('This is a computer-generated receipt.');
    body.appendParagraph(`Generated on: ${new Date().toLocaleString()}`);
    
    // Save and convert to PDF
    doc.saveAndClose();
    
    const pdfBlob = DriveApp.getFileById(doc.getId()).getAs('application/pdf');
    pdfBlob.setName(`Fee_Receipt_${receiptData.receiptNumber}.pdf`);
    
    // Delete the temporary doc
    DriveApp.getFileById(doc.getId()).setTrashed(true);
    
    return pdfBlob;
    
  } catch (error) {
    Logger.log(`Error generating receipt PDF: ${error.toString()}`);
    return null;
  }
}

/**
 * Email fee receipt to student
 */
function emailFeeReceipt(studentEmail, receiptPdf, receiptNumber) {
  try {
    if (!studentEmail || !receiptPdf) {
      Logger.log('Missing email or PDF for receipt');
      return;
    }
    
    const subject = `Fee Payment Receipt - ${receiptNumber}`;
    const body = `
Dear Student,

Thank you for your fee payment. Please find your payment receipt attached.

Receipt Number: ${receiptNumber}
Payment Date: ${new Date().toLocaleDateString()}

Please keep this receipt for your records.

Best regards,
${CONFIG.COLLEGE_NAME}
Finance Office
    `;
    
    MailApp.sendEmail({
      to: studentEmail,
      subject: subject,
      body: body,
      attachments: [receiptPdf]
    });
    
    Logger.log(`Fee receipt emailed to: ${studentEmail}`);
    
  } catch (error) {
    Logger.log(`Error emailing receipt: ${error.toString()}`);
  }
}

/**
 * Get student email from master sheet
 */
function getStudentEmail(studentId) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
    const worksheet = sheet.getSheetByName('Students');
    
    const data = worksheet.getDataRange().getValues();
    
    // Find student row and return email (column 5)
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === studentId) {
        return data[i][4]; // Email column
      }
    }
    
    return null;
    
  } catch (error) {
    Logger.log(`Error getting student email: ${error.toString()}`);
    return null;
  }
}
/**
 * 
Get fees data for dashboard or specific student
 */
function getFeesData(studentId = null) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.FEES_SHEET_ID);
    const worksheet = sheet.getSheetByName('Fee_Transactions');
    const data = worksheet.getDataRange().getValues();
    const headers = data[0];
    
    const feeRecords = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!studentId || data[i][1] === studentId) {
        const record = {};
        headers.forEach((header, index) => {
          record[header.replace(/\s+/g, '')] = data[i][index];
        });
        feeRecords.push(record);
      }
    }
    
    return {
      success: true,
      feeRecords: feeRecords,
      total: feeRecords.length
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Process fee payment with validation
 */
function processFeePayment(data) {
  try {
    // Validate required fields
    if (!data.studentId || !data.amount || !data.paymentMethod) {
      return {
        success: false,
        message: 'Missing required payment information'
      };
    }
    
    const result = handleFeePayment(data);
    return result;
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get outstanding fees report
 */
function getOutstandingFeesReport() {
  try {
    const studentSheet = SpreadsheetApp.openById(CONFIG.STUDENT_SHEET_ID);
    const studentData = studentSheet.getSheetByName('Student_Master').getDataRange().getValues();
    
    const outstandingRecords = [];
    let totalOutstanding = 0;
    
    for (let i = 1; i < studentData.length; i++) {
      const dueAmount = parseFloat(studentData[i][12]) || 0; // Due Amount column
      if (dueAmount > 0) {
        const record = {
          studentId: studentData[i][0],
          studentName: studentData[i][2],
          course: studentData[i][5],
          year: studentData[i][6],
          dueAmount: dueAmount,
          feeStatus: studentData[i][9]
        };
        outstandingRecords.push(record);
        totalOutstanding += dueAmount;
      }
    }
    
    return {
      success: true,
      outstandingRecords: outstandingRecords,
      totalOutstanding: totalOutstanding,
      count: outstandingRecords.length
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get fee statistics for dashboard
 */
function getFeeStatistics() {
  try {
    const feeData = getFeesData();
    const outstandingData = getOutstandingFeesReport();
    
    if (!feeData.success || !outstandingData.success) {
      throw new Error('Failed to fetch fee data');
    }
    
    let totalCollected = 0;
    let monthlyCollection = 0;
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    feeData.feeRecords.forEach(record => {
      const amount = parseFloat(record.TotalAmount) || 0;
      totalCollected += amount;
      
      const paymentDate = new Date(record.PaymentDate);
      if (paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear) {
        monthlyCollection += amount;
      }
    });
    
    return {
      totalCollected: totalCollected,
      monthlyCollection: monthlyCollection,
      totalOutstanding: outstandingData.totalOutstanding,
      outstandingCount: outstandingData.count,
      totalTransactions: feeData.total
    };
  } catch (error) {
    Logger.log('Error getting fee statistics: ' + error.toString());
    return {
      totalCollected: 0,
      monthlyCollection: 0,
      totalOutstanding: 0,
      outstandingCount: 0,
      totalTransactions: 0
    };
  }
}

/**
 * Generate fee report for a date range
 */
function generateFeeReport(startDate, endDate) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.FEES_SHEET_ID);
    const worksheet = sheet.getSheetByName('Fee_Transactions');
    const data = worksheet.getDataRange().getValues();
    
    const reportData = [];
    let totalAmount = 0;
    
    for (let i = 1; i < data.length; i++) {
      const paymentDate = new Date(data[i][8]); // Payment Date column
      if (paymentDate >= new Date(startDate) && paymentDate <= new Date(endDate)) {
        reportData.push({
          transactionId: data[i][0],
          studentId: data[i][1],
          studentName: data[i][2],
          course: data[i][3],
          amount: data[i][6],
          paymentMethod: data[i][7],
          paymentDate: paymentDate,
          status: data[i][9]
        });
        totalAmount += parseFloat(data[i][6]) || 0;
      }
    }
    
    return {
      success: true,
      reportData: reportData,
      totalAmount: totalAmount,
      count: reportData.length,
      dateRange: {
        start: startDate,
        end: endDate
      }
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Send fee reminder emails to students with outstanding dues
 */
function sendFeeReminders() {
  try {
    const outstandingData = getOutstandingFeesReport();
    if (!outstandingData.success) {
      throw new Error('Failed to get outstanding fees data');
    }
    
    let remindersSent = 0;
    
    outstandingData.outstandingRecords.forEach(record => {
      const studentEmail = getStudentEmail(record.studentId);
      if (studentEmail) {
        sendFeeReminderEmail(studentEmail, record);
        remindersSent++;
      }
    });
    
    return {
      success: true,
      message: `Fee reminders sent to ${remindersSent} students`,
      remindersSent: remindersSent
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Send individual fee reminder email
 */
function sendFeeReminderEmail(studentEmail, feeRecord) {
  try {
    const subject = 'Fee Payment Reminder - EduCloud College';
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #ea4335; color: white; padding: 20px; text-align: center;">
          <h1>Fee Payment Reminder</h1>
        </div>
        <div style="padding: 20px;">
          <h2>Dear ${feeRecord.studentName},</h2>
          <p>This is a friendly reminder that you have outstanding fees that need to be paid.</p>
          
          <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <h3>Outstanding Amount: ₹${feeRecord.dueAmount.toLocaleString()}</h3>
            <p><strong>Student ID:</strong> ${feeRecord.studentId}</p>
            <p><strong>Course:</strong> ${feeRecord.course}</p>
            <p><strong>Year:</strong> ${feeRecord.year}</p>
          </div>
          
          <p>Please make the payment at your earliest convenience to avoid any late fees.</p>
          <p>You can pay online through our student portal or visit the accounts office.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
            <p>Best regards,<br>EduCloud College Accounts Office</p>
          </div>
        </div>
      </div>
    `;
    
    GmailApp.sendEmail(studentEmail, subject, '', {
      htmlBody: htmlBody,
      name: 'EduCloud College'
    });
    
    Logger.log(`Fee reminder sent to: ${studentEmail}`);
  } catch (error) {
    Logger.log(`Error sending fee reminder: ${error.toString()}`);
  }
}