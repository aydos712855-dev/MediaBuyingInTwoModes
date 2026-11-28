const { Schema, model } = require("mongoose");

const advertiserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    balance: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["active", "paused", "banned"], default: "active" },
  },
  { timestamps: true }
);

module.exports = model("Advertiser", advertiserSchema);
