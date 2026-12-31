# James Trapp Movie Articles
[Click to Navigate to Deployed Project](https://jamie-trapp-movie-articles.up.railway.app/)

## About this project

**James Trapp Movie Articles** is a comprehensive platform for movie reviews, ratings, and film analysis. Users can browse detailed movie reviews, rate films, read in-depth articles about cinema, and discover new movies through an intuitive search interface.

## Running locally

From the repo root, in WSL or another bash environment:

```bash
./scripts/bootstrap.sh
./scripts/start.sh
```

`bootstrap.sh` creates a local `.venv`, installs `requirements.txt` and `requirements-dev.txt`, installs frontend packages, and sets up pre-commit. `start.sh` then starts the Flask API on port 5555 and the Vite frontend on port 5173. Open [http://localhost:5173](http://localhost:5173). Press Ctrl+C to stop both servers.

Other scripts:

- `./scripts/start-api.sh` — Flask only
- `./scripts/build-frontend.sh` — production frontend build
- `./scripts/start-production.sh` — build the frontend and start Gunicorn

## Demo

See this gif for an example of how the app works.

![demo](https://raw.githubusercontent.com/jtrapp18/jamie-trapp-movie-articles/refs/heads/main/client/public/images/movie-articles-demo.gif)

## Features

- **Movie Reviews**: Comprehensive movie reviews with detailed analysis and ratings
- **Star Ratings**: Interactive star rating system for user feedback
- **Movie Search**: Advanced search functionality to find movies by title, genre, or other criteria
- **Article System**: In-depth articles about film analysis, cinema history, and movie culture
- **Directors**: Director pages with biographies, filmographies, and related lists
- **Curated Lists**: Ordered lists of movies or directors, including lists attached to a director
- **User Authentication**: Secure login system for personalized experiences
- **Responsive Design**: Mobile-friendly interface that works on all devices
- **SEO Optimized**: Proper meta tags and structured data for search engine visibility
- **Rich Text Editor**: Advanced text editing capabilities for articles and reviews

## Technical Details

- **Full-Stack Development**: Built with React on the frontend and Flask on the backend for a modern, responsive user experience.
- **Full CRUD Actions**: Supports Create, Read, Update, and Delete functionality for movies, reviews, articles, directors, lists, and users.
- **RESTful API**: Flask-based backend providing structured API endpoints for seamless communication with the React frontend.
- **SQLAlchemy ORM**: Manages database interactions efficiently with full support for relational data.
- **Secure Authentication**: Uses Flask sessions and bcrypt password hashing for login and account management.
- **Docker Deployment**: The project is containerized for easy deployment using Docker.
- **Cloud Hosting**: Deployed on Railway for scalability and efficient management.
- **State Management**: Uses React Context API to handle global application state.

## File Structure

### Scripts

- **`scripts/bootstrap.sh`** - Creates `.venv`, installs app and dev requirements, frontend packages, and pre-commit hooks.
- **`scripts/start.sh`** - Starts the Flask API and Vite frontend for local development.
- **`scripts/start-api.sh`** - Starts only the Flask API.
- **`scripts/build-frontend.sh`** - Builds the React frontend for production.
- **`scripts/start-production.sh`** - Builds the frontend and starts Gunicorn.

### Client (Frontend - React)

- **`src/features/`** - Feature modules for movies, directors, articles, lists, reviews, comments, and related UI.
- **`src/components/`** - Reusable UI elements such as buttons, modals, navbar, and search functionality.
- **`src/context/`** - Manages global state, including user authentication and UI preferences.
- **`src/pages/`** - Main route components such as `Home`, `MovieReview`, `Articles`, `DirectorsPage`, and `ListsPage`.
- **`src/styles/`** - Shared styled-components and layout primitives.
- **`tests/`** - Vitest unit tests for client behavior.
- **`App.jsx`** - Root component handling routing and global context providers.
- **`helper.js`** - Utility functions used throughout the frontend.
- **`routes.jsx`** - Defines frontend route structure.
- **`index.css`** - Global styles.
- **`main.jsx`** - Application entry point.
- **`vitest.config.js`** - Client test runner configuration.

### Server (Backend - Flask)

- **`src/movie_reviews/models/`** - SQLAlchemy models defining the database schema for movies, articles, users, reviews, directors, and lists.
- **`src/movie_reviews/api/`** - Flask-RESTful route modules for the public and admin API.
- **`src/movie_reviews/seeding/`** - Scripts for database seeding, including sample movie data and article content.
- **`src/movie_reviews/config.py`** - Configuration file for database and application settings.
- **`migrations/`** - Handles database schema migrations.
- **`tests/`** - Pytest API and unit tests.
- **`app.py`** - Main Flask application file handling API routes and business logic.

### Repo root

- **`Dockerfile`** - Defines containerization setup for deployment.
- **`requirements.txt`** - Lists dependencies for the backend.

## Contributors

**James Trapp**
GitHub: [JTrapp18](https://github.com/jtrapp18)
