// Student Model Schema (Reference)
class Student {
  constructor(id, name, email, phone, parent_phone, address, room_id, joining_date, fees_status, created_at) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.parent_phone = parent_phone;
    this.address = address;
    this.room_id = room_id;
    this.joining_date = joining_date;
    this.fees_status = fees_status || 'pending';
    this.created_at = created_at || new Date();
  }

  // Validation methods
  static validate(studentData) {
    const errors = [];
    
    if (!studentData.name || studentData.name.length < 2) {
      errors.push('Student name must be at least 2 characters long');
    }
    
    if (!studentData.email || !/^\S+@\S+\.\S+$/.test(studentData.email)) {
      errors.push('Valid email is required');
    }
    
    if (studentData.phone && !/^\d{10}$/.test(studentData.phone)) {
      errors.push('Phone number must be 10 digits');
    }
    
    if (studentData.parent_phone && !/^\d{10}$/.test(studentData.parent_phone)) {
      errors.push('Parent phone number must be 10 digits');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get fees status options
  static getFeesStatus() {
    return ['pending', 'paid', 'partial'];
  }

  // Format student for response
  formatForResponse(roomDetails = null) {
    const studentData = {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      parent_phone: this.parent_phone,
      address: this.address,
      joining_date: this.joining_date,
      fees_status: this.fees_status,
      created_at: this.created_at
    };
    
    if (roomDetails) {
      studentData.room = roomDetails;
    }
    
    return studentData;
  }
}

module.exports = Student;