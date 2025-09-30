/**
 * Hostel Management Module
 * Handles room allocation, availability, and hostel operations
 */

/**
 * Create Hostel Management Sheet
 */
function createHostelSheet() {
  const sheet = SpreadsheetApp.create('Hostel Management Database');
  
  // Rooms sheet
  const roomsSheet = sheet.getActiveSheet();
  roomsSheet.setName('Rooms');
  
  const roomHeaders = [
    'Room ID', 'Room Number', 'Block', 'Floor', 'Type', 'Capacity', 
    'Occupied', 'Available', 'Rent', 'Facilities', 'Status', 'Created Date'
  ];
  
  roomsSheet.getRange(1, 1, 1, roomHeaders.length).setValues([roomHeaders]);
  roomsSheet.getRange(1, 1, 1, roomHeaders.length).setFontWeight('bold');
  roomsSheet.setFrozenRows(1);
  
  // Add sample room data
  const roomData = [
    ['R001', 'A-101', 'A', 1, 'Shared', 2, 1, 1, 15000, 'WiFi,AC,Study Table,Wardrobe', 'Available', new Date()],
    ['R002', 'A-102', 'A', 1, 'Single', 1, 0, 1, 25000, 'WiFi,AC,Study Table,Wardrobe,Attached Bathroom', 'Available', new Date()],
    ['R003', 'A-103', 'A', 1, 'Shared', 2, 2, 0, 15000, 'WiFi,AC,Study Table,Wardrobe', 'Occupied', new Date()],
    ['R004', 'B-201', 'B', 2, 'Single', 1, 1, 0, 25000, 'WiFi,AC,Study Table,Wardrobe,Attached Bathroom', 'Occupied', new Date()],
    ['R005', 'B-202', 'B', 2, 'Shared', 2, 0, 2, 15000, 'WiFi,AC,Study Table,Wardrobe', 'Available', new Date()]
  ];
  
  roomsSheet.getRange(2, 1, roomData.length, roomData[0].length).setValues(roomData);
  roomsSheet.autoResizeColumns(1, roomHeaders.length);
  
  // Allocations sheet
  const allocationsSheet = sheet.insertSheet('Allocations');
  const allocationHeaders = [
    'Allocation ID', 'Student ID', 'Student Name', 'Room ID', 'Room Number',
    'Allocation Date', 'Check-in Date', 'Check-out Date', 'Status', 
    'Monthly Rent', 'Security Deposit', 'Created Date', 'Updated Date'
  ];
  
  allocationsSheet.getRange(1, 1, 1, allocationHeaders.length).setValues([allocationHeaders]);
  allocationsSheet.getRange(1, 1, 1, allocationHeaders.length).setFontWeight('bold');
  allocationsSheet.setFrozenRows(1);
  allocationsSheet.autoResizeColumns(1, allocationHeaders.length);
  
  // Applications sheet
  const applicationsSheet = sheet.insertSheet('Applications');
  const applicationHeaders = [
    'Application ID', 'Student ID', 'Student Name', 'Course', 'Year',
    'Room Preference', 'Floor Preference', 'Special Requests', 
    'Application Date', 'Status', 'Assigned Room', 'Processed Date', 'Processed By'
  ];
  
  applicationsSheet.getRange(1, 1, 1, applicationHeaders.length).setValues([applicationHeaders]);
  applicationsSheet.getRange(1, 1, 1, applicationHeaders.length).setFontWeight('bold');
  applicationsSheet.setFrozenRows(1);
  applicationsSheet.autoResizeColumns(1, applicationHeaders.length);
  
  return sheet;
}

/**
 * Get available rooms
 */
