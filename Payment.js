// Payment Model Schema (Reference)
class Payment {
  constructor(id, student_id, student_name, amount, month, year, payment_date, status, transaction_id, created_at) {
    this.id = id;
    this.student_id = student_id;
    this.student_name = student_name;
    this.amount = amount;
    this.month = month;
    this.year = year;
    this.payment_date = payment_date || new Date();
    this.status = status || 'pending';
    this.transaction_id = transaction_id;
    this.created_at = created_at || new Date();
  }

  // Validation methods
  static validate(paymentData) {
    const errors = [];
    
    if (!paymentData.student_id) {
      errors.push('Student ID is required');
    }
    
    if (!paymentData.amount || paymentData.amount <= 0) {
      errors.push('Valid amount is required');
    }
    
    if (!paymentData.month) {
      errors.push('Month is required');
    }
    
    if (!paymentData.year || paymentData.year < 2000 || paymentData.year > 2100) {
      errors.push('Valid year is required');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get months list
  static getMonths() {
    return [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
  }

  // Get payment statuses
  static getStatuses() {
    return ['pending', 'completed', 'failed', 'refunded'];
  }

  // Mark as completed
  complete(transactionId = null) {
    this.status = 'completed';
    this.payment_date = new Date();
    if (transactionId) {
      this.transaction_id = transactionId;
    }
    return this;
  }

  // Format for receipt
  formatReceipt() {
    return {
      receipt_id: `RCP-${this.id}-${Date.now()}`,
      student_name: this.student_name,
      student_id: this.student_id,
      amount: this.amount,
      month: this.month,
      year: this.year,
      payment_date: this.payment_date,
      transaction_id: this.transaction_id,
      status: this.status
    };
  }
}

module.exports = Payment;