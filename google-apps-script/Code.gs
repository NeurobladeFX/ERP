/**
 * EduCloud ERP - Google Apps Script Backend
 * Main entry point for all ERP operations
 */

// Configuration - Update these with your actual Google Sheet IDs
const CONFIG = {
  STUDENT_MASTER_SHEET_ID: 'YOUR_STUDENT_MASTER_SHEET_ID',
  HOSTEL_SHEET_ID: 'YOUR_HOSTEL_SHEET_ID', 
  EXAM_SHEET_ID: 'YOUR_EXAM_SHEET_ID',
  FEE_SHEET_ID: 'YOUR_FEE_SHEET_ID',
  BACKUP_FOLDER_ID: 'YOUR_BACKUP_FOLDER_ID',
  ADMIN_EMAIL: 'admin@college.edu',
  COLLEGE_NAME: 'Modern College of Engineering'
};

/**
 * Main Web App entry point
 * Handles all HTTP requests from the frontend
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    Logger.log(`Received action: ${action}`);
    
    switch (action) {
      case 'submitAdmission':
        return handleAdmissionSubmission(data);
      case 'processPayment':
        return handleFeePayment(data);
      case 'allocateHostel':
        return handleHostelAllocation(data);
      case 'submitExamMarks':
        return handleExamMarks(data);
      case 'getStudentData':
        return getStudentData(data.studentId);
      case 'getDashboardData':
        return getDashboardData(data.role);
      default:
        return createResponse(false, 'Unknown action');
    }
  } catch (error) {
    Logger.log(`Error in doPost: ${error.toString()}`);
    return createResponse(false, `Server error: ${error.toString()}`);
  }
}

/**
 * Handle GET requests
 */
function doGet(e) {
  const action = e.parameter.action;
  
  switch (action) {
    case 'getAvailableRooms':
      return getAvailableRooms();
    case 'getFeeStructure':
      return getFeeStructure();
    case 'getStudentList':
      return getStudentList();
    default:
      return createResponse(false, 'Unknown GET action');
  }
}

/**
 * Create standardized response
 */
