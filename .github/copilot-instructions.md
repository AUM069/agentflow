

# Copilot Instructions for Agentflow Codebase

## Overview
This codebase is structured around a FastAPI backend and a React frontend, utilizing Vite for development. The backend handles authentication, bot management, and database interactions, while the frontend provides a user interface for interacting with these services.

## Architecture
- **Backend**: The backend is organized into routers (e.g., `auth_router`, `bots_router`) that handle specific API endpoints. The main application is defined in `main.py`, which initializes the FastAPI app and includes middleware for CORS.
- **Frontend**: The frontend is built with React and Vite, focusing on a responsive user experience. Key components are located in the `src/components` directory.

## Key Components
- **Authentication**: Handled in `auth.py`, which includes JWT token creation and verification. The `auth_router.py` defines endpoints for user login and token management.
- **Bot Management**: The `bots_router.py` manages bot deployment and validation, integrating with the Telegram API through `telegram_manager.py`.
- **Database Models**: Defined in `models.py`, including `User` and `Bot` classes, which represent the database schema.

## Developer Workflows
- **Running the Application**: Use `uvicorn main:app --reload` to start the FastAPI server. Ensure the environment variables are set in a `.env` file.
- **Database Setup**: Use the `setup_db.sql` script to initialize the database schema. Ensure PostgreSQL is running and accessible.
- **Testing**: Implement tests in a separate directory (not currently defined in the codebase). Use `pytest` for running tests.

## Project Conventions
- **Environment Variables**: Configuration is managed through environment variables loaded from a `.env` file. Key variables include `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL`.
- **Error Handling**: Use FastAPI's built-in exception handling to manage errors gracefully. Custom exceptions can be defined in `auth.py`.

## Integration Points
- **External Dependencies**: The project relies on several external libraries, including FastAPI, SQLAlchemy, and the Telegram Bot API. Ensure all dependencies are installed via `pip install -r requirements.txt`.
- **Cross-Component Communication**: The backend communicates with the frontend via RESTful API calls, primarily through the `/auth` and `/bots` endpoints.

## Examples
- **Creating a Token**: To create a JWT token, call the `create_access_token(user_id)` function in `auth.py` after verifying user credentials.
- **Deploying a Bot**: Send a POST request to `/bots/deploy` with the required parameters to deploy a new bot.

## Conclusion
This document serves as a guide for AI coding agents to navigate and understand the Agentflow codebase effectively. For further assistance, refer to the code comments and documentation within the project.