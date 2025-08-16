# CollabLearn

A collaborative code editor web application built with the MERN stack that allows two users to code together in real-time.

## Features

- Create and join coding sessions with unique session IDs
- Real-time code syncing between users with Socket.IO
- Monaco Editor with syntax highlighting for multiple languages
- In-app chat functionality
- Code execution using Piston API
- Clean, responsive UI with Tailwind CSS

## Tech Stack

- **Frontend**: React, Monaco Editor, Tailwind CSS, Socket.IO Client
- **Backend**: Node.js, Express, Socket.IO
- **Database**: MongoDB with Mongoose
- **Code Execution**: Piston API

## Project Structure

```
CollabLearn/
├── client/             # React frontend
│   ├── public/
│   └── src/
│       ├── components/ # React components
│       ├── context/    # React context
│       ├── pages/      # Page components
│       ├── hooks/      # Custom React hooks
│       └── services/   # API service files
├── server/             # Node.js backend
│   ├── models/         # Mongoose models
│   ├── routes/         # Express routes
│   └── utils/          # Utility functions
```

## Getting Started

### Prerequisites

- Node.js (v14+)
- MongoDB (running locally or remote connection)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/collablearn.git
   cd collablearn
   ```

2. Set up the server:
   ```bash
   cd server
   npm install
   # Create .env file with required environment variables
   npm run dev
   ```

3. Set up the client:
   ```bash
   cd client
   npm install
   npm start
   ```

### Environment Variables

#### Server (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/collablearn
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

## Usage

1. Open the application in your browser at `http://localhost:3000`
2. Enter a username to create a new session
3. Share the session link with another user
4. Start coding and chatting in real-time!

## Future Enhancements

- Add whiteboard using Excalidraw
- Add voice/video using PeerJS or WebRTC 
- Allow session owner to toggle edit/view access
- Add file saving (like VS Code folders)
- Add AI assistant (OpenAI API) to explain code or auto-complete 