# Issue App

### Technologies used:

- nodejs (v22.12.0)
- typescript
- sqlite
- vite
- express

### Run locally

- run `nvm install 22.12.0 && nvm use 22.12.0`
- run `yarn && yarn build` prior to starting the server
- run `yarn migrate` to run the migrations
- run `yarn start` starts the server & UI
- Server runs on port 3010 -> http://localhost:3010/api/issues
- UI runs on port 5173 -> http://localhost:5173


# Decisions made

- Used node, express, react, css & react query because I was familiar with them.
- Used sqlite because it was easy to setup and run migrations
- Used Vite for fast development build tooling
- Separated API and UI into different directories to avoid confusion

# Improvements

- Add proper error handling and validation
- Implement authentication and authorization
- Add unit and integration tests
- Implement a postgres database for scalability
- Dockerise the database and app
- Disable delete option on open & in-progress issues
- Refactor index.js to improve code organization and maintainability - extract route handlers into separate controllers, implement middleware for common validation logic, add service layer for business logic separation