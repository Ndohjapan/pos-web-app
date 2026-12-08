import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    unitPrice: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    notes: String,
    // Which store this purchase is for (a CANONICAL_BRANCHES id).
    branchId: {
      type: String,
      default: 'restaurant',
      index: true,
    },
    branchName: {
      type: String,
      default: 'Restaurant',
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ["Cash", "Transfer", "Card", "Other"],
    },
    dateCreated: {
      type: Date,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Purchase = mongoose.models.purchase || mongoose.model('purchase', purchaseSchema);

export default Purchase;