const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  contentType: { type: String, required: true },
  imageData: { type: Buffer, required: true }, // Store the image data as a Buffer
  uploadDate: { type: Date, default: Date.now },
  location: {
    // Store the location as latitude and longitude
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  user: { type: String, required: true, trim: true, lowercase: true },
});
module.exports = mongoose.model("Image", imageSchema);
