const express = require('express');
const router = express.Router();
const Recipe = require('../models/Recipe');
const auth = require('../middleware/authMiddleware');

// GET all recipes (Supports category, title search, AND fridge ingredient matching)
router.get('/', async (req, res) => {
  try {
    const { category, search, ingredients } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    if (ingredients) {
      const ingList = ingredients
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (ingList.length > 0) {
        // Match recipes containing ANY of the fridge ingredients (case-insensitive)
        query.ingredients = {
          $in: ingList.map((ing) => new RegExp(ing, 'i')),
        };
      }
    }

    const recipes = await Recipe.find(query).sort({ createdAt: -1 });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST a new recipe (Login required)
router.post('/', auth, async (req, res) => {
  try {
    const newRecipe = new Recipe({
      ...req.body,
      authorName: req.user.name,
    });
    const savedRecipe = await newRecipe.save();
    res.status(201).json(savedRecipe);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST toggle like on a recipe (Login required)
router.post('/:id/like', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    const userId = req.user.id;
    const alreadyLiked = recipe.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      recipe.likes = recipe.likes.filter((id) => id.toString() !== userId);
    } else {
      recipe.likes.push(userId);
    }

    await recipe.save();
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add a comment & rating (Login required)
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { text, rating } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });

    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    recipe.comments.unshift({
      userId: req.user.id,
      userName: req.user.name,
      rating: Number(rating) || 5,
      text: text.trim(),
    });

    await recipe.save();
    res.status(201).json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update a recipe (Owner only)
router.put('/:id', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (
      recipe.authorName &&
      req.user.name &&
      recipe.authorName.toLowerCase() !== req.user.name.toLowerCase()
    ) {
      return res.status(403).json({ message: 'Not authorized to edit this recipe' });
    }

    const { title, description, category, prepTimeMinutes, imageUrl, ingredients, instructions } = req.body;

    recipe.title = title ?? recipe.title;
    recipe.description = description ?? recipe.description;
    recipe.category = category ?? recipe.category;
    recipe.prepTimeMinutes = prepTimeMinutes ?? recipe.prepTimeMinutes;
    if (imageUrl !== undefined) recipe.imageUrl = imageUrl;
    if (ingredients) recipe.ingredients = ingredients;
    if (instructions) recipe.instructions = instructions;

    const updatedRecipe = await recipe.save();
    res.json(updatedRecipe);
  } catch (err) {
    console.error('Update recipe error:', err);
    res.status(500).json({ message: 'Failed to update recipe' });
  }
});

// DELETE a recipe (Owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (
      recipe.authorName &&
      req.user.name &&
      recipe.authorName.toLowerCase() !== req.user.name.toLowerCase()
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this recipe' });
    }

    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;