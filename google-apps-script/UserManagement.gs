/**
 * User Management Module
 * Handles user authentication, roles, and permissions
 */

/**
 * Create Users Management Sheet
 */
function createUsersSheet() {
  const sheet = SpreadsheetApp.create('EduCloud ERP - User Management Database');
  
  // Users sheet
  const usersSheet = sheet.getActiveSheet();
  usersSheet.setName('Users');
  
  const userHeaders = [
    'User ID', 'Username', 'Password Hash', 'Email', 'Full Name', 'Role', 
    'Department', 'Phone', 'Status', 'Last Login', 'Failed Attempts', 
    'Account Locked', 'Created Date', 'Updated Date'
  ];
  
  usersSheet.getRange(1, 1, 1, userHeaders.length).setValues([userHeaders]);
  usersSheet.getRange(1, 1, 1, userHeaders.length).setFontWeight('bold');
  usersSheet.getRange(1, 1, 1, userHeaders.length).setBackground('#607d8b');
  usersSheet.getRange(1, 1, 1, userHeaders.length).setFontColor('#ffffff');
  
  // Add default admin user
  const adminPassword = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'admin123');
  const adminPasswordHash = adminPassword.map(byte => (byte + 256) % 256).map(byte => byte.toString(16).padStart(2, '0')).join('');
  
  const defaultUsers = [
    ['USR001', 'admin', adminPasswordHash, 'admin@educloud.edu', 'System Administrator', 'Admin', 'IT', '+1234567890', 'Active', '', 0, false, new Date(), new Date()],
    ['USR002', 'registrar', Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'registrar123').map(byte => (byte + 256) % 256).map(byte => byte.toString(16).padStart(2, '0')).join(''), 'registrar@educloud.edu', 'Academic Registrar', 'Registrar', 'Academic', '+1234567891', 'Active', '', 0, false, new Date(), new Date()],
    ['USR003', 'accounts', Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'accounts123').map(byte => (byte + 256) % 256).map(byte => byte.toString(16).padStart(2, '0')).join(''), 'accounts@educloud.edu', 'Accounts Manager', 'Accounts', 'Finance', '+1234567892', 'Active', '', 0, false, new Date(), new Date()]
  ];
  
  usersSheet.getRange(2, 1, defaultUsers.length, defaultUsers[0].length).setValues(defaultUsers);
  
  // User Sessions sheet
  const sessionsSheet = sheet.insertSheet('User_Sessions');
  const sessionHeaders = [
    'Session ID', 'User ID', 'Username', 'Login Time', 'Last Activity', 
    'IP Address', 'User Agent', 'Status', 'Logout Time'
  ];
  
  sessionsSheet.getRange(1, 1, 1, sessionHeaders.length).setValues([sessionHeaders]);
  sessionsSheet.getRange(1, 1, 1, sessionHeaders.length).setFontWeight('bold');
  sessionsSheet.getRange(1, 1, 1, sessionHeaders.length).setBackground('#607d8b');
  sessionsSheet.getRange(1, 1, 1, sessionHeaders.length).setFontColor('#ffffff');
  
  // User Permissions sheet
  const permissionsSheet = sheet.insertSheet('User_Permissions');
  const permissionHeaders = [
    'Permission ID', 'Role', 'Module', 'Action', 'Allowed', 'Created Date'
  ];
  
  permissionsSheet.getRange(1, 1, 1, permissionHeaders.length).setValues([permissionHeaders]);
  permissionsSheet.getRange(1, 1, 1, permissionHeaders.length).setFontWeight('bold');
  permissionsSheet.getRange(1, 1, 1, permissionHeaders.length).setBackground('#607d8b');
  permissionsSheet.getRange(1, 1, 1, permissionHeaders.length).setFontColor('#ffffff');
  
  // Add default permissions
  const defaultPermissions = [
    ['PERM001', 'Admin', 'All', 'All', true, new Date()],
    ['PERM002', 'Registrar', 'Students', 'Read', true, new Date()],
    ['PERM003', 'Registrar', 'Students', 'Write', true, new Date()],
    ['PERM004', 'Registrar', 'Exams', 'Read', true, new Date()],
    ['PERM005', 'Registrar', 'Exams', 'Write', true, new Date()],
    ['PERM006', 'Accounts', 'Fees', 'Read', true, new Date()],
    ['PERM007', 'Accounts', 'Fees', 'Write', true, new Date()],
    ['PERM008', 'Student', 'Students', 'Read', true, new Date()],
    ['PERM009', 'Student', 'Fees', 'Read', true, new Date()],
    ['PERM010', 'Student', 'Exams', 'Read', true, new Date()]
  ];
  
  permissionsSheet.getRange(2, 1, defaultPermissions.length, defaultPermissions[0].length).setValues(defaultPermissions);
  
  Logger.log('User Management Database created: ' + sheet.getUrl());
  return sheet.getId();
}