function getAvailableRooms() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const roomsSheet = sheet.getSheetByName('Rooms');
    
    const data = roomsSheet.getDataRange().getValues();
    const headers = data[0];
    const availableRooms = [];
    
    // Find available rooms (skip header row)
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const available = row[7]; // Available column
      
      if (available > 0) {
        const room = {};
        headers.forEach((header, index) => {
          room[header] = row[index];
        });
        
        // Convert facilities string to array
        room['Facilities'] = room['Facilities'].split(',');
        availableRooms.push(room);
      }
    }
    
    return createResponse(true, 'Available rooms retrieved', availableRooms);
    
  } catch (error) {
    Logger.log(`Error getting available rooms: ${error.toString()}`);
    return createResponse(false, `Failed to get available rooms: ${error.toString()}`);
  }
}

/**
 * Handle hostel allocation
 */
function handleHostelAllocation(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    
    // Check if it's an application or direct allocation
    if (data.type === 'application') {
      return handleHostelApplication(data);
    } else {
      return processHostelAllocation(data);
    }
    
  } catch (error) {
    Logger.log(`Error in handleHostelAllocation: ${error.toString()}`);
    return createResponse(false, `Hostel allocation failed: ${error.toString()}`);
  }
}

/**
 * Handle hostel application submission
 */
function handleHostelApplication(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const applicationsSheet = sheet.getSheetByName('Applications');
    
    // Generate application ID
    const applicationId = `HST${new Date().getFullYear()}${String(applicationsSheet.getLastRow()).padStart(3, '0')}`;
    
    // Prepare application data
    const applicationData = [
      applicationId,
      data.studentId,
      data.studentName,
      data.course,
      data.year,
      data.roomPreference,
      data.floorPreference,
      data.specialRequests,
      new Date(),
      'Pending',
      '', // Assigned room (empty initially)
      '', // Processed date
      '' // Processed by
    ];
    
    // Add application to sheet
    applicationsSheet.appendRow(applicationData);
    
    // Send confirmation email
    sendHostelApplicationConfirmation(data.studentEmail, {
      applicationId: applicationId,
      studentName: data.studentName,
      roomPreference: data.roomPreference
    });
    
    return createResponse(true, 'Hostel application submitted successfully', {
      applicationId: applicationId
    });
    
  } catch (error) {
    Logger.log(`Error in handleHostelApplication: ${error.toString()}`);
    return createResponse(false, `Application submission failed: ${error.toString()}`);
  }
}

/**
 * Process hostel room allocation
 */
function processHostelAllocation(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const roomsSheet = sheet.getSheetByName('Rooms');
    const allocationsSheet = sheet.getSheetByName('Allocations');
    
    // Find available room based on preference
    const availableRoom = findBestAvailableRoom(data.roomPreference, data.floorPreference);
    
    if (!availableRoom) {
      return createResponse(false, 'No suitable rooms available');
    }
    
    // Generate allocation ID
    const allocationId = `ALLOC${Date.now()}`;
    
    // Create allocation record
    const allocationData = [
      allocationId,
      data.studentId,
      data.studentName,
      availableRoom.roomId,
      availableRoom.roomNumber,
      new Date(),
      data.checkinDate || new Date(),
      '', // Check-out date (empty initially)
      'Active',
      availableRoom.rent,
      availableRoom.rent, // Security deposit = 1 month rent
      new Date(),
      new Date()
    ];
    
    // Add allocation to sheet
    allocationsSheet.appendRow(allocationData);
    
    // Update room occupancy
    updateRoomOccupancy(availableRoom.roomId, 1);
    
    // Update student master sheet
    updateStudentHostelStatus(data.studentId, availableRoom.roomNumber, 'Allocated');
    
    // Send allocation confirmation email
    sendHostelAllocationConfirmation(data.studentEmail, {
      studentName: data.studentName,
      roomNumber: availableRoom.roomNumber,
      rent: availableRoom.rent,
      checkinDate: data.checkinDate || new Date()
    });
    
    return createResponse(true, 'Room allocated successfully', {
      allocationId: allocationId,
      roomNumber: availableRoom.roomNumber,
      rent: availableRoom.rent
    });
    
  } catch (error) {
    Logger.log(`Error in processHostelAllocation: ${error.toString()}`);
    return createResponse(false, `Room allocation failed: ${error.toString()}`);
  }
}

