// Complaint Model Schema (Reference)
class Complaint {
  constructor(id, student_id, student_name, title, description, status, created_at, resolved_at) {
    this.id = id;
    this.student_id = student_id;
    this.student_name = student_name;
    this.title = title;
    this.description = description;
    this.status = status || 'pending';
    this.created_at = created_at || new Date();
    this.resolved_at = resolved_at;
  }

  // Validation methods
  static validate(complaintData) {
    const errors = [];
    
    if (!complaintData.student_id) {
      errors.push('Student ID is required');
    }
    
    if (!complaintData.title || complaintData.title.length < 5) {
      errors.push('Title must be at least 5 characters long');
    }
    
    if (!complaintData.description || complaintData.description.length < 10) {
      errors.push('Description must be at least 10 characters long');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get complaint statuses
  static getStatuses() {
    return ['pending', 'in-progress', 'resolved', 'rejected'];
  }

  // Mark as resolved
  resolve() {
    this.status = 'resolved';
    this.resolved_at = new Date();
    return this;
  }

  // Get time taken to resolve (in hours)
  getResolutionTime() {
    if (this.status !== 'resolved' || !this.resolved_at) {
      return null;
    }
    const created = new Date(this.created_at);
    const resolved = new Date(this.resolved_at);
    const hours = Math.abs(resolved - created) / 36e5;
    return Math.round(hours * 10) / 10;
  }
}

module.exports = Complaint;