# 🥐 The Daily Crumb — Full-Stack Culinary Journal

A full-stack MERN (MongoDB, Express.js, React, Node.js) recipe publishing and discovery platform featuring JWT authentication, author-restricted CRUD operations, client-side image compression, chef portfolio profiles, and an interactive **"What's in My Fridge?"** ingredient-matching engine.

🌐 **Live Demo:** [the-daily-crumb-psi.vercel.app](https://the-daily-crumb-psi.vercel.app)  
⚙️ **Backend API:** [the-daily-crumb.onrender.com](https://the-daily-crumb.onrender.com)

---

## ✨ Key Features

- **Chef Authentication & Role-Based Ownership:** Secure JWT registration and login with bcrypt password hashing, restricting recipe editing (`PUT`) and deletion (`DELETE`) strictly to the original creator.
- **Chef Profile Portfolios:** Dedicated contributor profile views displaying published recipes, total likes received, and a personal saved/liked recipes tab.
- **Device Image Upload & Compression:** Built-in HTML5 `<canvas>` client-side resizing and JPEG compression to optimize payload sizes and MongoDB Atlas storage alongside external image URL support.
- **"What's in My Fridge?" Ingredient Matcher:** Filter and rank recipes dynamically by available pantry ingredients using case-insensitive MongoDB regex queries with match-count badges and highlighted ingredients.
- **Social Reviews & Ratings:** Real-time recipe likes, 1–5 star ratings, average rating badges on recipe cards, and reader comments.
- **Resilient Cloud UX:** Cold-start server status banner for free-tier hosting, category filtering, and live title search.

---

## 🛠️ Tech Stack

- **Frontend:** React (Vite), Axios, Custom Editorial CSS
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, CORS
- **Database:** MongoDB Atlas & Mongoose ODM
- **Deployment:** Vercel (Frontend) & Render (Backend API)

---

Method,Endpoint,Access,Description
POST,/api/auth/register,Public,Register a new chef account
POST,/api/auth/login,Public,Authenticate chef and issue JWT
GET,/api/recipes,Public,"Fetch recipes (supports category, search, ingredients)"
POST,/api/recipes,Private,Publish a new recipe
PUT,/api/recipes/:id,Owner,Edit an existing recipe
DELETE,/api/recipes/:id,Owner,Delete a recipe
POST,/api/recipes/:id/like,Private,Toggle like on a recipe
POST,/api/recipes/:id/comments,Private,Post a 1–5 star rating and review

## 🚀 Local Setup & Installation

# 1. Clone the repository
git clone https://github.com/onkar200/The-Daily-Crumb.git
cd The-Daily-Crumb

# 2. Setup & Start Backend (Terminal 1)
cd backend
npm install
# Create a .env file with: PORT=5000, MONGO_URI=your_uri, JWT_SECRET=your_secret
node server.js

# 3. Setup & Start Frontend (Terminal 2)
cd frontend
npm install
# Create a .env file with: VITE_API_URL=http://localhost:5000
npm run dev
