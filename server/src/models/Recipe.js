import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema({
  slug: { type: String, required: true, trim: true, lowercase: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  tagline: { type: String, default: '', trim: true, maxlength: 120 },
  image: { type: String, default: '' },
  emoji: { type: String, default: '🍰' },
  category: { type: String, required: true, trim: true },
  season: { type: String, default: 'All Seasons', trim: true },
  prepTime: { type: Number, required: true, min: 1, max: 1440 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  ingredients: { type: [String], default: [] },
  steps: { type: [String], default: [] },
  // null is reserved for the original read-only starter recipes imported from Milestone 1.
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

recipeSchema.index({ slug: 1 });
export default mongoose.model('Recipe', recipeSchema);