/**
 * Validate user credentials
 */
function validateUser(username, password) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    const data = usersSheet.getDataRange().getValues();
    
    // Hash the provided password
    const passwordHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password)
      .map(byte => (byte + 256) % 256)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');
    
    for (let i = 1; i < data.length; i++) {
      const user = data[i];
      if (user[1] === username && user[2] === passwordHash) {
        // Check if account is locked
        if (user[11]) { // Account Locked column
          return {
            success: false,
            message: 'Account is locked. Please contact administrator.'
          };
        }
        
        // Check if account is active
        if (user[8] !== 'Active') { // Status column
          return {
            success: false,
            message: 'Account is not active.'
          };
        }
        
        // Reset failed attempts and update last login
        usersSheet.getRange(i + 1, 10).setValue(new Date()); // Last Login
        usersSheet.getRange(i + 1, 11).setValue(0); // Failed Attempts
        usersSheet.getRange(i + 1, 14).setValue(new Date()); // Updated Date
        
        // Create session
        const sessionId = createUserSession(user[0], username);
        
        return {
          success: true,
          user: {
            userId: user[0],
            username: user[1],
            email: user[3],
            fullName: user[4],
            role: user[5],
            department: user[6],
            phone: user[7]
          },
          sessionId: sessionId,
          message: 'Login successful'
        };
      }
    }
    
    // Handle failed login attempt
    handleFailedLogin(username);
    
    return {
      success: false,
      message: 'Invalid username or password'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Handle failed login attempts
 */
function handleFailedLogin(username) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    const data = usersSheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === username) {
        const failedAttempts = (data[i][10] || 0) + 1;
        usersSheet.getRange(i + 1, 11).setValue(failedAttempts); // Failed Attempts
        
        // Lock account after 5 failed attempts
        if (failedAttempts >= 5) {
          usersSheet.getRange(i + 1, 12).setValue(true); // Account Locked
        }
        
        usersSheet.getRange(i + 1, 14).setValue(new Date()); // Updated Date
        break;
      }
    }
  } catch (error) {
    Logger.log('Error handling failed login: ' + error.toString());
  }
}

/**
 * Create user session
 */
function createUserSession(userId, username) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const sessionsSheet = sheet.getSheetByName('User_Sessions');
    
    const sessionId = 'SES_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
    
    const newRow = [
      sessionId,
      userId,
      username,
      new Date(),
      new Date(),
      '', // IP Address (not available in Apps Script)
      '', // User Agent (not available in Apps Script)
      'Active',
      ''
    ];
    
    sessionsSheet.appendRow(newRow);
    
    return sessionId;
  } catch (error) {
    Logger.log('Error creating user session: ' + error.toString());
    return null;
  }
}

/**
 * Validate user session
 */
function validateSession(sessionId) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const sessionsSheet = sheet.getSheetByName('User_Sessions');
    const data = sessionsSheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === sessionId && data[i][7] === 'Active') {
        // Update last activity
        sessionsSheet.getRange(i + 1, 5).setValue(new Date());
        
        return {
          success: true,
          userId: data[i][1],
          username: data[i][2]
        };
      }
    }
    
    return {
      success: false,
      message: 'Invalid or expired session'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Logout user
 */
function logoutUser(sessionId) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const sessionsSheet = sheet.getSheetByName('User_Sessions');
    const data = sessionsSheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === sessionId) {
        sessionsSheet.getRange(i + 1, 8).setValue('Inactive'); // Status
        sessionsSheet.getRange(i + 1, 9).setValue(new Date()); // Logout Time
        break;
      }
    }
    
    return {
      success: true,
      message: 'Logged out successfully'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Create new user
 */
function createUser(userData) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    
    // Check if username already exists
    const data = usersSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === userData.username) {
        return {
          success: false,
          message: 'Username already exists'
        };
      }
    }
    
    // Generate user ID
    const userId = 'USR' + (data.length).toString().padStart(3, '0');
    
    // Hash password
    const passwordHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, userData.password)
      .map(byte => (byte + 256) % 256)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');
    
    const newRow = [
      userId,
      userData.username,
      passwordHash,
      userData.email,
      userData.fullName,
      userData.role || 'Student',
      userData.department || '',
      userData.phone || '',
      'Active',
      '',
      0,
      false,
      new Date(),
      new Date()
    ];
    
    usersSheet.appendRow(newRow);
    
    return {
      success: true,
      userId: userId,
      message: 'User created successfully'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Update user information
 */
function updateUser(userId, updateData) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    const data = usersSheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === userId) {
        // Update specific fields
        if (updateData.email) usersSheet.getRange(i + 1, 4).setValue(updateData.email);
        if (updateData.fullName) usersSheet.getRange(i + 1, 5).setValue(updateData.fullName);
        if (updateData.role) usersSheet.getRange(i + 1, 6).setValue(updateData.role);
        if (updateData.department) usersSheet.getRange(i + 1, 7).setValue(updateData.department);
        if (updateData.phone) usersSheet.getRange(i + 1, 8).setValue(updateData.phone);
        if (updateData.status) usersSheet.getRange(i + 1, 9).setValue(updateData.status);
        
        // Update password if provided
        if (updateData.password) {
          const passwordHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, updateData.password)
            .map(byte => (byte + 256) % 256)
            .map(byte => byte.toString(16).padStart(2, '0'))
            .join('');
          usersSheet.getRange(i + 1, 3).setValue(passwordHash);
        }
        
        // Update timestamp
        usersSheet.getRange(i + 1, 14).setValue(new Date());
        
        return {
          success: true,
          message: 'User updated successfully'
        };
      }
    }
    
    return {
      success: false,
      message: 'User not found'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Check user permissions
 */
function checkPermission(role, module, action) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const permissionsSheet = sheet.getSheetByName('User_Permissions');
    const data = permissionsSheet.getDataRange().getValues();
    
    // Admin has all permissions
    if (role === 'Admin') {
      return true;
    }
    
    for (let i = 1; i < data.length; i++) {
      const permission = data[i];
      if (permission[1] === role && 
          (permission[2] === module || permission[2] === 'All') &&
          (permission[3] === action || permission[3] === 'All') &&
          permission[4] === true) {
        return true;
      }
    }
    
    return false;
  } catch (error) {
    Logger.log('Error checking permission: ' + error.toString());
    return false;
  }
}

