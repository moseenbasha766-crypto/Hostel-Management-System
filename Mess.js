// Mess Model Schema (Reference)
class Mess {
  constructor(id, meal_type, menu, date, created_at) {
    this.id = id;
    this.meal_type = meal_type;
    this.menu = menu;
    this.date = date;
    this.created_at = created_at || new Date();
  }

  // Validation methods
  static validate(messData) {
    const errors = [];
    
    if (!messData.meal_type) {
      errors.push('Meal type is required');
    }
    
    if (!messData.menu || messData.menu.length < 5) {
      errors.push('Menu must be at least 5 characters long');
    }
    
    if (!messData.date) {
      errors.push('Date is required');
    }
    
    // Check if date is valid
    const dateObj = new Date(messData.date);
    if (isNaN(dateObj.getTime())) {
      errors.push('Invalid date format');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get meal types
  static getMealTypes() {
    return ['breakfast', 'lunch', 'dinner', 'snacks'];
  }

  // Format menu for display
  formatMenu() {
    return {
      id: this.id,
      meal_type: this.meal_type,
      menu: this.menu.split(',').map(item => item.trim()),
      date: this.date,
      created_at: this.created_at
    };
  }
}

module.exports = Mess;