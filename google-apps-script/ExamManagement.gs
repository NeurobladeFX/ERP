/**
 * Exam Management Module for EduCloud ERP
 * Handles exam marks, result generation, and mark sheet creation
 */

/**
 * Create Exam Management Sheet
 */
function createExamSheet() {
  const sheet = SpreadsheetApp.create('EduCloud ERP - Exam Management Database');
  
  // Subjects sheet
  const subjectsSheet = sheet.getActiveSheet();
  subjectsSheet.setName('Subjects');
  
  const subjectHeaders = [
    'Subject Code', 'Subject Name', 'Course', 'Year', 'Semester', 
    'Credits', 'Max Marks', 'Pass Marks', 'Faculty', 'Created Date'
  ];
  
  subjectsSheet.getRange(1, 1, 1, subjectHeaders.length).setValues([subjectHeaders]);
  subjectsSheet.getRange(1, 1, 1, subjectHeaders.length).setFontWeight('bold');
  
  // Exams sheet
  const examsSheet = sheet.insertSheet('Exams');
  const examHeaders = [
    'Exam ID', 'Exam Name', 'Subject Code', 'Exam Date', 'Duration', 
    'Total Marks', 'Exam Type', 'Status', 'Created By', 'Created Date'
  ];
  
  examsSheet.getRange(1, 1, 1, examHeaders.length).setValues([examHeaders]);
  examsSheet.getRange(1, 1, 1, examHeaders.length).setFontWeight('bold');
  
  // Student Marks sheet
  const marksSheet = sheet.insertSheet('Student_Marks');
  const marksHeaders = [
    'Mark ID', 'Student ID', 'Student Name', 'Exam ID', 'Subject Code', 
    'Marks Obtained', 'Total Marks', 'Percentage', 'Grade', 'Status', 'Entered Date'
  ];
  
  marksSheet.getRange(1, 1, 1, marksHeaders.length).setValues([marksHeaders]);
  marksSheet.getRange(1, 1, 1, marksHeaders.length).setFontWeight('bold');
  
  // Results sheet
  const resultsSheet = sheet.insertSheet('Results');
  const resultHeaders = [
    'Result ID', 'Student ID', 'Student Name', 'Course', 'Year', 'Semester',
    'Total Marks', 'Marks Obtained', 'Percentage', 'Grade', 'Result', 'Generated Date'
  ];
  
  resultsSheet.getRange(1, 1, 1, resultHeaders.length).setValues([resultHeaders]);
  resultsSheet.getRange(1, 1, 1, resultHeaders.length).setFontWeight('bold');
  
  Logger.log('Exam Management Database created: ' + sheet.getUrl());
  return sheet.getUrl();
}

/**
 * Add new subject
 */
function addSubject(subjectData) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Subjects');
  const newRow = [
    subjectData.code,
    subjectData.name,
    subjectData.course,
    subjectData.year,
    subjectData.semester,
    subjectData.credits,
    subjectData.maxMarks,
    subjectData.passMarks,
    subjectData.faculty,
    new Date()
  ];
  
  sheet.appendRow(newRow);
  return { success: true, message: 'Subject added successfully' };
}

/**
 * Create new exam
 */
function createExam(examData) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Exams');
  const examId = 'EXM' + Utilities.getUuid().substring(0, 8).toUpperCase();
  
  const newRow = [
    examId,
    examData.name,
    examData.subjectCode,
    examData.date,
    examData.duration,
    examData.totalMarks,
    examData.type,
    'Scheduled',
    Session.getActiveUser().getEmail(),
    new Date()
  ];
  
  sheet.appendRow(newRow);
  return { success: true, examId: examId, message: 'Exam created successfully' };
}

/**
 * Enter student marks
 */
