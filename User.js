// User Model Schema (Reference)
class User {
  constructor(id, name, email, password, role, created_at) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role || 'admin';
    this.created_at = created_at || new Date();
  }

  // Validation methods
  static validate(userData) {
    const errors = [];
    
    if (!userData.name || userData.name.length < 2) {
      errors.push('Name must be at least 2 characters long');
    }
    
    if (!userData.email || !/^\S+@\S+\.\S+$/.test(userData.email)) {
      errors.push('Valid email is required');
    }
    
    if (!userData.password || userData.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get user roles
  static getRoles() {
    return ['admin', 'staff', 'manager'];
  }
}

module.exports = User;