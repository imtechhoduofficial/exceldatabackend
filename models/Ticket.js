const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  date: String,

  time: String,

  source: String,

  issueType: String,

  business: String,

  reportedBy: String,

  subject: String,

  description: String,

  status: String,

  module: String,

  closureDate: String,

  closureTime: String,

  resolution: String,

  cmsWorkLog: String,
});

module.exports = mongoose.model("Ticket", ticketSchema);
