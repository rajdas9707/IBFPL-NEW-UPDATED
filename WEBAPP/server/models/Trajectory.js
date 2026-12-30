const mongoose = require("mongoose");

const pointSchema = new mongoose.Schema({
  lat: Number,
  lng: Number,
  timestamp: { type: Date, default: Date.now },
});

const trajectorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  userName: {
    type: String,

    required: true,
  },
  points: [pointSchema],
  distance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports =
  mongoose.models.Trajectory || mongoose.model("Trajectory", trajectorySchema);