function enterMarks(marksData) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Student_Marks');
  const markId = 'MRK' + Utilities.getUuid().substring(0, 8).toUpperCase();
  
  const percentage = (marksData.marksObtained / marksData.totalMarks) * 100;
  const grade = calculateGrade(percentage);
  const status = percentage >= 40 ? 'Pass' : 'Fail';
  
  const newRow = [
    markId,
    marksData.studentId,
    marksData.studentName,
    marksData.examId,
    marksData.subjectCode,
    marksData.marksObtained,
    marksData.totalMarks,
    percentage.toFixed(2),
    grade,
    status,
    new Date()
  ];
  
  sheet.appendRow(newRow);
  return { success: true, markId: markId, percentage: percentage.toFixed(2), grade: grade };
}

/**
 * Calculate grade based on percentage
 */
function calculateGrade(percentage) {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C+';
  if (percentage >= 40) return 'C';
  return 'F';
}

/**
 * Generate student result
 */
function generateResult(studentId, course, year, semester) {
  const marksSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Student_Marks');
  const resultsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Results');
  
  const data = marksSheet.getDataRange().getValues();
  const studentMarks = data.filter(row => row[1] === studentId);
  
  if (studentMarks.length === 0) {
    return { success: false, message: 'No marks found for student' };
  }
  
  let totalMarks = 0;
  let marksObtained = 0;
  let studentName = studentMarks[0][2];
  
  studentMarks.forEach(mark => {
    totalMarks += mark[6]; // Total marks column
    marksObtained += mark[5]; // Marks obtained column
  });
  
  const percentage = (marksObtained / totalMarks) * 100;
  const grade = calculateGrade(percentage);
  const result = percentage >= 40 ? 'Pass' : 'Fail';
  
  const resultId = 'RES' + Utilities.getUuid().substring(0, 8).toUpperCase();
  
  const newRow = [
    resultId,
    studentId,
    studentName,
    course,
    year,
    semester,
    totalMarks,
    marksObtained,
    percentage.toFixed(2),
    grade,
    result,
    new Date()
  ];
  
  resultsSheet.appendRow(newRow);
  
  return {
    success: true,
    resultId: resultId,
    percentage: percentage.toFixed(2),
    grade: grade,
    result: result
  };
}

/**
 * Get student marks by ID
 */
function getStudentMarks(studentId) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Student_Marks');
  const data = sheet.getDataRange().getValues();
  
  const studentMarks = data.filter(row => row[1] === studentId);
  
  return studentMarks.map(row => ({
    markId: row[0],
    studentId: row[1],
    studentName: row[2],
    examId: row[3],
    subjectCode: row[4],
    marksObtained: row[5],
    totalMarks: row[6],
    percentage: row[7],
    grade: row[8],
    status: row[9],
    enteredDate: row[10]
  }));
}

/**
 * Generate mark sheet PDF
 */
