const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  user: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  lastLocation: {
    lat: Number,
    lng: Number,
    timestamp: { type: Date, default: Date.now },
  },
});

module.exports = mongoose.model("User", userSchema);
