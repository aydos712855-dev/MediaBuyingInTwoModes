const { Schema, model } = require("mongoose");

const placementSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    publisher: { type: String, required: true },
    format: { type: String, enum: ["banner", "video", "native", "interstitial"], default: "banner" },
    size: { type: String },
    url: { type: String },
    floorPrice: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "paused"], default: "active" },
  },
  { timestamps: true }
);

module.exports = model("Placement", placementSchema);
