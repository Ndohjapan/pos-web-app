
import mongoose from 'mongoose';

export interface FoodDocument extends mongoose.Document {
  name: string;
  desktopId?: string;
  category: { name: string; _id: mongoose.Types.ObjectId | string };
  quantity: number;
  price: number;
  inStock: boolean;
  image: string;
  isDeleted: boolean;
}

const foodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  desktopId: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: {
      name: {
        type: String,
        required: true,
      },
      _id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'category',
      },
    },
    required: true
  },
  quantity: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    default: 0
  },
  inStock: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    required: true
  },
  isDeleted: {
    type: Boolean,
    default: false,
    select: false
  },
}, {
  timestamps: true
});

const Food = (mongoose.models.food ||
  mongoose.model<FoodDocument>('food', foodSchema)) as mongoose.Model<FoodDocument>;

export default Food;
