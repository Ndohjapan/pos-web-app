
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  desktopId: {
    type: String,
    required: true
  },
  branchId: {
    type: String,
    required: true,
    default: 'main'
  },
  isDeleted: {
    type: Boolean,
    default: false,
    select: false
  },
}, {
  timestamps: true
});

// One desktop category id per branch (mirrors the Food model), so two branches
// (e.g. restaurant vs walk-in store) can reuse the same desktop category id
// without overwriting each other.
// NOTE on existing deployments: drop the old GLOBAL unique indexes once —
//   db.categories.dropIndex('name_1'); db.categories.dropIndex('desktopId_1')
// (or run syncIndexes) — and backfill branchId on old rows:
//   db.categories.updateMany({ branchId: { $exists: false } }, { $set: { branchId: 'main' } })
categorySchema.index({ branchId: 1, desktopId: 1 }, { unique: true });

const Category = mongoose.models.category || mongoose.model('category', categorySchema);

export default Category;
