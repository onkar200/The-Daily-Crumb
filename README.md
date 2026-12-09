# 🥖 The Daily Crumb

A full-stack MERN culinary journal and recipe discovery platform designed with a modern, editorial magazine aesthetic. Home chefs can publish recipes, filter dishes by category or available pantry ingredients, and engage with the community through likes and star-rated reviews.

🔗 **Live Demo:** [View Live App on Vercel](https://the-daily-crumb-psi.vercel.app/)  
⚙️ **Live API:** `https://the-daily-crumb.onrender.com/api/recipes`

---

## ✨ Features

- **Chef Authentication & Authorization:** Secure JWT-based registration and login (`bcrypt` password hashing) with protected routes for publishing and deleting recipes.
- **🧊 "What's in My Fridge?" Ingredient Matcher:** Add ingredients you already have on hand (or pick from quick pantry staples) to dynamically filter recipes using MongoDB regex queries, rank dishes by match count, and highlight available ingredients inside the recipe view.
- **Editorial Culinary UI:** Responsive magazine-inspired layout featuring an **Editor's Spotlight** showcase, category filter pills, search bar, and clean modal recipe cards.
- **Social Engagement:** Persistent recipe likes/bookmarks and a 5-star reader review and comment system stored in MongoDB Atlas.

---

## 🛠️ Tech Stack

- **Frontend:** React (Vite), Axios, Custom Editorial CSS (`Playfair Display` & `Plus Jakarta Sans`)
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), Bcryptjs
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Cloud DB)

---

## 📁 Project Structure

```text
The-Daily-Crumb/
├── backend/
│   ├── middleware/       # JWT authentication middleware
│   ├── models/           # Mongoose schemas (User, Recipe)
│   ├── routes/           # Express API routes (auth, recipes, likes, comments)
│   └── server.js         # Entry point & MongoDB connection
└── frontend/
    ├── src/
    │   ├── components/   # RecipeForm & LoginPage components
    │   ├── App.jsx       # Main editorial UI, Fridge Matcher & Recipe Modal
    │   └── App.css       # Custom culinary magazine styling
    └── package.json



🚀 Running Locally

1.Clone the repository
git clone [https://github.com/onkar200/The-Daily-Crumb.git](https://github.com/onkar200/The-Daily-Crumb.git)
cd The-Daily-Crumb

2.Setup the Backend
cd backend
npm install

*Create a .env file inside backend/:
Code snippet
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

*Start the server:
npm run dev

3.Setup the Frontend
cd ../frontend
npm install
npm run dev


Open http://localhost:5173 in your browser.
