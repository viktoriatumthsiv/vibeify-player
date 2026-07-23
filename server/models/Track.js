const mongoose = require('mongoose');

const TrackSchema = new mongoose.Schema({
  title: String,
  artist: String,
  filename: String,
  status: { 
    type: String, 
    enum: ['pending', 'approved'], 
    default: 'pending' 
  }
});

module.exports = mongoose.model('Track', TrackSchema);