import { useState, useEffect } from 'react';
import axios from 'axios';
import RecipeForm from './components/RecipeForm';
import LoginPage from './components/LoginPage';
import './App.css';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/recipes`;
const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Vegan', 'Quick & Easy'];
const QUICK_STAPLES = ['garlic', 'butter', 'eggs', 'ricotta', 'honey', 'flour', 'pistachios'];

const INITIAL_STARTERS = [
  {
    _id: 'starter-1',
    title: 'Burnt Butter & Sage Ricotta Gnocchi',
    description: 'Pillow-soft homemade ricotta gnocchi pan-seared in nutty brown butter with crispy sage leaves and aged parmesan.',
    category: 'Dinner',
    prepTimeMinutes: 25,
    authorName: 'Chef Elena',
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80',
    ingredients: ['250g whole milk ricotta, drained', '100g Tipo 00 flour', '1 egg yolk', '50g grated Parmigiano-Reggiano', '4 tbsp unsalted butter', '12 fresh sage leaves'],
    instructions: ['Mix ricotta, egg yolk, parmesan, and flour into a soft dough.', 'Roll into ropes and cut into 1-inch pillows.', 'Boil in salted water for 2 minutes until they float.', 'Brown butter in a skillet with sage leaves, then toss gnocchi until golden.'],
    likes: ['u1', 'u2', 'u3'],
    comments: [{ _id: 'c1', userName: 'Arjun', rating: 5, text: 'Made this last night—the crispy sage makes all the difference!' }],
    isSample: true,
  },
  {
    _id: 'starter-2',
    title: 'Charred Honey Harissa Halloumi Bowl',
    description: 'Golden seared halloumi glazed in spicy floral honey over herbed couscous, roasted chickpeas, and whipped tahini.',
    category: 'Lunch',
    prepTimeMinutes: 20,
    authorName: 'Chef Marcus',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    ingredients: ['225g halloumi, sliced thick', '1 tbsp rose harissa paste', '1 tbsp wildflower honey', '1 cup pearl couscous', '1/2 cucumber, diced', '2 tbsp tahini + lemon juice'],
    instructions: ['Cook pearl couscous in vegetable broth until tender.', 'Sear halloumi slices in a dry non-stick pan for 2 minutes per side.', 'Brush with harissa-honey glaze during the last 30 seconds.', 'Assemble bowls with greens, couscous, halloumi, and lemon tahini drizzle.'],
    likes: ['u1', 'u2'],
    comments: [],
    isSample: true,
  },
  {
    _id: 'starter-3',
    title: 'Cardamom & Pistachio Olive Oil Cake',
    description: 'A moist, citrus-scented Mediterranean crumb cake finished with crushed Iranian pistachios and mascarpone cream.',
    category: 'Dessert',
    prepTimeMinutes: 45,
    authorName: 'Chef Sofia',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
    ingredients: ['180ml extra-virgin olive oil', '200g caster sugar', '3 large eggs', '220g all-purpose flour', '1 tsp freshly ground cardamom', 'Zest of 2 blood oranges', '50g crushed pistachios'],
    instructions: ['Whisk olive oil, sugar, eggs, and orange zest until pale and glossy.', 'Fold in flour, baking powder, salt, and ground cardamom.', 'Bake at 175°C (350°F) for 35–40 minutes until a toothpick comes out clean.', 'Cool completely and scatter with crushed pistachios.'],
    likes: ['u1', 'u2', 'u3', 'u4'],
    comments: [],
    isSample: true,
  },
];

// Helper to calculate average star rating (returns null if no reviews)
const getAverageRating = (comments) => {
  if (!comments || comments.length === 0) return null;
  const total = comments.reduce((sum, c) => sum + (Number(c.rating) || 5), 0);
  return (total / comments.length).toFixed(1);
};

export default function App() {
  const [dbRecipes, setDbRecipes] = useState([]);
  const [starterRecipes, setStarterRecipes] = useState(INITIAL_STARTERS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeRecipe, setActiveRecipe] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [isWakingServer, setIsWakingServer] = useState(true);

  // Chef Profile Page State
  const [profileChefName, setProfileChefName] = useState(null);
  const [profileTab, setProfileTab] = useState('published');

  // Fridge Matcher State
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [fridgeInput, setFridgeInput] = useState('');
  const [fridgeItems, setFridgeItems] = useState([]);

  // Comment & Newsletter state
  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState(5);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Auth State
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [showLoginPage, setShowLoginPage] = useState(false);

  useEffect(() => {
    fetchRecipes();
  }, [selectedCategory, search, fridgeItems]);

  const fetchRecipes = async () => {
    try {
      const res = await axios.get(API_URL, {
        params: {
          category: selectedCategory,
          search,
          ingredients: fridgeItems.length > 0 ? fridgeItems.join(',') : undefined,
        },
      });
      setDbRecipes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsWakingServer(false);
    }
  };

  // Start editing a recipe
  const handleStartEdit = (recipe, e) => {
    if (e) e.stopPropagation();
    setActiveRecipe(null);
    setProfileChefName(null);
    setEditingRecipe(recipe);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open a chef's profile page
  const openChefProfile = (chefName, e) => {
    if (e) e.stopPropagation();
    setActiveRecipe(null);
    setShowForm(false);
    setEditingRecipe(null);
    setProfileTab('published');
    setProfileChefName(chefName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fridge helper functions
  const addFridgeItem = (item) => {
    const clean = item.trim().toLowerCase();
    if (clean && !fridgeItems.includes(clean)) {
      setFridgeItems([...fridgeItems, clean]);
    }
    setFridgeInput('');
  };

  const removeFridgeItem = (itemToRemove) => {
    setFridgeItems(fridgeItems.filter((item) => item !== itemToRemove));
  };

  const getMatchedCount = (recipe) => {
    if (fridgeItems.length === 0) return 0;
    return fridgeItems.filter((fridgeIng) =>
      recipe.ingredients.some((recIng) => recIng.toLowerCase().includes(fridgeIng))
    ).length;
  };

  const isIngredientInFridge = (ingredientLine) => {
    if (fridgeItems.length === 0) return false;
    return fridgeItems.some((item) => ingredientLine.toLowerCase().includes(item));
  };

  // Filter starter recipes to match active filters + fridge items
  const filteredStarters = starterRecipes.filter((r) => {
    const matchesCat = selectedCategory === 'All' || r.category === selectedCategory;
    const matchesSearch = !search || r.title.toLowerCase().includes(search.toLowerCase());
    const matchesFridge = fridgeItems.length === 0 || getMatchedCount(r) > 0;
    return matchesCat && matchesSearch && matchesFridge;
  });

  // Sort by highest fridge match count when fridge mode is active
  const displayRecipes = [...dbRecipes, ...filteredStarters].sort((a, b) => {
    if (fridgeItems.length === 0) return 0;
    return getMatchedCount(b) - getMatchedCount(a);
  });

  const featuredRecipe = fridgeItems.length === 0 ? displayRecipes[0] : null;
  const gridRecipes = featuredRecipe ? displayRecipes.slice(1) : displayRecipes;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken('');
    setShowForm(false);
    setEditingRecipe(null);
    setProfileChefName(null);
  };

  const handleLike = async (recipe, e) => {
    if (e) e.stopPropagation();
    if (!user) {
      alert('Please log in to like recipes!');
      return;
    }

    if (recipe.isSample) {
      const alreadyLiked = recipe.likes.includes(user.id);
      const updatedLikes = alreadyLiked
        ? recipe.likes.filter((id) => id !== user.id)
        : [...recipe.likes, user.id];
      const updated = { ...recipe, likes: updatedLikes };
      setStarterRecipes(starterRecipes.map((r) => (r._id === recipe._id ? updated : r)));
      if (activeRecipe?._id === recipe._id) setActiveRecipe(updated);
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/${recipe._id}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDbRecipes(dbRecipes.map((r) => (r._id === recipe._id ? res.data : r)));
      if (activeRecipe?._id === recipe._id) setActiveRecipe(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to leave a review!');
      return;
    }
    if (!commentText.trim()) return;

    if (activeRecipe.isSample) {
      const newComment = {
        _id: Date.now().toString(),
        userName: user.name,
        rating: Number(commentRating),
        text: commentText.trim(),
      };
      const updated = { ...activeRecipe, comments: [newComment, ...(activeRecipe.comments || [])] };
      setStarterRecipes(starterRecipes.map((r) => (r._id === activeRecipe._id ? updated : r)));
      setActiveRecipe(updated);
      setCommentText('');
      setCommentRating(5);
      return;
    }

    try {
      const res = await axios.post(
        `${API_URL}/${activeRecipe._id}/comments`,
        { text: commentText, rating: commentRating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDbRecipes(dbRecipes.map((r) => (r._id === activeRecipe._id ? res.data : r)));
      setActiveRecipe(res.data);
      setCommentText('');
      setCommentRating(5);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Remove this recipe from the journal?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDbRecipes(dbRecipes.filter((r) => r._id !== id));
      if (activeRecipe?._id === id) setActiveRecipe(null);
    } catch (err) {
      alert('Please log in to delete recipes.');
    }
  };

  const isLikedByUser = (recipe) => user && recipe.likes?.includes(user.id);

  const isRecipeOwner = (recipe) => {
    if (!user || recipe.isSample) return false;
    if (recipe.authorId && recipe.authorId === user.id) return true;
    if (recipe.author && (recipe.author === user.id || recipe.author._id === user.id)) return true;
    return recipe.authorName?.toLowerCase() === user.name?.toLowerCase();
  };

  if (showLoginPage) {
    return (
      <LoginPage
        onLoginSuccess={(loggedInUser, newToken) => {
          setUser(loggedInUser);
          setToken(newToken);
          setShowLoginPage(false);
        }}
        onBack={() => setShowLoginPage(false)}
      />
    );
  }

  // Compute data for Chef Profile Page when active
  const allCombinedRecipes = [...dbRecipes, ...starterRecipes];
  const isViewingOwnProfile = user && profileChefName?.toLowerCase() === user.name?.toLowerCase();
  const chefPublishedRecipes = profileChefName
    ? allCombinedRecipes.filter((r) => (r.authorName || 'Resident Chef').toLowerCase() === profileChefName.toLowerCase())
    : [];
  const chefSavedRecipes = isViewingOwnProfile
    ? allCombinedRecipes.filter((r) => r.likes?.includes(user.id))
    : [];
  const totalLikesReceived = chefPublishedRecipes.reduce((sum, r) => sum + (r.likes?.length || 0), 0);

  return (
    <div className="app-shell">
      <nav className="navbar">
        <div className="nav-inner">
          <div
            className="brand"
            onClick={() => {
              setProfileChefName(null);
              setSelectedCategory('All');
              setSearch('');
              setFridgeItems([]);
            }}
          >
            <span className="brand-dot">●</span> The Daily Crumb
          </div>
          <div className="nav-actions">
            {user ? (
              <>
                <span
                  className="chef-badge"
                  style={{ cursor: 'pointer' }}
                  title="View your Chef Profile"
                  onClick={() => openChefProfile(user.name)}
                >
                  Chef {user.name}
                </span>
                <button
                  className="btn-primary"
                  onClick={() => {
                    setProfileChefName(null);
                    if (showForm) {
                      setShowForm(false);
                      setEditingRecipe(null);
                    } else {
                      setEditingRecipe(null);
                      setShowForm(true);
                    }
                  }}
                >
                  {showForm ? '✕ Close Editor' : '+ Publish Recipe'}
                </button>
                <button className="btn-ghost" onClick={handleLogout}>Sign Out</button>
              </>
            ) : (
              <button className="btn-primary" onClick={() => setShowLoginPage(true)}>
                Chef Login
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Server Cold-Start Banner (Render Free Tier) */}
      {isWakingServer && (
        <div
          style={{
            background: '#fef3c7',
            color: '#92400e',
            textAlign: 'center',
            padding: '10px 16px',
            fontSize: '0.88rem',
            borderBottom: '1px solid #fde68a',
          }}
        >
          ⏳ Warming up the kitchen server & loading community recipes (may take ~30s on first visit)...
        </div>
      )}

      {/* CHEF PROFILE PAGE VIEW */}
      {profileChefName ? (
        <main className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
          <button
            className="btn-ghost"
            onClick={() => setProfileChefName(null)}
            style={{ marginBottom: '1.25rem' }}
          >
            ← Back to All Recipes
          </button>

          <section
            style={{
              background: '#fff',
              border: '1px solid #e8e2d9',
              borderRadius: '16px',
              padding: '2rem',
              marginBottom: '2rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  background: '#1c1917',
                  color: '#faf8f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.6rem',
                  fontWeight: '700',
                }}
              >
                {profileChefName.replace(/^Chef\s+/i, '').charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="hero-kicker">RESIDENT CONTRIBUTOR</span>
                <h2 style={{ margin: '0.25rem 0' }}>
                  {profileChefName.startsWith('Chef ') ? profileChefName : `Chef ${profileChefName}`}
                </h2>
                <p style={{ margin: 0, color: '#57534e' }}>
                  {isViewingOwnProfile
                    ? 'Your personal kitchen portfolio, published dishes, and saved favorites.'
                    : `Explore recipes and kitchen notes shared by ${profileChefName}.`}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{chefPublishedRecipes.length}</div>
                <div style={{ fontSize: '0.8rem', color: '#78716c', textTransform: 'uppercase' }}>Recipes</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{totalLikesReceived}</div>
                <div style={{ fontSize: '0.8rem', color: '#78716c', textTransform: 'uppercase' }}>Likes</div>
              </div>
              {isViewingOwnProfile && (
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{chefSavedRecipes.length}</div>
                  <div style={{ fontSize: '0.8rem', color: '#78716c', textTransform: 'uppercase' }}>Saved</div>
                </div>
              )}
            </div>
          </section>

          <div className="section-header">
            <div className="filter-bar">
              <button
                className={`pill ${profileTab === 'published' ? 'active' : ''}`}
                onClick={() => setProfileTab('published')}
              >
                Published Recipes ({chefPublishedRecipes.length})
              </button>
              {isViewingOwnProfile && (
                <button
                  className={`pill ${profileTab === 'saved' ? 'active' : ''}`}
                  onClick={() => setProfileTab('saved')}
                >
                  ♥ Saved / Liked ({chefSavedRecipes.length})
                </button>
              )}
            </div>
            {isViewingOwnProfile && (
              <button
                className="btn-primary"
                onClick={() => {
                  setProfileChefName(null);
                  setEditingRecipe(null);
                  setShowForm(true);
                }}
              >
                + New Recipe
              </button>
            )}
          </div>

          {(() => {
            const listToShow = profileTab === 'saved' ? chefSavedRecipes : chefPublishedRecipes;
            if (listToShow.length === 0) {
              return (
                <div className="empty-state">
                  <h3>{profileTab === 'saved' ? 'No saved recipes yet' : 'No published recipes yet'}</h3>
                  <p>
                    {profileTab === 'saved'
                      ? 'Tap the heart icon on any recipe to save it to your profile.'
                      : 'Click "+ New Recipe" to share your first dish with the community!'}
                  </p>
                </div>
              );
            }
            return (
              <div className="recipe-grid">
                {listToShow.map((recipe) => {
                  const avgRating = getAverageRating(recipe.comments);
                  return (
                    <article
                      key={recipe._id}
                      className="recipe-card"
                      onClick={() => setActiveRecipe(recipe)}
                    >
                      <div className="img-wrapper">
                        <img src={recipe.imageUrl} alt={recipe.title} className="recipe-img" />
                        <span className="category-badge">{recipe.category}</span>
                        <span className="time-badge">⏱ {recipe.prepTimeMinutes}m</span>
                      </div>
                      <div className="recipe-body">
                        <p className="author-tag">By {recipe.authorName || 'Resident Chef'}</p>
                        <h2>{recipe.title}</h2>
                        <p className="recipe-desc">{recipe.description}</p>
                        <div className="card-footer">
                          <div className="social-actions">
                            <button
                              className={`like-pill ${isLikedByUser(recipe) ? 'liked' : ''}`}
                              onClick={(e) => handleLike(recipe, e)}
                            >
                              {isLikedByUser(recipe) ? '♥' : '♡'} {recipe.likes?.length || 0}
                            </button>
                            <span className="comment-count">💬 {recipe.comments?.length || 0}</span>
                            {avgRating && (
                              <span className="comment-count" style={{ color: '#d97706', fontWeight: '600' }}>
                                ★ {avgRating}
                              </span>
                            )}
                          </div>
                          {isRecipeOwner(recipe) ? (
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                className="btn-ghost"
                                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                onClick={(e) => handleStartEdit(recipe, e)}
                              >
                                Edit
                              </button>
                              <button className="btn-delete" onClick={(e) => handleDelete(recipe._id, e)}>
                                Delete
                              </button>
                            </div>
                          ) : (
                            <span className="read-link">Recipe →</span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })()}
        </main>
      ) : (
        /* MAIN HOME FEED VIEW */
        <>
          <section className="hero">
            <span className="hero-kicker">ISSUE NO. 01 • ARTISAN KITCHEN JOURNAL</span>
            <h1>Crafted for the love of slow cooking & bold flavors.</h1>
            <p>Discover curated home recipes, seasonal ingredients, and stories from our kitchen table.</p>

            <div className="hero-controls">
              <div className="hero-search-wrapper">
                <span className="search-icon">⌕</span>
                <input
                  type="text"
                  className="hero-search"
                  placeholder="Search by dish name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                className={`fridge-toggle-btn ${fridgeOpen || fridgeItems.length > 0 ? 'active' : ''}`}
                onClick={() => setFridgeOpen(!fridgeOpen)}
              >
                🧊 What's in My Fridge? {fridgeItems.length > 0 && `(${fridgeItems.length})`}
              </button>
            </div>

            {fridgeOpen && (
              <div className="fridge-panel">
                <div className="fridge-header">
                  <strong>Add ingredients you already have on hand:</strong>
                  {fridgeItems.length > 0 && (
                    <button className="clear-fridge" onClick={() => setFridgeItems([])}>
                      Clear All
                    </button>
                  )}
                </div>

                <form
                  className="fridge-input-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addFridgeItem(fridgeInput);
                  }}
                >
                  <input
                    type="text"
                    placeholder="Type an ingredient (e.g., garlic, butter, eggs) & press Enter..."
                    value={fridgeInput}
                    onChange={(e) => setFridgeInput(e.target.value)}
                  />
                  <button type="submit" className="btn-primary">Add</button>
                </form>

                <div className="staples-row">
                  <span>Quick add:</span>
                  {QUICK_STAPLES.map((staple) => (
                    <button
                      key={staple}
                      type="button"
                      className={`staple-btn ${fridgeItems.includes(staple) ? 'selected' : ''}`}
                      onClick={() =>
                        fridgeItems.includes(staple) ? removeFridgeItem(staple) : addFridgeItem(staple)
                      }
                    >
                      {fridgeItems.includes(staple) ? `✓ ${staple}` : `+ ${staple}`}
                    </button>
                  ))}
                </div>

                {fridgeItems.length > 0 && (
                  <div className="fridge-chips">
                    {fridgeItems.map((item) => (
                      <span key={item} className="fridge-chip">
                        {item}
                        <button onClick={() => removeFridgeItem(item)}>✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <main className="container">
            {showForm && user && (
              <RecipeForm
                token={token}
                editingRecipe={editingRecipe}
                onCancelEdit={() => {
                  setEditingRecipe(null);
                  setShowForm(false);
                }}
                onRecipeAdded={(newRecipe) => {
                  setDbRecipes([newRecipe, ...dbRecipes]);
                  setShowForm(false);
                }}
                onRecipeUpdated={(updatedRecipe) => {
                  setDbRecipes(dbRecipes.map((r) => (r._id === updatedRecipe._id ? updatedRecipe : r)));
                  setEditingRecipe(null);
                  setShowForm(false);
                }}
              />
            )}

            {/* Featured Recipe Spotlight */}
            {featuredRecipe && !showForm && (
              <section className="featured-card" onClick={() => setActiveRecipe(featuredRecipe)}>
                <div className="featured-img-wrap">
                  <img src={featuredRecipe.imageUrl} alt={featuredRecipe.title} />
                  <span className="spotlight-tag">★ EDITOR'S SPOTLIGHT</span>
                </div>
                <div className="featured-body">
                  <div className="featured-meta">
                    <span>{featuredRecipe.category}</span>
                    <span>•</span>
                    <span>⏱ {featuredRecipe.prepTimeMinutes} mins</span>
                    <span>•</span>
                    <span
                      style={{ cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={(e) => openChefProfile(featuredRecipe.authorName || 'Resident Chef', e)}
                    >
                      By {featuredRecipe.authorName || 'Resident Chef'}
                    </span>
                  </div>
                  <h2>{featuredRecipe.title}</h2>
                  <p>{featuredRecipe.description}</p>
                  <div className="featured-cta">
                    <button className="btn-primary">Cook This Dish →</button>
                    <button
                      className={`like-pill ${isLikedByUser(featuredRecipe) ? 'liked' : ''}`}
                      onClick={(e) => handleLike(featuredRecipe, e)}
                    >
                      {isLikedByUser(featuredRecipe) ? '♥' : '♡'} {featuredRecipe.likes?.length || 0}
                    </button>
                    <span className="comment-count">💬 {featuredRecipe.comments?.length || 0}</span>
                    {getAverageRating(featuredRecipe.comments) && (
                      <span className="comment-count" style={{ color: '#d97706', fontWeight: '600' }}>
                        ★ {getAverageRating(featuredRecipe.comments)}
                      </span>
                    )}
                  </div>
                </div>
              </section>
            )}

            <div className="section-header">
              <h3>
                {fridgeItems.length > 0
                  ? `Matching Recipes (${displayRecipes.length})`
                  : 'Latest From The Kitchen'}
              </h3>
              <div className="filter-bar">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`pill ${selectedCategory === cat ? 'active' : ''}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {displayRecipes.length === 0 ? (
              <div className="empty-state">
                <h3>No recipes match those fridge ingredients yet</h3>
                <p>Try removing an ingredient filter or publish a new recipe using what you have!</p>
              </div>
            ) : (
              <div className="recipe-grid">
                {(gridRecipes.length > 0 ? gridRecipes : displayRecipes).map((recipe) => {
                  const matchedCount = getMatchedCount(recipe);
                  const avgRating = getAverageRating(recipe.comments);
                  return (
                    <article
                      key={recipe._id}
                      className="recipe-card"
                      onClick={() => setActiveRecipe(recipe)}
                    >
                      <div className="img-wrapper">
                        <img src={recipe.imageUrl} alt={recipe.title} className="recipe-img" />
                        <span className="category-badge">{recipe.category}</span>
                        {fridgeItems.length > 0 && matchedCount > 0 && (
                          <span className="match-badge">
                            ✓ {matchedCount}/{fridgeItems.length} in fridge
                          </span>
                        )}
                        <span className="time-badge">⏱ {recipe.prepTimeMinutes}m</span>
                      </div>

                      <div className="recipe-body">
                        <p
                          className="author-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={(e) => openChefProfile(recipe.authorName || 'Resident Chef', e)}
                        >
                          By {recipe.authorName || 'Resident Chef'}
                        </p>
                        <h2>{recipe.title}</h2>
                        <p className="recipe-desc">{recipe.description}</p>

                        <div className="card-footer">
                          <div className="social-actions">
                            <button
                              className={`like-pill ${isLikedByUser(recipe) ? 'liked' : ''}`}
                              onClick={(e) => handleLike(recipe, e)}
                            >
                              {isLikedByUser(recipe) ? '♥' : '♡'} {recipe.likes?.length || 0}
                            </button>
                            <span className="comment-count">💬 {recipe.comments?.length || 0}</span>
                            {avgRating && (
                              <span className="comment-count" style={{ color: '#d97706', fontWeight: '600' }}>
                                ★ {avgRating}
                              </span>
                            )}
                          </div>

                          {isRecipeOwner(recipe) ? (
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                className="btn-ghost"
                                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                onClick={(e) => handleStartEdit(recipe, e)}
                              >
                                Edit
                              </button>
                              <button className="btn-delete" onClick={(e) => handleDelete(recipe._id, e)}>
                                Delete
                              </button>
                            </div>
                          ) : (
                            <span className="read-link">Recipe →</span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <section className="editorial-banner">
              <div className="editorial-text">
                <span className="hero-kicker">WEEKLY DISPATCH</span>
                <h3>Get Sunday dinner inspiration straight to your inbox.</h3>
                <p>One tested recipe, seasonal market notes, and pantry tips every Friday morning.</p>
              </div>
              {subscribed ? (
                <div className="subscribed-msg">✓ You're on the list! Check your inbox this Friday.</div>
              ) : (
                <form
                  className="newsletter-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail) setSubscribed(true);
                  }}
                >
                  <input
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  <button type="submit" className="btn-primary">Subscribe</button>
                </form>
              )}
            </section>
          </main>
        </>
      )}

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="brand"><span className="brand-dot">●</span> The Daily Crumb</div>
          <p>Made with MERN Stack • Fresh recipes daily.</p>
        </div>
      </footer>

      {/* Recipe Modal */}
      {activeRecipe && (
        <div className="modal-backdrop" onClick={() => setActiveRecipe(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveRecipe(null)}>✕</button>
            <img src={activeRecipe.imageUrl} alt={activeRecipe.title} className="modal-hero-img" />

            <div className="modal-content">
              <div className="modal-top-bar">
                <div className="modal-tags">
                  <span className="category-badge static">{activeRecipe.category}</span>
                  <span>⏱ {activeRecipe.prepTimeMinutes} mins prep</span>
                  <span
                    style={{ cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={(e) => openChefProfile(activeRecipe.authorName || 'Resident Chef', e)}
                  >
                    • By {activeRecipe.authorName || 'Resident Chef'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {isRecipeOwner(activeRecipe) && (
                    <button
                      className="btn-ghost"
                      onClick={(e) => handleStartEdit(activeRecipe, e)}
                    >
                      ✎ Edit Recipe
                    </button>
                  )}
                  <button
                    className={`like-pill ${isLikedByUser(activeRecipe) ? 'liked' : ''}`}
                    onClick={(e) => handleLike(activeRecipe, e)}
                  >
                    {isLikedByUser(activeRecipe) ? '♥ Liked' : '♡ Like'} ({activeRecipe.likes?.length || 0})
                  </button>
                </div>
              </div>

              <h2>{activeRecipe.title}</h2>
              <p className="modal-desc">{activeRecipe.description}</p>

              <div className="modal-columns">
                <div className="ingredients-box">
                  <h4>Ingredients</h4>
                  <ul>
                    {activeRecipe.ingredients.map((item, idx) => (
                      <li
                        key={idx}
                        className={isIngredientInFridge(item) ? 'ing-matched' : ''}
                      >
                        {item} {isIngredientInFridge(item) && <span className="in-fridge-tag">✓ in fridge</span>}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="instructions-box">
                  <h4>Preparation</h4>
                  <ol>
                    {activeRecipe.instructions.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="comments-section">
                <h4>Reader Reviews ({activeRecipe.comments?.length || 0})</h4>

                {user ? (
                  <form className="comment-form" onSubmit={handleAddComment}>
                    <div className="comment-form-row">
                      <select
                        value={commentRating}
                        onChange={(e) => setCommentRating(e.target.value)}
                      >
                        <option value="5">★★★★★ (5/5)</option>
                        <option value="4">★★★★☆ (4/5)</option>
                        <option value="3">★★★☆☆ (3/5)</option>
                        <option value="2">★★☆☆☆ (2/5)</option>
                        <option value="1">★☆☆☆☆ (1/5)</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Share how this dish turned out..."
                        required
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                      />
                      <button type="submit" className="btn-primary">Post</button>
                    </div>
                  </form>
                ) : (
                  <p className="login-prompt">
                    <span onClick={() => { setActiveRecipe(null); setShowLoginPage(true); }}>
                      Log in
                    </span>{' '}
                    to leave a star rating or comment.
                  </p>
                )}

                <div className="comment-list">
                  {(!activeRecipe.comments || activeRecipe.comments.length === 0) ? (
                    <p className="no-comments">No reviews yet. Be the first to try this recipe!</p>
                  ) : (
                    activeRecipe.comments.map((c, idx) => (
                      <div key={c._id || idx} className="comment-item">
                        <div className="comment-header">
                          <strong>{c.userName}</strong>
                          <span className="stars">{'★'.repeat(c.rating || 5)}</span>
                        </div>
                        <p>{c.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}