const mongoose = require("mongoose");

const userSessionSchema = new mongoose.Schema({
  user: {
    type: String,

    unique: true,
    required: true,
  },
});

module.exports = mongoose.model("UserSession", userSessionSchema);
