const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const router = express.Router();

// Accept only real strings, so objects like { "$gt": "" } are rejected
const text = (value) => (typeof value === 'string' ? value.trim() : '');

// POST /api/users/register
router.post('/register', async (req, res) => {
  const body = req.body || {};
  const password = typeof body.password === 'string' ? body.password : '';

  const user = new User({
    fullName: text(body.fullName),
    email: text(body.email).toLowerCase(),
    phone: text(body.phone),
    dateOfBirth: text(body.dateOfBirth) || undefined,
    gender: text(body.gender),
    address: text(body.address),
    city: text(body.city),
    country: text(body.country),
    interests: Array.isArray(body.interests) ? [...new Set(body.interests.map(text))] : [],
    bio: text(body.bio),
    newsletter: body.newsletter === true,
    termsAccepted: body.termsAccepted === true,
    passwordHash: 'pending', // replaced below after validation
  });

  // Collect all validation errors as { fieldName: message }
  const errors = {};
  const validation = user.validateSync();
  if (validation) {
    for (const [field, detail] of Object.entries(validation.errors)) {
      errors[field.split('.')[0]] = detail.name === 'CastError' ? 'Invalid value' : detail.message;
    }
  }

  // bcrypt only uses the first 72 bytes of a password
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password) || Buffer.byteLength(password) > 72) {
    errors.password = 'Use 8 to 72 characters with at least one letter and one number';
  }

  if (Object.keys(errors).length) {
    return res.status(400).json({ success: false, message: 'Please fix the highlighted fields', errors });
  }

  const duplicate = {
    success: false,
    message: 'This email is already registered',
    errors: { email: 'This email is already registered' },
  };

  if (await User.exists({ email: user.email })) {
    return res.status(409).json(duplicate);
  }

  user.passwordHash = await bcrypt.hash(password, 12);

  try {
    await user.save();
  } catch (err) {
    if (err.code === 11000) return res.status(409).json(duplicate); // two requests at once
    throw err;
  }

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    user: { id: user._id, fullName: user.fullName, email: user.email },
  });
});

module.exports = router;
