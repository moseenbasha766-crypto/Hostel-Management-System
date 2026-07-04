// Attendance Model Schema (Reference)
class Attendance {
  constructor(id, student_id, student_name, date, status, check_in_time, check_out_time) {
    this.id = id;
    this.student_id = student_id;
    this.student_name = student_name;
    this.date = date;
    this.status = status;
    this.check_in_time = check_in_time;
    this.check_out_time = check_out_time;
  }

  // Validation methods
  static validate(attendanceData) {
    const errors = [];
    
    if (!attendanceData.student_id) {
      errors.push('Student ID is required');
    }
    
    if (!attendanceData.date) {
      errors.push('Date is required');
    }
    
    if (!attendanceData.status) {
      errors.push('Status is required');
    }
    
    const validStatuses = ['present', 'absent', 'late', 'half-day'];
    if (!validStatuses.includes(attendanceData.status)) {
      errors.push(`Status must be one of: ${validStatuses.join(', ')}`);
    }
    
    // Validate time format if provided
    if (attendanceData.check_in_time) {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(attendanceData.check_in_time)) {
        errors.push('Invalid check-in time format (HH:MM)');
      }
    }
    
    if (attendanceData.check_out_time) {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(attendanceData.check_out_time)) {
        errors.push('Invalid check-out time format (HH:MM)');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get attendance statuses
  static getStatuses() {
    return ['present', 'absent', 'late', 'half-day'];
  }

  // Calculate hours present
  calculateHoursPresent() {
    if (!this.check_in_time || !this.check_out_time || this.status === 'absent') {
      return 0;
    }
    
    const [inHour, inMin] = this.check_in_time.split(':').map(Number);
    const [outHour, outMin] = this.check_out_time.split(':').map(Number);
    
    let hours = outHour - inHour;
    let minutes = outMin - inMin;
    
    if (minutes < 0) {
      hours--;
      minutes += 60;
    }
    
    return hours + (minutes / 60);
  }

  // Get attendance summary for a student
  static getSummary(attendanceRecords) {
    const summary = {
      total_days: attendanceRecords.length,
      present: 0,
      absent: 0,
      late: 0,
      half_day: 0,
      attendance_percentage: 0
    };
    
    attendanceRecords.forEach(record => {
      switch(record.status) {
        case 'present':
          summary.present++;
          break;
        case 'absent':
          summary.absent++;
          break;
        case 'late':
          summary.late++;
          break;
        case 'half-day':
          summary.half_day++;
          break;
      }
    });
    
    summary.attendance_percentage = ((summary.present + summary.late + summary.half_day) / summary.total_days) * 100;
    summary.attendance_percentage = Math.round(summary.attendance_percentage * 100) / 100;
    
    return summary;
  }
}

module.exports = Attendance;