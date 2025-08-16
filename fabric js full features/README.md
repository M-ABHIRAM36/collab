# Whiteboard App

A feature-rich whiteboard application similar to Excalidraw with multiple slides, custom shapes, and drawing tools.

## Features

- **Multiple Slides**: Create and manage multiple slides for your whiteboard
- **Drawing Tools**: Rectangle, ellipse, line, freehand drawing, text, and image insertion
- **Custom Shapes**: Create, save, and reuse custom shapes
- **Color Customization**: Change fill and stroke colors for all shapes
- **Brush Options**: Adjust brush size and style
- **Save & Load**: Save whiteboards to the server and load them later

## Tech Stack

### Frontend

- React
- Fabric.js (for canvas manipulation)
- React Router (for navigation)
- React Color (for color picker)
- Styled Components (for styling)
- UUID (for generating unique IDs)

### Backend

- Node.js
- Express
- MongoDB (with Mongoose)

## Installation and Setup

### Prerequisites

- Node.js (v14 or above)
- MongoDB

### Option 1: Quick Setup (Recommended)

We've created a setup script that will automatically install all dependencies and configure the application:

1. Run the setup script:
   ```
   node setup.js
   ```

2. Start the application:
   ```
   npm start
   ```

This will concurrently run both the backend and frontend servers.

### Option 2: Manual Setup

#### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/fabwhiteboard
   NODE_ENV=development
   ```

4. Start the backend server:
   ```
   npm run dev
   ```

#### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the frontend development server:
   ```
   npm run dev
   ```

4. Open your browser and go to `http://localhost:3000`

## Usage

### Creating a New Whiteboard

1. Click the "New Whiteboard" button on the dashboard or header
2. The whiteboard editor will open with a blank slide

### Using Drawing Tools

- **Select**: Click on objects to select and manipulate them
- **Rectangle/Ellipse/Line**: Click the tool, then click on the canvas to place the shape
- **Text**: Click the text tool, then click on the canvas to place a text box
- **Brush**: Click the brush tool, then draw freely on the canvas
- **Image**: Click the image tool, then select an image from your computer to insert
- **Custom Shape**: Click the custom shape tool, then draw points to create a custom shape

### Managing Slides

- Use the slide panel on the left to add, rename, or delete slides
- Click on a slide to switch to it

### Custom Shapes

- Draw a custom shape using the custom shape tool
- Enter a name for your shape in the right panel
- Click "Save Shape" to add it to your library
- Click on any shape in your library to use it in your whiteboard

### Saving Your Work

- Click the save button in the toolbar to save your current slide
- Your work is automatically saved when switching between slides

## License

MIT 