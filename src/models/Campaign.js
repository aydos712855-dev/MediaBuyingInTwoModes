const { Schema, model, Types } = require("mongoose");

const campaignSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    advertiser: { type: Types.ObjectId, ref: "Advertiser", required: true },
    budget: { type: Number, required: true, min: 0 },
    spent: { type: Number, default: 0 },
    bidType: { type: String, enum: ["cpm", "cpc", "cpa"], default: "cpm" },
    bidAmount: { type: Number, required: true, min: 0 },
    targeting: {
      countries: [String],
      devices: [String],
    },
    status: { type: String, enum: ["draft", "active", "paused", "completed"], default: "draft" },
    startDate: { type: Date },
    endDate: { type: Date },
  },
  { timestamps: true }
);

module.exports = model("Campaign", campaignSchema);
