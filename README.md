# Sweet Bites – Dessert Recipes Website

## 1. Project Overview

Sweet Bites is a full-stack dessert recipe website that allows users to explore dessert recipes, search and filter recipes, create personal accounts, and manage their own recipes.

The application was developed as an extension of Milestone 1 into a full-stack MERN application for Milestone 2.

## 2. Technologies Used

**Frontend:**
- React.js
- JavaScript
- HTML5
- CSS3

**Backend:**
- Node.js
- Express.js
- REST API

**Database:**
- MongoDB Atlas
- Mongoose

**Authentication and Security:**
- Session-based authentication
- HTTP cookies
- Password hashing

**Deployment and Collaboration:**
- GitHub
- Render

## 3. Main Features

- User registration and login.
- User logout and session management.
- Displaying dessert recipes retrieved from MongoDB through the API.
- Creating new recipes.
- Editing and deleting personal recipes.
- Server-side authorization to protect users' recipes.
- Searching and filtering recipes.
- Sorting recipes.
- Responsive user interface for desktop and mobile devices.

## 4. Project Structure

The project contains two main parts:

- **Frontend:** React application located in the root `src` directory.
- **Backend:** Express application located in the `server` directory, containing models, routes, middleware, and scripts.

## 5. Local Setup Instructions

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Git

### Frontend Setup

1. Clone the repository.
2. Open the project directory.
3. Install dependencies:

   `npm install`

4. Create a `.env` file in the project root and configure:

   `VITE_API_URL=http://localhost:5000/api`

5. Start the frontend:

   `npm run dev`

### Backend Setup

1. Open a terminal inside the `server` directory.
2. Install dependencies:

   `npm install`

3. Create a `.env` file inside the `server` directory and configure the following variables:

   - `MONGODB_URI`
   - `MONGODB_DB`
   - `PORT`
   - `SESSION_SECRET`
   - `CLIENT_ORIGINS`

4. Add your own MongoDB connection string and a secure session secret.
5. Start the backend:

   `npm run dev`

The backend runs on port 5000 by default.

**Important:** Never upload `.env` files, database credentials, or session secrets to GitHub.

## 6. Deployed Application

- **Frontend:** https://sweet-frontend-97tt.onrender.com
- **Backend API:** https://sweet-bites-api.onrender.com/api
- **GitHub Repository:** https://github.com/daniaabdalhady-droid/my-project

## 7. Team Contributions

### Dania Omar Abd Alhady

- Developed the Home page and recipe display functionality.
- Independently implemented category filtering.
- Worked on Search and Sort functionality with AI assistance.
- Contributed to Milestone 2 code development and file modifications.
- Handled MongoDB Atlas setup, database configuration, React integration, backend setup, and Render deployment.
- Participated in testing and verifying the deployed application.

### Doha Ahmad Ababneh

- Developed the Login, Registration, and About Us pages in Milestone 1.
- Participated in Milestone 2 development through the assigned code modifications.
- Independently tested the deployed application using her own account.
- Verified the application's functionality.

Both team members contributed to the development and completion of the project.

## 8. AI Assistance

AI assistance was used during development for selected styling, implementation guidance, debugging, and technical explanations. Further details are documented in `AI-USE.md`.