/**
 * Find best available room based on preferences
 */
function findBestAvailableRoom(roomPreference, floorPreference) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const roomsSheet = sheet.getSheetByName('Rooms');
    
    const data = roomsSheet.getDataRange().getValues();
    const headers = data[0];
    
    // Find matching rooms
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const available = row[7]; // Available column
      const roomType = row[4]; // Type column
      const floor = row[3]; // Floor column
      
      if (available > 0) {
        // Check room type preference
        if (roomPreference && roomPreference !== 'any' && 
            roomType.toLowerCase() !== roomPreference.toLowerCase()) {
          continue;
        }
        
        // Check floor preference
        if (floorPreference && floorPreference !== '' && 
            floor.toString() !== floorPreference.replace('floor', '').trim()) {
          continue;
        }
        
        // Found a matching room
        const room = {};
        headers.forEach((header, index) => {
          room[header.toLowerCase().replace(' ', '')] = row[index];
        });
        
        return {
          roomId: room.roomid,
          roomNumber: room.roomnumber,
          rent: room.rent,
          type: room.type,
          floor: room.floor
        };
      }
    }
    
    return null;
    
  } catch (error) {
    Logger.log(`Error finding available room: ${error.toString()}`);
    return null;
  }
}

/**
 * Update room occupancy
 */
function updateRoomOccupancy(roomId, change) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const roomsSheet = sheet.getSheetByName('Rooms');
    
    const data = roomsSheet.getDataRange().getValues();
    
    // Find room and update occupancy
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === roomId) {
        const currentOccupied = data[i][6]; // Occupied column
        const capacity = data[i][5]; // Capacity column
        const newOccupied = currentOccupied + change;
        const newAvailable = capacity - newOccupied;
        
        // Update occupied and available counts
        roomsSheet.getRange(i + 1, 7).setValue(newOccupied); // Occupied
        roomsSheet.getRange(i + 1, 8).setValue(newAvailable); // Available
        
        // Update status
        const newStatus = newAvailable > 0 ? 'Available' : 'Occupied';
        roomsSheet.getRange(i + 1, 11).setValue(newStatus); // Status
        
        break;
      }
    }
    
  } catch (error) {
    Logger.log(`Error updating room occupancy: ${error.toString()}`);
  }
}

/**
 * Update student hostel status in master sheet
 */
function updateStudentHostelStatus(studentId, roomNumber, status) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.STUDENT_MASTER_SHEET_ID);
    const worksheet = sheet.getSheetByName('Students');
    
    const data = worksheet.getDataRange().getValues();
    
    // Find student row and update hostel info
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === studentId) {
        worksheet.getRange(i + 1, 20).setValue(roomNumber); // Hostel Room column
        worksheet.getRange(i + 1, 21).setValue(status); // Hostel Status column
        worksheet.getRange(i + 1, 24).setValue(new Date()); // Updated Date
        break;
      }
    }
    
  } catch (error) {
    Logger.log(`Error updating student hostel status: ${error.toString()}`);
  }
}

/**
 * Send hostel application confirmation email
 */
function sendHostelApplicationConfirmation(email, details) {
  try {
    const subject = `Hostel Application Received - ${details.applicationId}`;
    const body = `
Dear ${details.studentName},

Your hostel accommodation application has been received successfully.

Application Details:
- Application ID: ${details.applicationId}
- Room Preference: ${details.roomPreference}
- Application Date: ${new Date().toLocaleDateString()}

Your application is under review and you will be notified once a room is allocated.

Best regards,
${CONFIG.COLLEGE_NAME}
Hostel Office
    `;
    
    MailApp.sendEmail(email, subject, body);
    Logger.log(`Hostel application confirmation sent to: ${email}`);
    
  } catch (error) {
    Logger.log(`Error sending hostel application email: ${error.toString()}`);
  }
}

/**
 * Send hostel allocation confirmation email
 */
