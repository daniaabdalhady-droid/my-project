
import 'dotenv/config';
import mongoose from 'mongoose';
import Recipe from '../src/models/Recipe.js';
import recipes from '../../src/data/recipes.js';

// Connect to the same database used by the server
await mongoose.connect(process.env.MONGODB_URI, {
  dbName: process.env.MONGODB_DB || 'sweetbites'
});

let inserted = 0;

for (const item of recipes) {
  const exists = await Recipe.findOne({ slug: item.slug });

  if (!exists) {
    await Recipe.create({
      ...item,
      owner: null
    });

    inserted++;
  }
}

console.log(`Seed complete. Added ${inserted} starter recipes.`);
console.log(`Total recipes in database: ${await Recipe.countDocuments()}`);

await mongoose.disconnect();
