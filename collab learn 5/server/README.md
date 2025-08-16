# CollabLearn Server

Backend for the CollabLearn collaborative code editor application. This server provides API endpoints for session management and handles real-time code syncing and chat using Socket.IO.

## Features

- Create and join coding sessions with unique IDs
- Real-time code editing with Socket.IO
- Real-time chat messaging
- Code execution using Piston API
- MongoDB for session storage

## Prerequisites

- Node.js (v14+)
- MongoDB (running locally or remote connection)

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file based on `.env.example`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/collablearn
   CLIENT_URL=http://localhost:3000
   NODE_ENV=development
   ```

## Running the server

### Development mode
```bash
npm run dev
```

### Production mode
```bash
npm start
```

## API Endpoints

- `POST /api/sessions` - Create a new session
- `GET /api/sessions/:id` - Get session by ID
- `PUT /api/sessions/:id` - Update session code
- `POST /api/sessions/:id/messages` - Add a message to a session

## Socket.IO Events

### Client -> Server
- `join-session` - Join a session room
- `code-change` - Notify code changes
- `send-message` - Send a chat message
- `execute-code` - Execute code using Piston API

### Server -> Client
- `user-joined` - New user joined
- `session-data` - Session data
- `code-update` - Code updates
- `new-message` - New chat message
- `execution-result` - Code execution results 