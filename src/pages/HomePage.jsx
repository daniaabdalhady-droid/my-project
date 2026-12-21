import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import RecipeModal from '../components/RecipeModal.jsx';

const emptyForm = {
  name: '', tagline: '', image: '', emoji: '🍰', category: 'Baked',
  season: 'All Seasons', prepTime: '30', description: '', ingredients: '', steps: ''
};

function toForm(recipe) {
  return {
    name: recipe.name || '',
    tagline: recipe.tagline || '',
    image: recipe.image || '',
    emoji: recipe.emoji || '🍰',
    category: recipe.category || 'Baked',
    season: recipe.season || 'All Seasons',
    prepTime: String(recipe.prepTime || 30),
    description: recipe.description || '',
    ingredients: (recipe.ingredients || []).join('\n'),
    steps: (recipe.steps || []).join('\n')
  };
}

export default function HomePage() {
  const { user, authLoading } = useAuth();
  const [recipeList, setRecipeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const loadRecipes = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const data = await apiRequest('/recipes');
      setRecipeList(data.recipes);
    } catch (error) {
      setPageError(`${error.message} Make sure the backend server is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRecipes(); }, [loadRecipes]);

  const visibleRecipes = useMemo(() => {
    const filtered = recipeList.filter((recipe) => {
      const query = searchText.trim().toLowerCase();
      const matchesSearch = recipe.name.toLowerCase().includes(query);
      const matchesCategory = category === 'All' || recipe.category === category || recipe.season === category;
      return matchesSearch && matchesCategory;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'time-asc') return a.prepTime - b.prepTime;
      if (sortBy === 'time-desc') return b.prepTime - a.prepTime;
      return 0;
    });
  }, [recipeList, searchText, category, sortBy]);

  function openCreateForm() {
    if (!user) {
      setNotice('Please log in or create an account before adding a recipe.');
      return;
    }
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
    setNotice('');
  }

  function openEditForm(recipe) {
    setEditingId(recipe._id);
    setForm(toForm(recipe));
    setFormOpen(true);
    setSelectedRecipe(null);
    setNotice('');
  }

  function isOwner(recipe) {
    return user && recipe.owner && String(recipe.owner._id || recipe.owner.id) === String(user.id);
  }

  async function handleDelete(recipe) {
    if (!window.confirm(`Delete "${recipe.name}"? This cannot be undone.`)) return;
    try {
      await apiRequest(`/recipes/${recipe._id}`, { method: 'DELETE' });
      setNotice('Recipe deleted successfully.');
      if (selectedRecipe?._id === recipe._id) setSelectedRecipe(null);
      await loadRecipes();
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    const payload = {
      ...form,
      prepTime: Number(form.prepTime),
      ingredients: form.ingredients.split('\n').map((item) => item.trim()).filter(Boolean),
      steps: form.steps.split('\n').map((item) => item.trim()).filter(Boolean)
    };
    try {
      if (editingId) {
        await apiRequest(`/recipes/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setNotice('Recipe updated successfully.');
      } else {
        await apiRequest('/recipes', { method: 'POST', body: JSON.stringify(payload) });
        setNotice('Recipe added successfully.');
      }
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadRecipes();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="home-page">
      <section className="home-intro">
        <small>WELCOME TO SWEET BITES</small>
        <h1>A Little Taste of Happiness</h1>
        <p>Discover your favorite desserts, freshly made with love.</p>
      </section>

      <section className="storefront" aria-label="Sweet Bites recipe display">
        <div className="store-sign">SWEET BITES</div>
        <div className="store-awning" />
        <div className="window-frame">
          <div className="window-top">Freshly Baked For You ♡</div>
          <div className="window-display">
            <div className="filter-panel">
              <label className="search-control">
                <span>Search recipes</span>
                <input type="search" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Try chocolate, cake..." />
              </label>
              <label>
                <span>Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="All">All desserts</option>
                  <option value="Cold">Cold desserts</option>
                  <option value="Baked">Baked desserts</option>
                  <option value="Warm">Warm desserts</option>
                  <option value="Summer">Summer desserts</option>
                  <option value="Winter">Winter desserts</option>
                </select>
              </label>
              <label>
                <span>Sort by</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                  <option value="time-asc">Preparation: shortest first</option>
                  <option value="time-desc">Preparation: longest first</option>
                </select>
              </label>
            </div>

            <div className="recipe-toolbar">
              <p className="result-count" aria-live="polite">
                Showing {visibleRecipes.length} of {recipeList.length} recipes
              </p>
              {!authLoading && (
                <button className="add-recipe-btn" type="button" onClick={openCreateForm}>
                  + Add a recipe
                </button>
              )}
            </div>

            {notice && <p className="api-notice" role="status">{notice}</p>}
            {loading && <p className="api-state">Loading recipes…</p>}
            {pageError && <p className="api-error" role="alert">{pageError}</p>}
            {!loading && !pageError && visibleRecipes.length > 0 && (
              <div className="recipe-grid">
                {visibleRecipes.map((recipe) => (
                  <div className="recipe-card-wrap" key={recipe._id}>
                    <RecipeCard recipe={recipe} onSelect={setSelectedRecipe} />
                    {isOwner(recipe) && (
                      <div className="owner-actions">
                        <button type="button" onClick={() => openEditForm(recipe)}>Edit</button>
                        <button type="button" onClick={() => handleDelete(recipe)}>Delete</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {!loading && !pageError && visibleRecipes.length === 0 && (
              <div className="empty-state">No recipes found. Try another search or category.</div>
            )}
          </div>
        </div>
        <div className="store-bottom" />
      </section>

      {formOpen && (
        <div className="recipe-modal" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setFormOpen(false);
        }}>
          <section className="recipe-details recipe-form-panel" role="dialog" aria-modal="true" aria-labelledby="recipe-form-title">
            <button className="close-recipe" type="button" onClick={() => setFormOpen(false)} aria-label="Close form">×</button>
            <h2 id="recipe-form-title">{editingId ? 'Edit Your Recipe' : 'Add a New Recipe'}</h2>
            <p>One item per line in the ingredients and preparation fields.</p>
            <form className="recipe-editor-form" onSubmit={handleSave}>
              <label>Recipe name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength="100" /></label>
              <label>Short tagline<input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></label>
              <label>Image path or URL<input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="/images/do.jpeg" /></label>
              <div className="editor-two-columns">
                <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Baked</option><option>Cold</option><option>Warm</option></select></label>
                <label>Season<select value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })}><option>All Seasons</option><option>Summer</option><option>Winter</option></select></label>
              </div>
              <label>Preparation time (minutes)<input type="number" min="1" max="1440" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: e.target.value })} required /></label>
              <label>Description<textarea rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
              <label>Ingredients<textarea rows="4" value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} placeholder={'2 cups flour\n1 egg'} /></label>
              <label>Preparation steps<textarea rows="4" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} placeholder={'Mix the ingredients\nBake until golden'} /></label>
              <button className="submit-btn" type="submit" disabled={saving}>{saving ? 'SAVING…' : editingId ? 'SAVE CHANGES' : 'ADD RECIPE'}</button>
            </form>
          </section>
        </div>
      )}

      <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
    </main>
  );
}