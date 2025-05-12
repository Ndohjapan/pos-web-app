import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const PaymentSchema: Schema = new mongoose.Schema({
  amount: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
});
const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      description: 'This is the order id from the desktop application'
    },
    groups: [
      [
        {
          foodName: {
            type: String,
            required: true,
          },
          quantity: {
            type: Number,
            required: true,
          },
          price: {
            type: Number,
            required: true,
          },
          foodId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "food",
            required: true,
          },
          amount: {
            type: Number,
            required: true,
          },
        },
      ],
    ],
    payments: [
      PaymentSchema,
    ],
    subTotal: {
      type: Number,
      required: true
    },
    specialOrder: {
      type: Boolean,
      default: false
    },
    serviceFee: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    datetime: {
      type: Date,
      default: Date.now,
    }
  },
  { timestamps: true }
);

orderSchema.plugin(mongoosePaginate);

const Order = mongoose.models.order || mongoose.model("order", orderSchema);

export default Order;
