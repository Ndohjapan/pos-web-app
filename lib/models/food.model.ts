
import mongoose from 'mongoose';

export interface FoodDocument extends mongoose.Document {
  name: string;
  desktopId?: string;
  branchId?: string;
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
    required: true
  },
  branchId: {
    type: String,
    default: 'main',
    index: true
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

// One desktop food id per branch.
// NOTE on existing deployments: drop the old unique index on desktopId once
// (db.foods.dropIndex('desktopId_1')) or run syncIndexes() so this applies.
foodSchema.index({ branchId: 1, desktopId: 1 }, { unique: true });

const Food = (mongoose.models.food ||
  mongoose.model<FoodDocument>('food', foodSchema)) as mongoose.Model<FoodDocument>;

export default Food;
