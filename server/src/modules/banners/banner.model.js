const mongoose = require("mongoose");

const FeatureSchema = new mongoose.Schema(
  {
    image: String,
    // Optional narrower picture shown on phones instead of the wide one
    mobileImage: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feature", FeatureSchema);