function generateMarkSheet(studentId) {
  const marks = getStudentMarks(studentId);
  
  if (marks.length === 0) {
    return { success: false, message: 'No marks found for student' };
  }
  
  // Create a new document for the mark sheet
  const doc = DocumentApp.create(`Mark Sheet - ${marks[0].studentName}`);
  const body = doc.getBody();
  
  // Header
  body.appendParagraph('EduCloud ERP - Official Mark Sheet').setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph(`Student: ${marks[0].studentName}`).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph(`Student ID: ${studentId}`);
  body.appendParagraph(`Generated on: ${new Date().toLocaleDateString()}`);
  body.appendParagraph('');
  
  // Create table
  const table = body.appendTable();
  
  // Table headers
  const headerRow = table.appendTableRow();
  headerRow.appendTableCell('Subject Code');
  headerRow.appendTableCell('Marks Obtained');
  headerRow.appendTableCell('Total Marks');
  headerRow.appendTableCell('Percentage');
  headerRow.appendTableCell('Grade');
  headerRow.appendTableCell('Status');
  
  // Add marks data
  marks.forEach(mark => {
    const row = table.appendTableRow();
    row.appendTableCell(mark.subjectCode);
    row.appendTableCell(mark.marksObtained.toString());
    row.appendTableCell(mark.totalMarks.toString());
    row.appendTableCell(mark.percentage + '%');
    row.appendTableCell(mark.grade);
    row.appendTableCell(mark.status);
  });
  
  // Calculate overall result
  const totalMarks = marks.reduce((sum, mark) => sum + mark.totalMarks, 0);
  const marksObtained = marks.reduce((sum, mark) => sum + mark.marksObtained, 0);
  const overallPercentage = (marksObtained / totalMarks) * 100;
  const overallGrade = calculateGrade(overallPercentage);
  const overallResult = overallPercentage >= 40 ? 'PASS' : 'FAIL';
  
  body.appendParagraph('');
  body.appendParagraph('OVERALL RESULT').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph(`Total Marks: ${totalMarks}`);
  body.appendParagraph(`Marks Obtained: ${marksObtained}`);
  body.appendParagraph(`Percentage: ${overallPercentage.toFixed(2)}%`);
  body.appendParagraph(`Grade: ${overallGrade}`);
  body.appendParagraph(`Result: ${overallResult}`);
  
  doc.saveAndClose();
  
  return {
    success: true,
    documentUrl: doc.getUrl(),
    overallPercentage: overallPercentage.toFixed(2),
    overallGrade: overallGrade,
    overallResult: overallResult
  };
}

/**
 * Web app function to handle HTTP requests
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch (action) {
      case 'addSubject':
        return ContentService.createTextOutput(JSON.stringify(addSubject(data.subjectData)));
      case 'createExam':
        return ContentService.createTextOutput(JSON.stringify(createExam(data.examData)));
      case 'enterMarks':
        return ContentService.createTextOutput(JSON.stringify(enterMarks(data.marksData)));
      case 'generateResult':
        return ContentService.createTextOutput(JSON.stringify(generateResult(data.studentId, data.course, data.year, data.semester)));
      case 'getStudentMarks':
        return ContentService.createTextOutput(JSON.stringify(getStudentMarks(data.studentId)));
      case 'generateMarkSheet':
        return ContentService.createTextOutput(JSON.stringify(generateMarkSheet(data.studentId)));
      default:
        return ContentService.createTextOutput(JSON.stringify({ success: false, message: 'Invalid action' }));
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: error.toString() }));
  }
}/**
 
* Get exams data for API calls
 */
