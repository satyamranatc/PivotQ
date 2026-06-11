# PivotQ - AI Career Repositioning & Roadmap Planner

PivotQ is a production-ready, full-stack **MERN (MongoDB, Express, React, Node.js)** application that analyzes user skills, interests, and reasoning aptitude to recommend custom career paths. It provides a visual analytics control panel, a task-based progression roadmap, and curated documentation links to guide early-stage professionals.

Integrated with the **OpenRouter API** (defaulting to `google/gemini-2.5-flash`), the system generates personalized blueprints while utilizing robust local heuristic fallbacks when API keys are not supplied.

---

## 🧭 Key Features
*   **Visual Assessment Wizard**: Self-evaluate technical skills (coding, design, logic, communication, management) using interactive slider controls.
*   **Logical Aptitude Testing**: A built-in, 10-question logical reasoning test with real-time scoring.
*   **Dynamic Repositioning Dashboard**: Features Recharts radar/bar grids to plot competency metrics, a circular SVG completion tracker, and custom career fit lists.
*   **Interactive Phase Timelines**: Dynamic timeline nodes displaying progress. Users can toggle tasks completed to update database progress instantly.
*   **Curated Learning Assets**: Styled list cards containing high-quality videos, books, courses, and official documentation links.
*   **Production-Grade Security**: Helmet security headers, Express rate limits, NoSQL injection sanitizers, JWT tokens, and bcrypt encryption.

---

## 🛠️ Tech Stack & Architecture

### Frontend (client/)
*   **Vite + React.js** (Single Page App)
*   **Tailwind CSS v4** (CSS-first engine and native Vite HMR plugins)
*   **Recharts** (Interactive SVG analytics)
*   **Lucide React** (Vector icons)

### Backend (server/)
*   **Node.js & Express.js** (REST API)
*   **Mongoose & MongoDB** (NoSQL Data Models)
*   **JSON Web Tokens (JWT)** (Session security)
*   **Axios** (OpenRouter API client)

---

## 📂 Project Structure

```
Ai Guide/
├── package.json               # Root scripts (starts dev / runs build concurrently)
├── .gitignore                 # Version control boundary rules
├── README.md                  # Project documentation (this file)
├── client/                    # React frontend application
│   ├── package.json
│   ├── vite.config.js         # Tailwind v4 plugin and API proxy configurations
│   ├── index.html             # HTML5 entry point + Google fonts preconnects + CSS preloader
│   └── src/
│       ├── main.jsx
│       ├── index.css          # Tailwind CSS v4 variables & glassmorphic custom rules
│       ├── App.jsx            # Routing hub + Auth Context Provider
│       └── components/
│           ├── Login.jsx      # Auth login interface
│           ├── Register.jsx   # Account registration page
│           ├── Assessment.jsx # Skills sliders, interests, and 10 MCQs aptitude test
│           ├── Dashboard.jsx  # Recharts visualizations & next actions list
│           └── RoadmapView.jsx# Milestones vertical timeline & learning assets
└── server/                    # Node.js Express backend API
    ├── package.json
    ├── server.js              # Server boot, security middlewares, and production SPA mapping
    ├── config/
    │   └── db.js              # Mongoose MongoDB connection config
    ├── middleware/
    │   └── auth.js            # JWT verification route protection middleware
    ├── models/
    │   ├── User.js            # Credentials schema (bcrypt pre-save hook)
    │   ├── Assessment.js      # User skills ratings and aptitude scores
    │   └── Roadmap.js         # Milestones, tasks, and resource schemas
    └── routes/
        ├── auth.js            # Register, login, and token session validation
        ├── assessment.js      # Submitting and fetching user scores
        └── ai.js              # OpenRouter query engine and local heuristic generators
```

---

## 🚀 Getting Started

### 1. Prerequisites
*   Make sure you have **Node.js** (v18 or higher) and **npm** installed.
*   Ensure **MongoDB** is running locally (default: `mongodb://127.0.0.1:27017/aiguide`) or prepare a MongoDB Atlas connection string.

### 2. Environment Configuration
Create a `.env` file in the **server/** directory (you can copy values from **[server/.env.example](file:///Users/maitryee/Desktop/Ai%2520Guide/server/.env.example)**):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/aiguide  # Or your MongoDB Atlas URI
JWT_SECRET=your_super_secret_jwt_key
OPENROUTER_API_KEY=your_openrouter_api_key   # Optional (falls back to local generators if blank)
OPENROUTER_MODEL=google/gemini-2.5-flash
NODE_ENV=development
```

### 3. Local Development Mode
From the root directory, start both the React dev server and the Express backend concurrently:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser. The API routes will proxy automatically to port `5000`.

---

## 📦 Production & Deployment

The server is built to compile and serve the frontend as a single integrated application in production:

### 1. Build and Run Production Locally
```bash
# 1. Compile client assets and install all packages
npm run build

# 2. Change server environment to production in server/.env
NODE_ENV=production

# 3. Boot combined server
npm start
```
Open [http://localhost:5000](http://localhost:5000) in your browser.

### 2. Cloud Deployment (Render / Heroku)
To deploy this project to Render as a **Web Service**:
1.  Connect your Git repository.
2.  Set the following properties:
    *   **Build Command**: `npm run build`
    *   **Start Command**: `npm start`
3.  Add your Environment Variables in the cloud dashboard settings (`MONGO_URI`, `JWT_SECRET`, `OPENROUTER_API_KEY`, `NODE_ENV=production`).

---

## 🔒 Security Specifications
*   `Helmet`: Protects the server against common web vulnerabilities by configuring HTTP headers.
*   `Express Rate Limiter`: Restricts repeated requests to authentication endpoints to prevent brute-force attacks.
*   `Mongo Sanitize`: Prevents operator injection attacks on database parameters.
*   `JSON Web Token`: Protects user session keys and API access.
