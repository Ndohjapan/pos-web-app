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