function sendHostelAllocationConfirmation(email, details) {
  try {
    const subject = `Hostel Room Allocated - ${details.roomNumber}`;
    const body = `
Dear ${details.studentName},

Congratulations! A hostel room has been allocated to you.

Allocation Details:
- Room Number: ${details.roomNumber}
- Monthly Rent: ₹${details.rent.toLocaleString()}
- Check-in Date: ${details.checkinDate.toLocaleDateString()}

Please report to the hostel office with the following documents:
1. Student ID Card
2. Fee payment receipt
3. Medical certificate
4. Parent consent form

Security deposit of ₹${details.rent.toLocaleString()} is required at check-in.

Best regards,
${CONFIG.COLLEGE_NAME}
Hostel Office
    `;
    
    MailApp.sendEmail(email, subject, body);
    Logger.log(`Hostel allocation confirmation sent to: ${email}`);
    
  } catch (error) {
    Logger.log(`Error sending hostel allocation email: ${error.toString()}`);
  }
}/**

 * Get hostel data for API calls
 */
function getHostelData(studentId = null) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    
    if (studentId) {
      // Get specific student's hostel data
      return getStudentHostelData(studentId);
    } else {
      // Get all hostel data for admin
      return getAllHostelData();
    }
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get specific student's hostel data
 */
function getStudentHostelData(studentId) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const allocationsSheet = sheet.getSheetByName('Allocations');
    const data = allocationsSheet.getDataRange().getValues();
    const headers = data[0];
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === studentId && data[i][8] === 'Active') {
        const allocation = {};
        headers.forEach((header, index) => {
          allocation[header.replace(/\s+/g, '')] = data[i][index];
        });
        
        return {
          success: true,
          allocation: allocation
        };
      }
    }
    
    return {
      success: false,
      message: 'No active hostel allocation found for this student'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get all hostel data for admin dashboard
 */
function getAllHostelData() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    
    // Get rooms data
    const roomsSheet = sheet.getSheetByName('Rooms');
    const roomsData = roomsSheet.getDataRange().getValues();
    const roomHeaders = roomsData[0];
    
    const rooms = [];
    for (let i = 1; i < roomsData.length; i++) {
      const room = {};
      roomHeaders.forEach((header, index) => {
        room[header.replace(/\s+/g, '')] = roomsData[i][index];
      });
      rooms.push(room);
    }
    
    // Get allocations data
    const allocationsSheet = sheet.getSheetByName('Allocations');
    const allocationsData = allocationsSheet.getDataRange().getValues();
    const allocationHeaders = allocationsData[0];
    
    const allocations = [];
    for (let i = 1; i < allocationsData.length; i++) {
      const allocation = {};
      allocationHeaders.forEach((header, index) => {
        allocation[header.replace(/\s+/g, '')] = allocationsData[i][index];
      });
      allocations.push(allocation);
    }
    
    // Get applications data
    const applicationsSheet = sheet.getSheetByName('Applications');
    const applicationsData = applicationsSheet.getDataRange().getValues();
    const applicationHeaders = applicationsData[0];
    
    const applications = [];
    for (let i = 1; i < applicationsData.length; i++) {
      const application = {};
      applicationHeaders.forEach((header, index) => {
        application[header.replace(/\s+/g, '')] = applicationsData[i][index];
      });
      applications.push(application);
    }
    
    return {
      success: true,
      rooms: rooms,
      allocations: allocations,
      applications: applications,
      statistics: getHostelStatistics()
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get hostel statistics for dashboard
 */
function getHostelStatistics() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const roomsSheet = sheet.getSheetByName('Rooms');
    const allocationsSheet = sheet.getSheetByName('Allocations');
    const applicationsSheet = sheet.getSheetByName('Applications');
    
    const roomsData = roomsSheet.getDataRange().getValues();
    const allocationsData = allocationsSheet.getDataRange().getValues();
    const applicationsData = applicationsSheet.getDataRange().getValues();
    
    let totalRooms = roomsData.length - 1; // Exclude header
    let totalCapacity = 0;
    let totalOccupied = 0;
    let availableRooms = 0;
    
    // Calculate room statistics
    for (let i = 1; i < roomsData.length; i++) {
      totalCapacity += roomsData[i][5]; // Capacity
      totalOccupied += roomsData[i][6]; // Occupied
      if (roomsData[i][7] > 0) { // Available > 0
        availableRooms++;
      }
    }
    
    // Calculate allocation statistics
    let activeAllocations = 0;
    for (let i = 1; i < allocationsData.length; i++) {
      if (allocationsData[i][8] === 'Active') { // Status
        activeAllocations++;
      }
    }
    
    // Calculate application statistics
    let pendingApplications = 0;
    for (let i = 1; i < applicationsData.length; i++) {
      if (applicationsData[i][9] === 'Pending') { // Status
        pendingApplications++;
      }
    }
    
    const occupancyRate = totalCapacity > 0 ? ((totalOccupied / totalCapacity) * 100).toFixed(2) : 0;
    
    return {
      totalRooms: totalRooms,
      totalCapacity: totalCapacity,
      totalOccupied: totalOccupied,
      availableCapacity: totalCapacity - totalOccupied,
      availableRooms: availableRooms,
      occupancyRate: parseFloat(occupancyRate),
      activeAllocations: activeAllocations,
      pendingApplications: pendingApplications
    };
  } catch (error) {
    Logger.log('Error getting hostel statistics: ' + error.toString());
    return {
      totalRooms: 0,
      totalCapacity: 0,
      totalOccupied: 0,
      availableCapacity: 0,
      availableRooms: 0,
      occupancyRate: 0,
      activeAllocations: 0,
      pendingApplications: 0
    };
  }
}

