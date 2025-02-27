
import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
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

const Food = mongoose.models.food || mongoose.model('food', foodSchema);

export default Food;