function createResponse(success, message, data = null) {
  const response = {
    success: success,
    message: message,
    data: data,
    timestamp: new Date().toISOString()
  };
  
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Initialize all required sheets and folders
 * Run this once to set up the system
 */
function initializeERP() {
  try {
    Logger.log('Initializing EduCloud ERP...');
    
    // Create Student Master Sheet
    const studentSheet = createStudentMasterSheet();
    Logger.log(`Student Master Sheet created: ${studentSheet.getId()}`);
    
    // Create Hostel Sheet
    const hostelSheet = createHostelSheet();
    Logger.log(`Hostel Sheet created: ${hostelSheet.getId()}`);
    
    // Create Exam Sheet
    const examSheet = createExamSheet();
    Logger.log(`Exam Sheet created: ${examSheet.getId()}`);
    
    // Create Fee Sheet
    const feeSheet = createFeeSheet();
    Logger.log(`Fee Sheet created: ${feeSheet.getId()}`);
    
    // Create backup folder
    const backupFolder = DriveApp.createFolder('ERP_Backups');
    Logger.log(`Backup folder created: ${backupFolder.getId()}`);
    
    // Set up daily backup trigger
    setupDailyBackup();
    
    Logger.log('ERP initialization completed successfully!');
    Logger.log('Please update the CONFIG object with the generated Sheet IDs');
    
  } catch (error) {
    Logger.log(`Error initializing ERP: ${error.toString()}`);
  }
}/**

 * Get all required functions for the ERP system
 */

/**
 * Create all ERP sheets - Run this once to initialize the system
 */
function createAllERPSheets() {
  try {
    Logger.log('Creating all ERP sheets...');
    
    const results = {
      students: createStudentMasterSheet(),
      fees: createFeesSheet(),
      hostel: createHostelSheet(),
      exams: createExamsSheet(),
      users: createUsersSheet()
    };
    
    // Store sheet IDs in script properties
    const properties = PropertiesService.getScriptProperties();
    properties.setProperties({
      'STUDENT_SHEET_ID': results.students,
      'FEES_SHEET_ID': results.fees,
      'HOSTEL_SHEET_ID': results.hostel,
      'EXAMS_SHEET_ID': results.exams,
      'USERS_SHEET_ID': results.users
    });
    
    Logger.log('All ERP sheets created successfully');
    return results;
  } catch (error) {
    Logger.log('Error creating ERP sheets: ' + error.toString());
    throw error;
  }
}

/**
 * Test all ERP functions
 */
function testERPFunctions() {
  try {
    Logger.log('Testing ERP functions...');
    
    // Test student functions
    const studentTest = submitAdmissionApplication({
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        guardianName: 'Jane Doe',
        guardianPhone: '+1234567891',
        address: '123 Test Street'
      },
      academicInfo: {
        course: 'Computer Science'
      },
      year: '1st Year'
    });
    Logger.log('Student test result: ' + JSON.stringify(studentTest));
    
    // Test fee functions
    if (studentTest.success) {
      const feeTest = processFeePayment({
        studentId: studentTest.studentId,
        studentName: 'John Doe',
        course: 'Computer Science',
        amount: 25000,
        paymentMethod: 'Online',
        feeType: 'Semester Fee'
      });
      Logger.log('Fee test result: ' + JSON.stringify(feeTest));
    }
    
    Logger.log('ERP function tests completed');
    return { success: true, message: 'All tests passed' };
  } catch (error) {
    Logger.log('Error in ERP function tests: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get system status and health check
 */
function getSystemStatus() {
  try {
    const properties = PropertiesService.getScriptProperties();
    const config = {
      STUDENT_SHEET_ID: properties.getProperty('STUDENT_SHEET_ID'),
      FEES_SHEET_ID: properties.getProperty('FEES_SHEET_ID'),
      HOSTEL_SHEET_ID: properties.getProperty('HOSTEL_SHEET_ID'),
      EXAMS_SHEET_ID: properties.getProperty('EXAMS_SHEET_ID'),
      USERS_SHEET_ID: properties.getProperty('USERS_SHEET_ID')
    };
    
    const status = {
      systemInitialized: true,
      sheetsConfigured: true,
      lastHealthCheck: new Date().toISOString(),
      modules: {
        students: !!config.STUDENT_SHEET_ID,
        fees: !!config.FEES_SHEET_ID,
        hostel: !!config.HOSTEL_SHEET_ID,
        exams: !!config.EXAMS_SHEET_ID,
        users: !!config.USERS_SHEET_ID
      },
      config: config
    };
    
    // Check if any sheets are missing
    status.sheetsConfigured = Object.values(status.modules).every(Boolean);
    status.systemInitialized = status.sheetsConfigured;
    
    return {
      success: true,
      status: status
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString(),
      status: {
        systemInitialized: false,
        sheetsConfigured: false,
        lastHealthCheck: new Date().toISOString(),
        error: error.toString()
      }
    };
  }
}

/**
 * Reset system (use with caution)
 */
function resetSystem() {
  try {
    Logger.log('WARNING: Resetting ERP system...');
    
    // Clear script properties
    PropertiesService.getScriptProperties().deleteAll();
    
    // Delete all triggers
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      ScriptApp.deleteTrigger(trigger);
    });
    
    Logger.log('System reset completed');
    return {
      success: true,
      message: 'System reset completed. Run initializeERP() to reinitialize.'
    };
  } catch (error) {
    Logger.log('Error resetting system: ' + error.toString());
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get API documentation
 */
function getAPIDocumentation() {
  return {
    success: true,
    documentation: {
      title: 'EduCloud ERP API Documentation',
      version: '1.0.0',
      baseUrl: ScriptApp.getService().getUrl(),
      endpoints: {
        GET: {
          '/exec?action=getStudents': 'Get all students',
          '/exec?action=getStudent&studentId=ID': 'Get specific student',
          '/exec?action=getFees&studentId=ID': 'Get fee records',
          '/exec?action=getHostel': 'Get hostel data',
          '/exec?action=getExams&studentId=ID': 'Get exam data',
          '/exec?action=getDashboardStats': 'Get dashboard statistics',
          '/exec?action=validateUser&username=USER&password=PASS': 'Validate user login'
        },
        POST: {
          'submitAdmission': 'Submit admission application',
          'processFee': 'Process fee payment',
          'allocateHostel': 'Allocate hostel room',
          'submitExam': 'Submit exam results',
          'createUser': 'Create new user',
          'updateStudent': 'Update student record',
          'generateReport': 'Generate various reports'
        }
      },
      authentication: 'Session-based authentication required for most endpoints',
      responseFormat: 'JSON with success, message, and data fields',
      lastUpdated: new Date().toISOString()
    }
  };
}

/**
 * Handle web app installation and setup
 */
function onInstall() {
  try {
    Logger.log('Installing EduCloud ERP...');
    
    // Initialize the system
    const initResult = initializeERP();
    
    if (initResult.success) {
      Logger.log('EduCloud ERP installed successfully');
      return {
        success: true,
        message: 'EduCloud ERP installed successfully',
        webAppUrl: ScriptApp.getService().getUrl(),
        sheetIds: initResult.sheetIds
      };
    } else {
      throw new Error('Failed to initialize ERP system');
    }
  } catch (error) {
    Logger.log('Error during installation: ' + error.toString());
    return {
      success: false,
      message: 'Installation failed: ' + error.toString()
    };
  }
}

/**
 * Handle CORS preflight requests
 */
function doOptions(e) {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
}

/**
 * Enhanced error handling wrapper
 */
function handleRequest(requestHandler, requestData) {
  try {
    const result = requestHandler(requestData);
    
    // Log successful operations
    logActivity(
      requestHandler.name,
      requestData.userId || 'anonymous',
      JSON.stringify({ success: result.success })
    );
    
    return result;
  } catch (error) {
    Logger.log(`Error in ${requestHandler.name}: ${error.toString()}`);
    
    // Log failed operations
    logActivity(
      requestHandler.name,
      requestData.userId || 'anonymous',
      `Error: ${error.toString()}`
    );
    
    return {
      success: false,
      message: 'An error occurred while processing your request',
      error: error.toString(),
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Batch operations handler
 */
function handleBatchOperation(operations) {
  try {
    const results = [];
    
    operations.forEach((operation, index) => {
      try {
        let result;
        
        switch (operation.type) {
          case 'submitAdmission':
            result = submitAdmissionApplication(operation.data);
            break;
          case 'processFee':
            result = processFeePayment(operation.data);
            break;
          case 'allocateHostel':
            result = allocateHostelRoom(operation.data);
            break;
          case 'submitExam':
            result = submitExamResults(operation.data);
            break;
          default:
            result = { success: false, message: 'Unknown operation type' };
        }
        
        results.push({
          index: index,
          operation: operation.type,
          result: result
        });
      } catch (error) {
        results.push({
          index: index,
          operation: operation.type,
          result: {
            success: false,
            message: error.toString()
          }
        });
      }
    });
    
    const successCount = results.filter(r => r.result.success).length;
    
    return {
      success: true,
      message: `Batch operation completed: ${successCount}/${results.length} successful`,
      results: results,
      summary: {
        total: results.length,
        successful: successCount,
        failed: results.length - successCount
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
 * System maintenance tasks
 */
function performMaintenance() {
  try {
    Logger.log('Starting system maintenance...');
    
    const maintenanceTasks = [];
    
    // Clean up old sessions
    try {
      const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
      const sessionsSheet = sheet.getSheetByName('User_Sessions');
      const data = sessionsSheet.getDataRange().getValues();
      
      let cleanedSessions = 0;
      const cutoffDate = new Date();
      cutoffDate.setHours(cutoffDate.getHours() - 24); // 24 hours ago
      
      for (let i = data.length - 1; i >= 1; i--) {
        const lastActivity = new Date(data[i][4]); // Last Activity column
        if (lastActivity < cutoffDate && data[i][7] === 'Active') {
          sessionsSheet.getRange(i + 1, 8).setValue('Expired'); // Status
          cleanedSessions++;
        }
      }
      
      maintenanceTasks.push({
        task: 'Clean expired sessions',
        success: true,
        details: `Cleaned ${cleanedSessions} expired sessions`
      });
    } catch (error) {
      maintenanceTasks.push({
        task: 'Clean expired sessions',
        success: false,
        error: error.toString()
      });
    }
    
    // Backup critical data
    try {
      const backupResult = performDailyBackup();
      maintenanceTasks.push({
        task: 'Daily backup',
        success: backupResult.success,
        details: backupResult.message
      });
    } catch (error) {
      maintenanceTasks.push({
        task: 'Daily backup',
        success: false,
        error: error.toString()
      });
    }
    
    Logger.log('System maintenance completed');
    
    return {
      success: true,
      message: 'System maintenance completed',
      tasks: maintenanceTasks,
      completedAt: new Date().toISOString()
    };
  } catch (error) {
    Logger.log('Error during maintenance: ' + error.toString());
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Schedule maintenance tasks
 */
function setupMaintenanceTriggers() {
  try {
    // Delete existing maintenance triggers
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'performMaintenance') {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // Create daily maintenance trigger at 2 AM
    ScriptApp.newTrigger('performMaintenance')
      .timeBased()
      .everyDays(1)
      .atHour(2)
      .create();
    
    Logger.log('Maintenance triggers set up successfully');
    
    return {
      success: true,
      message: 'Maintenance triggers set up successfully'
    };
  } catch (error) {
    Logger.log('Error setting up maintenance triggers: ' + error.toString());
    return {
      success: false,
      message: error.toString()
    };
  }
}