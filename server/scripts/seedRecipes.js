import 'dotenv/config';
import mongoose from 'mongoose';
import Recipe from '../src/models/Recipe.js';
import recipes from '../../src/data/recipes.js';

// Imports the 10 existing Milestone 1 recipes once. They are public starter records
// with owner=null, so normal users can browse them but cannot edit/delete them.
await mongoose.connect(process.env.MONGODB_URI);
let inserted = 0;
for (const item of recipes) {
  const exists = await Recipe.findOne({ slug: item.slug });
  if (!exists) {
    await Recipe.create({ ...item, owner: null });
    inserted += 1;
  }
}
console.log(`Seed complete. Added ${inserted} starter recipes.`);
await mongoose.disconnect();