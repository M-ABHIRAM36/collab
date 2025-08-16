const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Create .env file for backend
function createEnvFile() {
  console.log('Creating .env file for backend...');
  
  const envContent = `PORT=5000
MONGODB_URI=mongodb://localhost:27017/fabwhiteboard
NODE_ENV=development`;
  
  try {
    fs.writeFileSync(path.join(__dirname, 'backend', '.env'), envContent);
    console.log('✅ .env file created successfully.');
  } catch (error) {
    console.error('Error creating .env file:', error.message);
  }
}

// Install dependencies
function installDependencies() {
  console.log('\nInstalling dependencies...');
  
  try {
    console.log('\n📦 Installing root dependencies...');
    execSync('npm install', { stdio: 'inherit' });
    
    console.log('\n📦 Installing backend dependencies...');
    execSync('npm run install:backend', { stdio: 'inherit' });
    
    console.log('\n📦 Installing frontend dependencies...');
    execSync('npm run install:frontend', { stdio: 'inherit' });
    
    console.log('\n✅ All dependencies installed successfully.');
  } catch (error) {
    console.error('Error installing dependencies:', error.message);
  }
}

// Show next steps
function showNextSteps() {
  console.log(`
✨ Setup completed! ✨

Next steps:
  1. Make sure MongoDB is running on your system
  2. Start the application by running:
     npm start

This will start both the backend (http://localhost:5000) and frontend (http://localhost:3000) concurrently.
  `);
}

// Run setup
function runSetup() {
  console.log('🚀 Starting whiteboard application setup...\n');
  
  createEnvFile();
  installDependencies();
  showNextSteps();
}

runSetup(); 