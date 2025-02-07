
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  isActive: {
    type: Boolean,
    default: true,
    select: false
  },
}, {
  timestamps: true
});

const Category = mongoose.models.category || mongoose.model('category', categorySchema);

export default Category;
