import { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const compressImageToBase64 = (file, maxWidth = 800, quality = 0.75) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Dinner',
  prepTimeMinutes: 30,
  imageUrl: '',
  ingredientsText: '',
  instructionsText: '',
};

export default function RecipeForm({ onRecipeAdded, onRecipeUpdated, editingRecipe, onCancelEdit, token }) {
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingRecipe) {
      setFormData({
        title: editingRecipe.title || '',
        description: editingRecipe.description || '',
        category: editingRecipe.category || 'Dinner',
        prepTimeMinutes: editingRecipe.prepTimeMinutes || 30,
        imageUrl: editingRecipe.imageUrl || '',
        ingredientsText: Array.isArray(editingRecipe.ingredients) ? editingRecipe.ingredients.join('\n') : '',
        instructionsText: Array.isArray(editingRecipe.instructions) ? editingRecipe.instructions.join('\n') : '',
      });
    } else {
      setFormData(EMPTY_FORM);
    }
  }, [editingRecipe]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressImageToBase64(file);
      setFormData((prev) => ({ ...prev, imageUrl: compressedDataUrl }));
    } catch (err) {
      console.error('Image compression failed:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      prepTimeMinutes: Number(formData.prepTimeMinutes),
      imageUrl: formData.imageUrl.trim() || '',
      ingredients: formData.ingredientsText.split('\n').map((i) => i.trim()).filter(Boolean),
      instructions: formData.instructionsText.split('\n').map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (editingRecipe) {
        const res = await axios.put(`${BASE_URL}/api/recipes/${editingRecipe._id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (onRecipeUpdated) onRecipeUpdated(res.data);
      } else {
        const res = await axios.post(`${BASE_URL}/api/recipes`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (onRecipeAdded) onRecipeAdded(res.data);
      }
      setFormData(EMPTY_FORM);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save recipe. Please log in again.');
    }
  };

  return (
    <form className="recipe-form" onSubmit={handleSubmit}>
      <h3>{editingRecipe ? `Edit Recipe: ${editingRecipe.title}` : 'Publish a New Recipe'}</h3>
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
      </div>

      <div className="form-row">
        <input type="file" accept="image/*" onChange={handleFileUpload} />
        <input
          type="text"
          placeholder="Or paste Image URL (optional)"
          className="flex-1"
          value={formData.imageUrl.startsWith('data:image') ? '' : formData.imageUrl}
          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
        />
      </div>

      {formData.imageUrl && (
        <div style={{ marginBottom: '12px' }}>
          <img
            src={formData.imageUrl}
            alt="Recipe preview"
            style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '8px' }}
          />
          <button
            type="button"
            onClick={() => setFormData({ ...formData, imageUrl: '' })}
            style={{ marginTop: '6px', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            Remove Photo
          </button>
        </div>
      )}

      <textarea
        rows="4" placeholder="Ingredients (one per line)" required
        value={formData.ingredientsText} onChange={(e) => setFormData({ ...formData, ingredientsText: e.target.value })}
      />
      <textarea
        rows="4" placeholder="Instructions (one step per line)" required
        value={formData.instructionsText} onChange={(e) => setFormData({ ...formData, instructionsText: e.target.value })}
      />

      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="submit" className="btn-primary">
          {editingRecipe ? 'Save Changes' : 'Publish Recipe'}
        </button>
        {editingRecipe && (
          <button type="button" onClick={onCancelEdit} style={{ padding: '10px 18px', cursor: 'pointer' }}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}