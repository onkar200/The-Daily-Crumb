import { useState } from 'react';
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function RecipeForm({ onRecipeAdded, token }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Dinner',
    prepTimeMinutes: 30,
    imageUrl: '',
    ingredientsText: '',
    instructionsText: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      prepTimeMinutes: Number(formData.prepTimeMinutes),
      imageUrl: formData.imageUrl.trim() || undefined,
      ingredients: formData.ingredientsText.split('\n').map((i) => i.trim()).filter(Boolean),
      instructions: formData.instructionsText.split('\n').map((s) => s.trim()).filter(Boolean),
    };

    try {
      const res = await axios.post(`${BASE_URL}/api/recipes`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onRecipeAdded(res.data);
      setFormData({
        title: '', description: '', category: 'Dinner', prepTimeMinutes: 30,
        imageUrl: '', ingredientsText: '', instructionsText: '',
      });
    } catch (err) {
      console.error(err);
      alert('Failed to publish recipe. Please log in again.');
    }
  };

  return (
    <form className="recipe-form" onSubmit={handleSubmit}>
      <h3>Publish a New Recipe</h3>
      <input
        type="text" placeholder="Recipe Title (e.g., Spicy Garlic Noodles)" required
        value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
      />
      <input
        type="text" placeholder="Short description..." required
        value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />
      <div className="form-row">
        <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
          {['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Vegan', 'Quick & Easy'].map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="number" min="1" placeholder="Prep mins" required
          value={formData.prepTimeMinutes} onChange={(e) => setFormData({ ...formData, prepTimeMinutes: e.target.value })}
        />
        <input
          type="url" placeholder="Image URL (optional)" className="flex-1"
          value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
        />
      </div>
      <textarea
        rows="4" placeholder="Ingredients (one per line)" required
        value={formData.ingredientsText} onChange={(e) => setFormData({ ...formData, ingredientsText: e.target.value })}
      />
      <textarea
        rows="4" placeholder="Instructions (one step per line)" required
        value={formData.instructionsText} onChange={(e) => setFormData({ ...formData, instructionsText: e.target.value })}
      />
      <button type="submit" className="btn-primary">Publish Recipe</button>
    </form>
  );
}