import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
    },
    // Which store this expense is for (a CANONICAL_BRANCHES id).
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
    }
  },
  { timestamps: true }
);

const Expense = mongoose.models.expense || mongoose.model('expense', expenseSchema);

export default Expense;