/**
 * Reports and Analytics Module
 * Handles report generation, data analysis, and dashboard statistics
 */

/**
 * Generate comprehensive report based on type and filters
 */
function generateReport(reportData) {
  try {
    const reportType = reportData.type;
    const filters = reportData.filters || {};
    
    switch (reportType) {
      case 'student_summary':
        return generateStudentSummaryReport(filters);
      case 'fee_collection':
        return generateFeeCollectionReport(filters);
      case 'hostel_occupancy':
        return generateHostelOccupancyReport(filters);
      case 'exam_results':
        return generateExamResultsReport(filters);
      case 'admission_analysis':
        return generateAdmissionAnalysisReport(filters);
      case 'financial_summary':
        return generateFinancialSummaryReport(filters);
      case 'academic_performance':
        return generateAcademicPerformanceReport(filters);
      default:
        return {
          success: false,
          message: 'Invalid report type'
        };
    }
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Generate student summary report
 */
function generateStudentSummaryReport(filters) {
  try {
    const studentData = getStudentsList();
    if (!studentData.success) {
      throw new Error('Failed to fetch student data');
    }
    
    const students = studentData.students;
    let filteredStudents = students;
    
    // Apply filters
    if (filters.course) {
      filteredStudents = filteredStudents.filter(s => s.Course === filters.course);
    }
    if (filters.year) {
      filteredStudents = filteredStudents.filter(s => s.Year === filters.year);
    }
    if (filters.status) {
      filteredStudents = filteredStudents.filter(s => s.Status === filters.status);
    }
    
    // Generate statistics
    const courseWiseCount = {};
    const yearWiseCount = {};
    const statusWiseCount = {};
    const feeStatusCount = {};
    
    filteredStudents.forEach(student => {
      // Course-wise count
      courseWiseCount[student.Course] = (courseWiseCount[student.Course] || 0) + 1;
      
      // Year-wise count
      yearWiseCount[student.Year] = (yearWiseCount[student.Year] || 0) + 1;
      
      // Status-wise count
      statusWiseCount[student.Status] = (statusWiseCount[student.Status] || 0) + 1;
      
      // Fee status count
      feeStatusCount[student.FeeStatus] = (feeStatusCount[student.FeeStatus] || 0) + 1;
    });
    
    return {
      success: true,
      reportType: 'Student Summary Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalStudents: filteredStudents.length,
        courseWiseBreakdown: courseWiseCount,
        yearWiseBreakdown: yearWiseCount,
        statusWiseBreakdown: statusWiseCount,
        feeStatusBreakdown: feeStatusCount,
        students: filteredStudents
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
 * Generate fee collection report
 */
function generateFeeCollectionReport(filters) {
  try {
    const feeData = getFeesData();
    if (!feeData.success) {
      throw new Error('Failed to fetch fee data');
    }
    
    const feeRecords = feeData.feeRecords;
    let filteredRecords = feeRecords;
    
    // Apply date filters
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filteredRecords = filteredRecords.filter(record => 
        new Date(record.PaymentDate) >= startDate
      );
    }
    
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      filteredRecords = filteredRecords.filter(record => 
        new Date(record.PaymentDate) <= endDate
      );
    }
    
    // Apply other filters
    if (filters.course) {
      filteredRecords = filteredRecords.filter(record => record.Course === filters.course);
    }
    
    if (filters.paymentMethod) {
      filteredRecords = filteredRecords.filter(record => record.PaymentMethod === filters.paymentMethod);
    }
    
    // Calculate statistics
    let totalCollection = 0;
    const monthlyCollection = {};
    const courseWiseCollection = {};
    const paymentMethodWise = {};
    
    filteredRecords.forEach(record => {
      const amount = parseFloat(record.TotalAmount) || 0;
      totalCollection += amount;
      
      // Monthly breakdown
      const month = new Date(record.PaymentDate).toISOString().slice(0, 7); // YYYY-MM
      monthlyCollection[month] = (monthlyCollection[month] || 0) + amount;
      
      // Course-wise breakdown
      courseWiseCollection[record.Course] = (courseWiseCollection[record.Course] || 0) + amount;
      
      // Payment method breakdown
      paymentMethodWise[record.PaymentMethod] = (paymentMethodWise[record.PaymentMethod] || 0) + amount;
    });
    
    return {
      success: true,
      reportType: 'Fee Collection Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalCollection: totalCollection,
        totalTransactions: filteredRecords.length,
        averageTransaction: filteredRecords.length > 0 ? (totalCollection / filteredRecords.length).toFixed(2) : 0,
        monthlyBreakdown: monthlyCollection,
        courseWiseBreakdown: courseWiseCollection,
        paymentMethodBreakdown: paymentMethodWise,
        transactions: filteredRecords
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
 * Generate hostel occupancy report
 */
function generateHostelOccupancyReport(filters) {
  try {
    const hostelData = getHostelData();
    if (!hostelData.success) {
      throw new Error('Failed to fetch hostel data');
    }
    
    const rooms = hostelData.rooms;
    const allocations = hostelData.allocations;
    
    // Calculate occupancy statistics
    let totalRooms = rooms.length;
    let totalCapacity = 0;
    let totalOccupied = 0;
    const blockWiseOccupancy = {};
    const roomTypeWiseOccupancy = {};
    
    rooms.forEach(room => {
      totalCapacity += room.Capacity;
      totalOccupied += room.Occupied;
      
      // Block-wise occupancy
      if (!blockWiseOccupancy[room.Block]) {
        blockWiseOccupancy[room.Block] = {
          totalRooms: 0,
          totalCapacity: 0,
          totalOccupied: 0
        };
      }
      blockWiseOccupancy[room.Block].totalRooms++;
      blockWiseOccupancy[room.Block].totalCapacity += room.Capacity;
      blockWiseOccupancy[room.Block].totalOccupied += room.Occupied;
      
      // Room type-wise occupancy
      if (!roomTypeWiseOccupancy[room.RoomType]) {
        roomTypeWiseOccupancy[room.RoomType] = {
          totalRooms: 0,
          totalCapacity: 0,
          totalOccupied: 0
        };
      }
      roomTypeWiseOccupancy[room.RoomType].totalRooms++;
      roomTypeWiseOccupancy[room.RoomType].totalCapacity += room.Capacity;
      roomTypeWiseOccupancy[room.RoomType].totalOccupied += room.Occupied;
    });
    
    // Calculate occupancy rates
    Object.keys(blockWiseOccupancy).forEach(block => {
      const data = blockWiseOccupancy[block];
      data.occupancyRate = data.totalCapacity > 0 ? 
        ((data.totalOccupied / data.totalCapacity) * 100).toFixed(2) : 0;
    });
    
    Object.keys(roomTypeWiseOccupancy).forEach(type => {
      const data = roomTypeWiseOccupancy[type];
      data.occupancyRate = data.totalCapacity > 0 ? 
        ((data.totalOccupied / data.totalCapacity) * 100).toFixed(2) : 0;
    });
    
    const overallOccupancyRate = totalCapacity > 0 ? 
      ((totalOccupied / totalCapacity) * 100).toFixed(2) : 0;
    
    return {
      success: true,
      reportType: 'Hostel Occupancy Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalRooms: totalRooms,
        totalCapacity: totalCapacity,
        totalOccupied: totalOccupied,
        availableCapacity: totalCapacity - totalOccupied,
        overallOccupancyRate: parseFloat(overallOccupancyRate),
        blockWiseOccupancy: blockWiseOccupancy,
        roomTypeWiseOccupancy: roomTypeWiseOccupancy,
        activeAllocations: allocations.filter(a => a.Status === 'Active').length,
        rooms: rooms,
        allocations: allocations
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
 * Generate exam results report
 */
function generateExamResultsReport(filters) {
  try {
    const examData = getExamsData();
    if (!examData.success) {
      throw new Error('Failed to fetch exam data');
    }
    
    let results = examData.results || [];
    
    // Apply filters
    if (filters.course) {
      results = results.filter(r => r.Course === filters.course);
    }
    if (filters.year) {
      results = results.filter(r => r.Year === filters.year);
    }
    if (filters.semester) {
      results = results.filter(r => r.Semester === filters.semester);
    }
    
    // Calculate statistics
    const gradeDistribution = {};
    const subjectWisePerformance = {};
    let totalMarks = 0;
    let totalObtained = 0;
    let passCount = 0;
    
    results.forEach(result => {
      // Grade distribution
      gradeDistribution[result.Grade] = (gradeDistribution[result.Grade] || 0) + 1;
      
      // Subject-wise performance
      if (!subjectWisePerformance[result.SubjectCode]) {
        subjectWisePerformance[result.SubjectCode] = {
          totalStudents: 0,
          totalMarks: 0,
          totalObtained: 0,
          passCount: 0
        };
      }
      
      const subjectData = subjectWisePerformance[result.SubjectCode];
      subjectData.totalStudents++;
      subjectData.totalMarks += parseFloat(result.MaxMarks) || 0;
      subjectData.totalObtained += parseFloat(result.MarksObtained) || 0;
      
      if (parseFloat(result.Percentage) >= 40) {
        subjectData.passCount++;
        passCount++;
      }
      
      totalMarks += parseFloat(result.MaxMarks) || 0;
      totalObtained += parseFloat(result.MarksObtained) || 0;
    });
    
    // Calculate averages and pass rates
    Object.keys(subjectWisePerformance).forEach(subject => {
      const data = subjectWisePerformance[subject];
      data.averagePercentage = data.totalMarks > 0 ? 
        ((data.totalObtained / data.totalMarks) * 100).toFixed(2) : 0;
      data.passRate = data.totalStudents > 0 ? 
        ((data.passCount / data.totalStudents) * 100).toFixed(2) : 0;
    });
    
    const overallAverage = totalMarks > 0 ? 
      ((totalObtained / totalMarks) * 100).toFixed(2) : 0;
    const overallPassRate = results.length > 0 ? 
      ((passCount / results.length) * 100).toFixed(2) : 0;
    
    return {
      success: true,
      reportType: 'Exam Results Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalResults: results.length,
        overallAverage: parseFloat(overallAverage),
        overallPassRate: parseFloat(overallPassRate),
        passCount: passCount,
        failCount: results.length - passCount,
        gradeDistribution: gradeDistribution,
        subjectWisePerformance: subjectWisePerformance,
        results: results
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
 * Generate admission analysis report
 */
function generateAdmissionAnalysisReport(filters) {
  try {
    const studentData = getStudentsList();
    if (!studentData.success) {
      throw new Error('Failed to fetch student data');
    }
    
    const students = studentData.students;
    let filteredStudents = students;
    
    // Apply date filters for admission analysis
    if (filters.admissionYear) {
      filteredStudents = filteredStudents.filter(student => {
        const admissionDate = new Date(student.AdmissionDate);
        return admissionDate.getFullYear() === parseInt(filters.admissionYear);
      });
    }
    
    // Analyze admission trends
    const monthlyAdmissions = {};
    const courseWiseAdmissions = {};
    const genderWiseAdmissions = {};
    const categoryWiseAdmissions = {};
    
    filteredStudents.forEach(student => {
      const admissionDate = new Date(student.AdmissionDate);
      const month = admissionDate.toISOString().slice(0, 7); // YYYY-MM
      
      // Monthly admissions
      monthlyAdmissions[month] = (monthlyAdmissions[month] || 0) + 1;
      
      // Course-wise admissions
      courseWiseAdmissions[student.Course] = (courseWiseAdmissions[student.Course] || 0) + 1;
      
      // Gender-wise admissions
      genderWiseAdmissions[student.Gender] = (genderWiseAdmissions[student.Gender] || 0) + 1;
      
      // Category-wise admissions
      categoryWiseAdmissions[student.Category] = (categoryWiseAdmissions[student.Category] || 0) + 1;
    });
    
    return {
      success: true,
      reportType: 'Admission Analysis Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalAdmissions: filteredStudents.length,
        monthlyTrend: monthlyAdmissions,
        courseWiseBreakdown: courseWiseAdmissions,
        genderWiseBreakdown: genderWiseAdmissions,
        categoryWiseBreakdown: categoryWiseAdmissions,
        admissions: filteredStudents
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
 * Generate financial summary report
 */
function generateFinancialSummaryReport(filters) {
  try {
    const feeData = getFeesData();
    const outstandingData = getOutstandingFeesReport();
    
    if (!feeData.success || !outstandingData.success) {
      throw new Error('Failed to fetch financial data');
    }
    
    const feeRecords = feeData.feeRecords;
    const outstandingRecords = outstandingData.outstandingRecords;
    
    // Calculate financial metrics
    let totalCollected = 0;
    let totalOutstanding = 0;
    const monthlyRevenue = {};
    const courseWiseRevenue = {};
    
    feeRecords.forEach(record => {
      const amount = parseFloat(record.TotalAmount) || 0;
      totalCollected += amount;
      
      const month = new Date(record.PaymentDate).toISOString().slice(0, 7);
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + amount;
      
      courseWiseRevenue[record.Course] = (courseWiseRevenue[record.Course] || 0) + amount;
    });
    
    outstandingRecords.forEach(record => {
      totalOutstanding += parseFloat(record.dueAmount) || 0;
    });
    
    const totalExpected = totalCollected + totalOutstanding;
    const collectionRate = totalExpected > 0 ? 
      ((totalCollected / totalExpected) * 100).toFixed(2) : 0;
    
    return {
      success: true,
      reportType: 'Financial Summary Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalCollected: totalCollected,
        totalOutstanding: totalOutstanding,
        totalExpected: totalExpected,
        collectionRate: parseFloat(collectionRate),
        monthlyRevenue: monthlyRevenue,
        courseWiseRevenue: courseWiseRevenue,
        outstandingCount: outstandingRecords.length,
        collectionTransactions: feeRecords.length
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
 * Generate academic performance report
 */
function generateAcademicPerformanceReport(filters) {
  try {
    const examData = getExamsData();
    const studentData = getStudentsList();
    
    if (!examData.success || !studentData.success) {
      throw new Error('Failed to fetch academic data');
    }
    
    const results = examData.results || [];
    const students = studentData.students;
    
    // Calculate performance metrics
    const courseWisePerformance = {};
    const yearWisePerformance = {};
    const topPerformers = [];
    
    results.forEach(result => {
      const percentage = parseFloat(result.Percentage) || 0;
      
      // Course-wise performance
      if (!courseWisePerformance[result.Course]) {
        courseWisePerformance[result.Course] = {
          totalStudents: 0,
          totalPercentage: 0,
          passCount: 0
        };
      }
      
      const courseData = courseWisePerformance[result.Course];
      courseData.totalStudents++;
      courseData.totalPercentage += percentage;
      if (percentage >= 40) courseData.passCount++;
      
      // Year-wise performance
      if (!yearWisePerformance[result.Year]) {
        yearWisePerformance[result.Year] = {
          totalStudents: 0,
          totalPercentage: 0,
          passCount: 0
        };
      }
      
      const yearData = yearWisePerformance[result.Year];
      yearData.totalStudents++;
      yearData.totalPercentage += percentage;
      if (percentage >= 40) yearData.passCount++;
      
      // Top performers (above 80%)
      if (percentage >= 80) {
        topPerformers.push({
          studentId: result.StudentID,
          studentName: result.StudentName,
          course: result.Course,
          percentage: percentage,
          grade: result.Grade
        });
      }
    });
    
    // Calculate averages
    Object.keys(courseWisePerformance).forEach(course => {
      const data = courseWisePerformance[course];
      data.averagePercentage = data.totalStudents > 0 ? 
        (data.totalPercentage / data.totalStudents).toFixed(2) : 0;
      data.passRate = data.totalStudents > 0 ? 
        ((data.passCount / data.totalStudents) * 100).toFixed(2) : 0;
    });
    
    Object.keys(yearWisePerformance).forEach(year => {
      const data = yearWisePerformance[year];
      data.averagePercentage = data.totalStudents > 0 ? 
        (data.totalPercentage / data.totalStudents).toFixed(2) : 0;
      data.passRate = data.totalStudents > 0 ? 
        ((data.passCount / data.totalStudents) * 100).toFixed(2) : 0;
    });
    
    // Sort top performers
    topPerformers.sort((a, b) => b.percentage - a.percentage);
    
    return {
      success: true,
      reportType: 'Academic Performance Report',
      generatedDate: new Date().toISOString(),
      filters: filters,
      data: {
        totalStudentsEvaluated: results.length,
        courseWisePerformance: courseWisePerformance,
        yearWisePerformance: yearWisePerformance,
        topPerformers: topPerformers.slice(0, 10), // Top 10
        totalTopPerformers: topPerformers.length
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
 * Export report to Google Sheets
 */
function exportReportToSheets(reportData) {
  try {
    const reportName = `${reportData.reportType} - ${new Date().toISOString().slice(0, 10)}`;
    const sheet = SpreadsheetApp.create(reportName);
    const worksheet = sheet.getActiveSheet();
    
    // Add report header
    worksheet.getRange('A1').setValue(reportData.reportType);
    worksheet.getRange('A1').setFontWeight('bold').setFontSize(16);
    
    worksheet.getRange('A2').setValue(`Generated on: ${reportData.generatedDate}`);
    worksheet.getRange('A3').setValue(`Filters: ${JSON.stringify(reportData.filters)}`);
    
    // Add data based on report type
    let currentRow = 5;
    
    if (reportData.data.students) {
      // Student data
      const headers = Object.keys(reportData.data.students[0] || {});
      worksheet.getRange(currentRow, 1, 1, headers.length).setValues([headers]);
      worksheet.getRange(currentRow, 1, 1, headers.length).setFontWeight('bold');
      
      const studentRows = reportData.data.students.map(student => 
        headers.map(header => student[header])
      );
      
      if (studentRows.length > 0) {
        worksheet.getRange(currentRow + 1, 1, studentRows.length, headers.length)
                 .setValues(studentRows);
      }
    }
    
    // Auto-resize columns
    worksheet.autoResizeColumns(1, worksheet.getLastColumn());
    
    return {
      success: true,
      sheetUrl: sheet.getUrl(),
      sheetId: sheet.getId(),
      message: 'Report exported successfully'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get dashboard analytics data
 */
function getDashboardAnalytics() {
  try {
    const studentStats = getStudentStatistics();
    const feeStats = getFeeStatistics();
    const hostelStats = getHostelStatistics();
    const examStats = getExamStatistics();
    const userStats = getUserStatistics();
    
    return {
      success: true,
      data: {
        students: studentStats,
        fees: feeStats,
        hostel: hostelStats,
        exams: examStats,
        users: userStats,
        lastUpdated: new Date().toISOString()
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
 * Perform daily backup of all data
 */
function performDailyBackup() {
  try {
    const backupFolder = DriveApp.getFolderById(CONFIG.BACKUP_FOLDER_ID);
    const timestamp = new Date().toISOString().slice(0, 10);
    
    // Backup each sheet
    const sheetsToBackup = [
      { id: CONFIG.STUDENT_SHEET_ID, name: 'Students' },
      { id: CONFIG.FEES_SHEET_ID, name: 'Fees' },
      { id: CONFIG.HOSTEL_SHEET_ID, name: 'Hostel' },
      { id: CONFIG.EXAMS_SHEET_ID, name: 'Exams' },
      { id: CONFIG.USERS_SHEET_ID, name: 'Users' }
    ];
    
    const backupResults = [];
    
    sheetsToBackup.forEach(sheetInfo => {
      try {
        const originalFile = DriveApp.getFileById(sheetInfo.id);
        const backupName = `${sheetInfo.name}_Backup_${timestamp}`;
        const backupFile = originalFile.makeCopy(backupName, backupFolder);
        
        backupResults.push({
          name: sheetInfo.name,
          success: true,
          backupId: backupFile.getId()
        });
      } catch (error) {
        backupResults.push({
          name: sheetInfo.name,
          success: false,
          error: error.toString()
        });
      }
    });
    
    Logger.log('Daily backup completed: ' + JSON.stringify(backupResults));
    
    return {
      success: true,
      backupResults: backupResults,
      message: 'Daily backup completed'
    };
  } catch (error) {
    Logger.log('Error in daily backup: ' + error.toString());
    return {
      success: false,
      message: error.toString()
    };
  }
}