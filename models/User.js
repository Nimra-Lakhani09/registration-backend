const mongoose = require('mongoose');

const required = (label) => [true, `${label} is required`];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: required('Full name'),
      trim: true,
      minlength: [3, 'Full name must be at least 3 characters'],
      maxlength: [60, 'Full name is too long'],
    },
    email: {
      type: String,
      required: required('Email'),
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [100, 'Email is too long'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    phone: {
      type: String,
      required: required('Phone number'),
      trim: true,
      match: [/^\+?[0-9\s-]{7,20}$/, 'Enter a valid phone number'],
    },
    dateOfBirth: {
      type: Date,
      required: required('Date of birth'),
      validate: {
        validator: (value) => value < new Date() && value.getUTCFullYear() >= 1900,
        message: 'Enter a valid date of birth',
      },
    },
    gender: {
      type: String,
      required: required('Gender'),
      enum: { values: ['Female', 'Male', 'Other', 'Prefer not to say'], message: 'Select a gender' },
    },
    address: { type: String, required: required('Address'), trim: true, maxlength: [200, 'Address is too long'] },
    city: { type: String, required: required('City'), trim: true, maxlength: [60, 'City is too long'] },
    country: { type: String, required: required('Country'), trim: true, maxlength: [60, 'Country is too long'] },
    interests: {
      type: [{ type: String, enum: ['Technology', 'Design', 'Business', 'Marketing', 'Science', 'Sports'] }],
      default: [],
    },
    bio: { type: String, trim: true, maxlength: [300, 'Bio can be at most 300 characters'], default: '' },
    newsletter: { type: Boolean, default: false },
    termsAccepted: {
      type: Boolean,
      required: true,
      validate: { validator: (value) => value === true, message: 'You must accept the terms' },
    },
    // Only the hash is saved, never the real password.
    // select:false hides it from normal queries.
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
