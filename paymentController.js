const { pool } = require('../config/db');

// @desc    Get all payments
// @route   GET /api/payments
const getPayments = async (req, res) => {
  try {
    const { student_id, status } = req.query;
    let query = 'SELECT * FROM payments ORDER BY created_at DESC';
    let params = [];
    
    if (student_id) {
      query = 'SELECT * FROM payments WHERE student_id = $1 ORDER BY created_at DESC';
      params.push(student_id);
    } else if (status) {
      query = 'SELECT * FROM payments WHERE status = $1 ORDER BY created_at DESC';
      params.push(status);
    }
    
    const result = await pool.query(query, params);
    res.json({ success: true, payments: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
const getPaymentById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM payments WHERE id = $1', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    res.json({ success: true, payment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create payment
// @route   POST /api/payments
const createPayment = async (req, res) => {
  try {
    const { student_id, student_name, amount, month, year, transaction_id } = req.body;
    
    // Check if payment already exists for this month/year
    const existing = await pool.query(
      'SELECT * FROM payments WHERE student_id = $1 AND month = $2 AND year = $3',
      [student_id, month, year]
    );
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Payment already recorded for this month' });
    }
    
    const result = await pool.query(
      'INSERT INTO payments (student_id, student_name, amount, month, year, payment_date, status, transaction_id) VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, $6, $7) RETURNING *',
      [student_id, student_name, amount, month, year, 'completed', transaction_id]
    );
    
    // Update student fees status
    await pool.query('UPDATE students SET fees_status = $1 WHERE id = $2', ['paid', student_id]);
    
    res.status(201).json({ success: true, payment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update payment
// @route   PUT /api/payments/:id
const updatePayment = async (req, res) => {
  try {
    const { amount, month, year, status, transaction_id } = req.body;
    
    const result = await pool.query(
      'UPDATE payments SET amount = $1, month = $2, year = $3, status = $4, transaction_id = $5 WHERE id = $6 RETURNING *',
      [amount, month, year, status, transaction_id, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    // Update student fees status based on payments
    const payment = result.rows[0];
    const allPayments = await pool.query(
      'SELECT * FROM payments WHERE student_id = $1 AND status = $2',
      [payment.student_id, 'completed']
    );
    
    const fees_status = allPayments.rows.length > 0 ? 'paid' : 'pending';
    await pool.query('UPDATE students SET fees_status = $1 WHERE id = $2', [fees_status, payment.student_id]);
    
    res.json({ success: true, payment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
const deletePayment = async (req, res) => {
  try {
    const payment = await pool.query('SELECT * FROM payments WHERE id = $1', [req.params.id]);
    
    if (payment.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    await pool.query('DELETE FROM payments WHERE id = $1', [req.params.id]);
    
    // Update student fees status
    const remainingPayments = await pool.query(
      'SELECT * FROM payments WHERE student_id = $1 AND status = $2',
      [payment.rows[0].student_id, 'completed']
    );
    
    const fees_status = remainingPayments.rows.length > 0 ? 'paid' : 'pending';
    await pool.query('UPDATE students SET fees_status = $1 WHERE id = $2', [fees_status, payment.rows[0].student_id]);
    
    res.json({ success: true, message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPayments, getPaymentById, createPayment, updatePayment, deletePayment };