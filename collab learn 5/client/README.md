# CollabLearn Client

Frontend for the CollabLearn collaborative code editor application. This React application provides a real-time collaborative coding environment with integrated chat and code execution.

## Features

- Monaco editor with syntax highlighting
- Real-time collaboration using Socket.IO
- In-app chat system
- Code execution in multiple languages
- Clean, responsive UI built with Tailwind CSS

## Prerequisites

- Node.js (v14+)

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file (optional):
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

## Running the application

### Development mode
```bash
npm start
```

This runs the app in development mode. Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### Building for production
```bash
npm run build
```

Builds the app for production to the `build` folder.

## Using the application

1. Open the application in your browser
2. Enter your name and create a new session
3. Share the session URL with another user
4. Start coding collaboratively!

## Technologies used

- React
- Monaco Editor
- Tailwind CSS
- Socket.IO Client
- React Router
