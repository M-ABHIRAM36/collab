const Whiteboard = require('../models/whiteboard.model');

// Create a new whiteboard
exports.createWhiteboard = async (req, res) => {
  try {
    const { name, userId } = req.body;
    
    // Create a new whiteboard with an initial empty slide
    const newWhiteboard = new Whiteboard({
      name,
      userId,
      slides: [
        {
          id: Date.now().toString(),
          name: 'Slide 1',
          elements: [],
          background: '#ffffff'
        }
      ]
    });
    
    const savedWhiteboard = await newWhiteboard.save();
    res.status(201).json(savedWhiteboard);
  } catch (error) {
    res.status(500).json({ message: 'Error creating whiteboard', error: error.message });
  }
};

// Get all whiteboards for a user
exports.getWhiteboards = async (req, res) => {
  try {
    const { userId } = req.params;
    const whiteboards = await Whiteboard.find({ userId });
    res.status(200).json(whiteboards);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching whiteboards', error: error.message });
  }
};

// Get a single whiteboard by ID
exports.getWhiteboardById = async (req, res) => {
  try {
    const { id } = req.params;
    const whiteboard = await Whiteboard.findById(id);
    
    if (!whiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    res.status(200).json(whiteboard);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching whiteboard', error: error.message });
  }
};

// Update a whiteboard
exports.updateWhiteboard = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Mark the whiteboard as modified
    updates.lastModified = Date.now();
    
    const updatedWhiteboard = await Whiteboard.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    );
    
    if (!updatedWhiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    res.status(200).json(updatedWhiteboard);
  } catch (error) {
    res.status(500).json({ message: 'Error updating whiteboard', error: error.message });
  }
};

// Delete a whiteboard
exports.deleteWhiteboard = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedWhiteboard = await Whiteboard.findByIdAndDelete(id);
    
    if (!deletedWhiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    res.status(200).json({ message: 'Whiteboard deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting whiteboard', error: error.message });
  }
};

// Add a slide to a whiteboard
exports.addSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const { slideName } = req.body;
    
    const whiteboard = await Whiteboard.findById(id);
    
    if (!whiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    // Create a new slide
    const newSlide = {
      id: Date.now().toString(),
      name: slideName || `Slide ${whiteboard.slides.length + 1}`,
      elements: [],
      background: '#ffffff'
    };
    
    // Add the slide to the whiteboard
    whiteboard.slides.push(newSlide);
    whiteboard.lastModified = Date.now();
    
    await whiteboard.save();
    
    res.status(201).json(newSlide);
  } catch (error) {
    res.status(500).json({ message: 'Error adding slide', error: error.message });
  }
};

// Update a slide
exports.updateSlide = async (req, res) => {
  try {
    const { id, slideId } = req.params;
    const updates = req.body;
    
    const whiteboard = await Whiteboard.findById(id);
    
    if (!whiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    // Find the slide to update
    const slideIndex = whiteboard.slides.findIndex(slide => slide.id === slideId);
    
    if (slideIndex === -1) {
      return res.status(404).json({ message: 'Slide not found' });
    }
    
    // Update the slide
    whiteboard.slides[slideIndex] = {
      ...whiteboard.slides[slideIndex].toObject(),
      ...updates
    };
    
    whiteboard.lastModified = Date.now();
    
    await whiteboard.save();
    
    res.status(200).json(whiteboard.slides[slideIndex]);
  } catch (error) {
    res.status(500).json({ message: 'Error updating slide', error: error.message });
  }
};

// Delete a slide
exports.deleteSlide = async (req, res) => {
  try {
    const { id, slideId } = req.params;
    
    const whiteboard = await Whiteboard.findById(id);
    
    if (!whiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    // Make sure we have more than one slide
    if (whiteboard.slides.length <= 1) {
      return res.status(400).json({ message: 'Cannot delete the only slide' });
    }
    
    // Filter out the slide to delete
    whiteboard.slides = whiteboard.slides.filter(slide => slide.id !== slideId);
    whiteboard.lastModified = Date.now();
    
    await whiteboard.save();
    
    res.status(200).json({ message: 'Slide deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting slide', error: error.message });
  }
};

// Add a custom shape
exports.addCustomShape = async (req, res) => {
  try {
    const { id } = req.params;
    const customShape = req.body;
    
    console.log('Adding custom shape:', customShape);
    
    // Validate custom shape data
    if (!customShape || !customShape.points || customShape.points.length < 3) {
      return res.status(400).json({ 
        message: 'Invalid custom shape data. Shape must have at least 3 points.' 
      });
    }
    
    // Ensure required fields exist
    if (!customShape.fill) customShape.fill = '#ffffff';
    if (!customShape.stroke) customShape.stroke = '#000000';
    if (!customShape.strokeWidth) customShape.strokeWidth = 2;
    if (!customShape.name) customShape.name = `Shape ${Date.now()}`;
    if (!customShape.type) customShape.type = 'custom';
    
    const whiteboard = await Whiteboard.findById(id);
    
    if (!whiteboard) {
      return res.status(404).json({ message: 'Whiteboard not found' });
    }
    
    // Add the custom shape to the whiteboard
    whiteboard.customShapes.push(customShape);
    whiteboard.lastModified = Date.now();
    
    await whiteboard.save();
    
    console.log('Custom shape added successfully:', customShape);
    res.status(201).json(customShape);
  } catch (error) {
    console.error('Error adding custom shape:', error);
    res.status(500).json({ message: 'Error adding custom shape', error: error.message });
  }
}; 