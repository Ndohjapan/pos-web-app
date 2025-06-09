// lib/models/Invoice.ts
import mongoose, { Document, Schema, Model, Types } from 'mongoose';

// 1) InvoiceStatus enum (unchanged)
export enum InvoiceStatus {
  PENDING = 'pending',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

// 2) Sub‐document interface
export interface IInvoiceSection {
  name: string;
  description: string;
  numberOfGuests: number;
  unitPrice: number;
  totalPrice: number;
}

// 3) Invoice document interface
export interface IInvoice extends Document {
  _id: Types.ObjectId;
  personName: string;
  ourAccountDetails: string;
  ourAddress: string;
  sections: IInvoiceSection[];
  dueDate: Date;
  serviceCharge: number;
  vatPercentage: number;
  subTotal: number;
  vatAmount: number;
  grandTotal: number;
  status: InvoiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 4) Sub‐schema for each section
const InvoiceSectionSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Section name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    numberOfGuests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [0, 'Guests cannot be negative'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative'],
    },
  },
  { _id: false }
);

// 5) Main Invoice schema
const InvoiceSchema: Schema = new Schema(
  {
    personName: {
      type: String,
      required: [true, 'Person name is required'],
      trim: true,
      maxlength: [100, 'Person name cannot be more than 100 characters'],
    },
    ourAccountDetails: {
      type: String,
      required: [true, 'Account details are required'],
      default: 'Bank Name: My Bank, Account No: 1234567890, Swift: MBANKUSXX',
    },
    ourAddress: {
      type: String,
      required: [true, 'Our address is required'],
      default: 'Amala Oluyole, 50 Foodie Street, Ibadan, Oyo, Nigeria',
    },
    sections: {
      type: [InvoiceSectionSchema],
      required: [true, 'At least one invoice section is required'],
      validate: {
        validator: function (v: IInvoiceSection[]) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'Invoice must have at least one section',
      },
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    serviceCharge: {
      type: Number,
      default: 0,
      min: [0, 'Service charge cannot be negative'],
    },
    vatPercentage: {
      type: Number,
      default: 0,
      min: [0, 'VAT percentage cannot be negative'],
      max: [100, 'VAT percentage cannot exceed 100'],
    },
    subTotal: { type: Number, default: 0 },
    vatAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    status: {
      type: String,
      enum: Object.values(InvoiceStatus),
      default: InvoiceStatus.PENDING,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// 6) Pre‐save hook: calculate all the derived fields
InvoiceSchema.pre<IInvoice>('save', function (next) {
  let calcSubTotal = 0;
  this.sections.forEach((section) => {
    section.totalPrice = section.numberOfGuests * section.unitPrice;
    calcSubTotal += section.totalPrice;
  });

  this.subTotal = calcSubTotal;
  this.vatAmount = this.subTotal * (this.vatPercentage / 100);
  this.grandTotal = this.subTotal + this.serviceCharge + this.vatAmount;
  next();
});

// 7) Create or reuse the Invoice model safely

// If mongoose.models is undefined (for whatever reason), fall back gracefully to an empty object.
const existingModels = mongoose.models || {};

// If an “Invoice” model already exists, reuse it. Otherwise, register a new model.
const Invoice: Model<IInvoice> =
  existingModels.Invoice
    ? (existingModels.Invoice as Model<IInvoice>)
    : mongoose.model<IInvoice>('Invoice', InvoiceSchema);

export default Invoice;