function getExamsData(studentId = null) {
  try {
    if (studentId) {
      // Get student-specific exam data
      return getStudentExamData(studentId);
    } else {
      // Get all exam data for admin
      return getAllExamData();
    }
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get student-specific exam data
 */
function getStudentExamData(studentId) {
  try {
    const marks = getStudentMarks(studentId);
    const resultsSheet = SpreadsheetApp.openById(CONFIG.EXAMS_SHEET_ID).getSheetByName('Results');
    const resultsData = resultsSheet.getDataRange().getValues();
    
    let studentResult = null;
    for (let i = 1; i < resultsData.length; i++) {
      if (resultsData[i][1] === studentId) {
        studentResult = {
          resultId: resultsData[i][0],
          studentId: resultsData[i][1],
          studentName: resultsData[i][2],
          course: resultsData[i][3],
          year: resultsData[i][4],
          semester: resultsData[i][5],
          totalMarks: resultsData[i][6],
          marksObtained: resultsData[i][7],
          percentage: resultsData[i][8],
          grade: resultsData[i][9],
          result: resultsData[i][10],
          generatedDate: resultsData[i][11]
        };
        break;
      }
    }
    
    return {
      success: true,
      marks: marks,
      result: studentResult,
      totalSubjects: marks.length
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get all exam data for admin
 */
function getAllExamData() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.EXAMS_SHEET_ID);
    
    // Get subjects
    const subjectsSheet = sheet.getSheetByName('Subjects');
    const subjectsData = subjectsSheet.getDataRange().getValues();
    const subjects = [];
    
    for (let i = 1; i < subjectsData.length; i++) {
      subjects.push({
        code: subjectsData[i][0],
        name: subjectsData[i][1],
        course: subjectsData[i][2],
        year: subjectsData[i][3],
        semester: subjectsData[i][4],
        credits: subjectsData[i][5],
        maxMarks: subjectsData[i][6],
        passMarks: subjectsData[i][7],
        faculty: subjectsData[i][8]
      });
    }
    
    // Get exams
    const examsSheet = sheet.getSheetByName('Exams');
    const examsData = examsSheet.getDataRange().getValues();
    const exams = [];
    
    for (let i = 1; i < examsData.length; i++) {
      exams.push({
        examId: examsData[i][0],
        name: examsData[i][1],
        subjectCode: examsData[i][2],
        date: examsData[i][3],
        duration: examsData[i][4],
        totalMarks: examsData[i][5],
        type: examsData[i][6],
        status: examsData[i][7],
        createdBy: examsData[i][8],
        createdDate: examsData[i][9]
      });
    }
    
    // Get all marks
    const marksSheet = sheet.getSheetByName('Student_Marks');
    const marksData = marksSheet.getDataRange().getValues();
    const marks = [];
    
    for (let i = 1; i < marksData.length; i++) {
      marks.push({
        markId: marksData[i][0],
        studentId: marksData[i][1],
        studentName: marksData[i][2],
        examId: marksData[i][3],
        subjectCode: marksData[i][4],
        marksObtained: marksData[i][5],
        totalMarks: marksData[i][6],
        percentage: marksData[i][7],
        grade: marksData[i][8],
        status: marksData[i][9],
        enteredDate: marksData[i][10]
      });
    }
    
    return {
      success: true,
      subjects: subjects,
      exams: exams,
      marks: marks,
      statistics: getExamStatistics()
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get exam statistics for dashboard
 */
function getExamStatistics() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.EXAMS_SHEET_ID);
    
    const examsSheet = sheet.getSheetByName('Exams');
    const marksSheet = sheet.getSheetByName('Student_Marks');
    const resultsSheet = sheet.getSheetByName('Results');
    
    const examsData = examsSheet.getDataRange().getValues();
    const marksData = marksSheet.getDataRange().getValues();
    const resultsData = resultsSheet.getDataRange().getValues();
    
    let totalExams = examsData.length - 1; // Exclude header
    let completedExams = 0;
    let totalStudentsEvaluated = marksData.length - 1;
    let totalResults = resultsData.length - 1;
    
    // Count completed exams
    for (let i = 1; i < examsData.length; i++) {
      if (examsData[i][7] === 'Completed') { // Status column
        completedExams++;
      }
    }
    
    // Calculate grade distribution
    let gradeDistribution = {};
    let totalMarks = 0;
    let totalObtained = 0;
    
    for (let i = 1; i < marksData.length; i++) {
      const grade = marksData[i][8]; // Grade column
      gradeDistribution[grade] = (gradeDistribution[grade] || 0) + 1;
      
      totalMarks += parseFloat(marksData[i][6]) || 0; // Total marks
      totalObtained += parseFloat(marksData[i][5]) || 0; // Marks obtained
    }
    
    const averagePercentage = totalMarks > 0 ? ((totalObtained / totalMarks) * 100).toFixed(2) : 0;
    
    return {
      totalExams: totalExams,
      completedExams: completedExams,
      pendingExams: totalExams - completedExams,
      totalStudentsEvaluated: totalStudentsEvaluated,
      totalResults: totalResults,
      gradeDistribution: gradeDistribution,
      averagePercentage: parseFloat(averagePercentage)
    };
  } catch (error) {
    Logger.log('Error getting exam statistics: ' + error.toString());
    return {
      totalExams: 0,
      completedExams: 0,
      pendingExams: 0,
      totalStudentsEvaluated: 0,
      totalResults: 0,
      gradeDistribution: {},
      averagePercentage: 0
    };
  }
}

/**
 * Submit exam results (wrapper function for API compatibility)
 */
function submitExamResults(data) {
  try {
    const result = enterMarks({
      studentId: data.studentId,
      studentName: data.studentName,
      examId: data.examId,
      subjectCode: data.subjectCode,
      marksObtained: data.marksObtained,
      totalMarks: data.maxMarks
    });
    
    if (result.success) {
      return {
        success: true,
        resultId: result.markId,
        grade: result.grade,
        percentage: result.percentage,
        message: 'Exam results submitted successfully'
      };
    } else {
      return result;
    }
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Update student exam status in master sheet
 */
function updateStudentExamStatus(studentId, grade) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_SHEET_ID);
    const studentSheet = sheet.getSheetByName('Student_Master');
    const data = studentSheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === studentId) {
        studentSheet.getRange(i + 1, 16).setValue('Completed'); // Exam Status
        studentSheet.getRange(i + 1, 17).setValue(grade); // Overall Grade
        studentSheet.getRange(i + 1, 32).setValue(new Date()); // Updated Date
        break;
      }
    }
  } catch (error) {
    Logger.log('Error updating student exam status: ' + error.toString());
  }
}