/**
 * Process hostel checkout
 */
function processHostelCheckout(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    const allocationsSheet = sheet.getSheetByName('Allocations');
    const allocationsData = allocationsSheet.getDataRange().getValues();
    
    // Find active allocation for student
    for (let i = 1; i < allocationsData.length; i++) {
      if (allocationsData[i][1] === data.studentId && allocationsData[i][8] === 'Active') {
        const roomId = allocationsData[i][3];
        
        // Update allocation status and checkout date
        allocationsSheet.getRange(i + 1, 8).setValue(data.checkoutDate || new Date()); // Check-out Date
        allocationsSheet.getRange(i + 1, 9).setValue('Checked Out'); // Status
        allocationsSheet.getRange(i + 1, 13).setValue(new Date()); // Updated Date
        
        // Update room occupancy
        updateRoomOccupancy(roomId, -1);
        
        // Update student master sheet
        updateStudentHostelStatus(data.studentId, '', 'Checked Out');
        
        return {
          success: true,
          message: 'Hostel checkout processed successfully'
        };
      }
    }
    
    return {
      success: false,
      message: 'No active hostel allocation found for this student'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Submit maintenance request
 */
function submitMaintenanceRequest(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.HOSTEL_SHEET_ID);
    
    // Check if Maintenance sheet exists, if not create it
    let maintenanceSheet;
    try {
      maintenanceSheet = sheet.getSheetByName('Maintenance');
    } catch (e) {
      maintenanceSheet = sheet.insertSheet('Maintenance');
      const headers = [
        'Request ID', 'Room Number', 'Student ID', 'Issue Type', 'Description',
        'Priority', 'Status', 'Reported Date', 'Assigned To', 'Resolved Date', 'Cost'
      ];
      maintenanceSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      maintenanceSheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }
    
    const requestId = 'MAINT' + new Date().getTime();
    
    const newRow = [
      requestId,
      data.roomNumber,
      data.studentId,
      data.issueType,
      data.description,
      data.priority || 'Medium',
      'Open',
      new Date(),
      '',
      '',
      0
    ];
    
    maintenanceSheet.appendRow(newRow);
    
    return {
      success: true,
      requestId: requestId,
      message: 'Maintenance request submitted successfully'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Allocate room (wrapper function for API)
 */
function allocateHostelRoom(data) {
  return processHostelAllocation(data);
}