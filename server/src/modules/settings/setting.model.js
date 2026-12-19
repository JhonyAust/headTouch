const mongoose = require("mongoose");

/**
 * Store-wide switches, kept in one document (key "store") in a collection of its own.
 * Adding it changes nothing in the existing collections.
 */
const SettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    maintenance: {
      enabled: { type: Boolean, default: false },
      title: { type: String, default: "" },
      message: { type: String, default: "" },
      launchAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", SettingSchema);