/**
 * Generate comprehensive result report
 */
function generateResultReport(filters = {}) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.EXAMS_SHEET_ID);
    const resultsSheet = sheet.getSheetByName('Results');
    const data = resultsSheet.getDataRange().getValues();
    
    const results = [];
    
    for (let i = 1; i < data.length; i++) {
      const result = {
        resultId: data[i][0],
        studentId: data[i][1],
        studentName: data[i][2],
        course: data[i][3],
        year: data[i][4],
        semester: data[i][5],
        totalMarks: data[i][6],
        marksObtained: data[i][7],
        percentage: data[i][8],
        grade: data[i][9],
        result: data[i][10],
        generatedDate: data[i][11]
      };
      
      // Apply filters
      if (filters.course && result.course !== filters.course) continue;
      if (filters.year && result.year !== filters.year) continue;
      if (filters.semester && result.semester !== filters.semester) continue;
      
      results.push(result);
    }
    
    return {
      success: true,
      results: results,
      total: results.length,
      filters: filters
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Send result notification email
 */
function sendResultNotification(studentId, resultData) {
  try {
    const studentData = getStudentById(studentId);
    if (!studentData.success || !studentData.student.Email) {
      return;
    }
    
    const subject = 'Exam Results Published - EduCloud College';
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #9c27b0; color: white; padding: 20px; text-align: center;">
          <h1>Exam Results Published</h1>
        </div>
        <div style="padding: 20px;">
          <h2>Dear ${resultData.studentName},</h2>
          <p>Your exam results have been published and are now available.</p>
          
          <div style="background: #f3e5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Result Summary:</h3>
            <p><strong>Course:</strong> ${resultData.course}</p>
            <p><strong>Year:</strong> ${resultData.year}</p>
            <p><strong>Semester:</strong> ${resultData.semester}</p>
            <p><strong>Total Marks:</strong> ${resultData.totalMarks}</p>
            <p><strong>Marks Obtained:</strong> ${resultData.marksObtained}</p>
            <p><strong>Percentage:</strong> ${resultData.percentage}%</p>
            <p><strong>Grade:</strong> ${resultData.grade}</p>
            <p><strong>Result:</strong> ${resultData.result}</p>
          </div>
          
          <p>You can view your detailed mark sheet and download it from the student portal.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
            <p>Best regards,<br>EduCloud College Examination Office</p>
          </div>
        </div>
      </div>
    `;
    
    GmailApp.sendEmail(studentData.student.Email, subject, '', {
      htmlBody: htmlBody,
      name: 'EduCloud College'
    });
    
    Logger.log('Result notification sent to: ' + studentData.student.Email);
  } catch (error) {
    Logger.log('Error sending result notification: ' + error.toString());
  }
}