/**
 * Get all users (admin only)
 */
function getAllUsers() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    const data = usersSheet.getDataRange().getValues();
    const headers = data[0];
    
    const users = [];
    
    for (let i = 1; i < data.length; i++) {
      const user = {};
      headers.forEach((header, index) => {
        // Don't include password hash in response
        if (header !== 'Password Hash') {
          user[header.replace(/\s+/g, '')] = data[i][index];
        }
      });
      users.push(user);
    }
    
    return {
      success: true,
      users: users,
      total: users.length
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Reset user password
 */
function resetUserPassword(userId, newPassword) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    const data = usersSheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === userId) {
        const passwordHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, newPassword)
          .map(byte => (byte + 256) % 256)
          .map(byte => byte.toString(16).padStart(2, '0'))
          .join('');
        
        usersSheet.getRange(i + 1, 3).setValue(passwordHash); // Password Hash
        usersSheet.getRange(i + 1, 11).setValue(0); // Reset Failed Attempts
        usersSheet.getRange(i + 1, 12).setValue(false); // Unlock Account
        usersSheet.getRange(i + 1, 14).setValue(new Date()); // Updated Date
        
        return {
          success: true,
          message: 'Password reset successfully'
        };
      }
    }
    
    return {
      success: false,
      message: 'User not found'
    };
  } catch (error) {
    return {
      success: false,
      message: error.toString()
    };
  }
}

/**
 * Get user statistics
 */
function getUserStatistics() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.USERS_SHEET_ID);
    const usersSheet = sheet.getSheetByName('Users');
    const sessionsSheet = sheet.getSheetByName('User_Sessions');
    
    const usersData = usersSheet.getDataRange().getValues();
    const sessionsData = sessionsSheet.getDataRange().getValues();
    
    let totalUsers = usersData.length - 1; // Exclude header
    let activeUsers = 0;
    let lockedUsers = 0;
    let roleCount = {};
    
    // Count users by status and role
    for (let i = 1; i < usersData.length; i++) {
      const status = usersData[i][8]; // Status
      const locked = usersData[i][11]; // Account Locked
      const role = usersData[i][5]; // Role
      
      if (status === 'Active') activeUsers++;
      if (locked) lockedUsers++;
      
      roleCount[role] = (roleCount[role] || 0) + 1;
    }
    
    // Count active sessions
    let activeSessions = 0;
    for (let i = 1; i < sessionsData.length; i++) {
      if (sessionsData[i][7] === 'Active') { // Status
        activeSessions++;
      }
    }
    
    return {
      totalUsers: totalUsers,
      activeUsers: activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      lockedUsers: lockedUsers,
      activeSessions: activeSessions,
      roleDistribution: roleCount
    };
  } catch (error) {
    Logger.log('Error getting user statistics: ' + error.toString());
    return {
      totalUsers: 0,
      activeUsers: 0,
      inactiveUsers: 0,
      lockedUsers: 0,
      activeSessions: 0,
      roleDistribution: {}
    };
  }
}