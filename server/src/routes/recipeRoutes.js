import { Router } from 'express';
import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
const fields = ['slug', 'name', 'tagline', 'image', 'emoji', 'category', 'season', 'prepTime', 'description', 'ingredients', 'steps'];

function validateRecipe(body) {
  if (!body.name?.trim() || !body.category?.trim() || !body.description?.trim()) {
    return 'Name, category, and description are required.';
  }
  const prepTime = Number(body.prepTime);
  if (!Number.isFinite(prepTime) || prepTime < 1 || prepTime > 1440) {
    return 'Preparation time must be between 1 and 1440 minutes.';
  }
  if (!Array.isArray(body.ingredients) || !Array.isArray(body.steps)) {
    return 'Ingredients and steps must be lists.';
  }
  return null;
}

function cleanInput(body) {
  const data = {};
  for (const field of fields) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  data.name = String(data.name || '').trim();
  data.slug = String(data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  data.prepTime = Number(data.prepTime);
  data.ingredients = (data.ingredients || []).map(String).map((value) => value.trim()).filter(Boolean);
  data.steps = (data.steps || []).map(String).map((value) => value.trim()).filter(Boolean);
  return data;
}

// Public browsing: the original recipes and user-created recipes are visible to everyone.
router.get('/', async (_req, res) => {
  try {
    const recipes = await Recipe.find().populate('owner', 'name').sort({ name: 1 });
    res.json({ recipes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not retrieve recipes.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid recipe id.' });
    const recipe = await Recipe.findById(req.params.id).populate('owner', 'name');
    if (!recipe) return res.status(404).json({ message: 'Recipe not found.' });
    res.json({ recipe });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not retrieve this recipe.' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const data = cleanInput(req.body);
    const validationError = validateRecipe(data);
    if (validationError) return res.status(400).json({ message: validationError });
    data.owner = req.session.user.id;
    const recipe = await Recipe.create(data);
    const populated = await recipe.populate('owner', 'name');
    res.status(201).json({ recipe: populated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not create recipe.' });
  }
});

// Owner id is included in the database query: a different user cannot edit this recipe.
router.put('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid recipe id.' });
    const data = cleanInput(req.body);
    const validationError = validateRecipe(data);
    if (validationError) return res.status(400).json({ message: validationError });

    const recipe = await Recipe.findOneAndUpdate(
      { _id: req.params.id, owner: req.session.user.id },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('owner', 'name');

    if (!recipe) return res.status(404).json({ message: 'Recipe not found or you are not its owner.' });
    res.json({ recipe });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not update recipe.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid recipe id.' });
    const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, owner: req.session.user.id });
    if (!recipe) return res.status(404).json({ message: 'Recipe not found or you are not its owner.' });
    res.json({ message: 'Recipe deleted successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not delete recipe.' });
  }
});

export default router;
