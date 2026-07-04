// Room Model Schema (Reference)
class Room {
  constructor(id, room_number, type, capacity, current_occupancy, rent, status, created_at) {
    this.id = id;
    this.room_number = room_number;
    this.type = type;
    this.capacity = capacity;
    this.current_occupancy = current_occupancy || 0;
    this.rent = rent;
    this.status = status || 'available';
    this.created_at = created_at || new Date();
  }

  // Validation methods
  static validate(roomData) {
    const errors = [];
    
    if (!roomData.room_number) {
      errors.push('Room number is required');
    }
    
    if (!roomData.type) {
      errors.push('Room type is required');
    }
    
    if (!roomData.capacity || roomData.capacity < 1) {
      errors.push('Capacity must be at least 1');
    }
    
    if (!roomData.rent || roomData.rent < 0) {
      errors.push('Valid rent amount is required');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Check if room is available
  isAvailable() {
    return this.current_occupancy < this.capacity;
  }

  // Get available beds
  getAvailableBeds() {
    return this.capacity - this.current_occupancy;
  }

  // Get room types
  static getRoomTypes() {
    return ['single', 'double', 'triple', 'dormitory'];
  }

  // Get room statuses
  static getRoomStatuses() {
    return ['available', 'occupied', 'full', 'maintenance'];
  }

  // Update status based on occupancy
  updateStatus() {
    if (this.current_occupancy === 0) {
      this.status = 'available';
    } else if (this.current_occupancy < this.capacity) {
      this.status = 'occupied';
    } else if (this.current_occupancy === this.capacity) {
      this.status = 'full';
    }
    return this.status;
  }
}

module.exports = Room;