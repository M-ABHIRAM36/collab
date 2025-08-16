import { fabric } from 'fabric';

// Initialize a new fabric canvas
export const initCanvas = (canvasId) => {
  // Calculate canvas dimensions to fit nicely within the container
  // while maintaining a fixed size for better user experience
  const containerWidth = window.innerWidth;
  const containerHeight = window.innerHeight - 110; // Subtract header and toolbar height
  
  // Increased canvas dimensions with proper aspect ratio
  const canvasWidth = Math.min(2000, containerWidth - 400); // Increased from 1200 to 2000
  const canvasHeight = Math.min(1200, containerHeight - 40); // Increased from 800 to 1200
  
  // Make sure the fabric.js canvas element exists before initializing
  const canvasElement = document.getElementById(canvasId);
  
  if (!canvasElement) {
    console.error("Canvas element not found:", canvasId);
    return null;
  }
  
  const canvas = new fabric.Canvas(canvasId, {
    width: canvasWidth,
    height: canvasHeight,
    backgroundColor: '#ffffff',
    preserveObjectStacking: true,
    imageSmoothingEnabled: true,
    enableRetinaScaling: true,
    selection: true,
  });
  
  // Make canvas responsive but maintain aspect ratio
  window.addEventListener('resize', () => {
    const newContainerWidth = window.innerWidth;
    const newContainerHeight = window.innerHeight - 110;
    
    const newCanvasWidth = Math.min(2000, newContainerWidth - 400);
    const newCanvasHeight = Math.min(1200, newContainerHeight - 40);
    
    canvas.setWidth(newCanvasWidth);
    canvas.setHeight(newCanvasHeight);
    canvas.renderAll();
  });
  
  // Initialize undo/redo history
  canvas.historyUndo = [];
  canvas.historyRedo = [];
  canvas.historyProcessing = false;
  
  // Add a method to save state for undo/redo
  canvas.saveHistory = () => {
    if (canvas.historyProcessing) return;
    
    const jsonData = JSON.stringify(canvas.toJSON(['id', 'name']));
    canvas.historyUndo.push(jsonData);
    
    // Clear redo stack when new action is performed
    canvas.historyRedo = [];
  };
  
  // Add event listeners for undo/redo history
  canvas.on('object:added', () => {
    canvas.saveHistory();
  });
  
  canvas.on('object:modified', () => {
    canvas.saveHistory();
  });
  
  canvas.on('object:removed', () => {
    canvas.saveHistory();
  });
  
  return canvas;
};

// Undo the last action
export const undo = (canvas) => {
  if (!canvas || !canvas.historyUndo || canvas.historyUndo.length === 0) return false;
  
  // Flag to prevent history recording during undo/redo operations
  canvas.historyProcessing = true;
  
  // Save current state to redo stack
  const currentState = JSON.stringify(canvas.toJSON(['id', 'name']));
  canvas.historyRedo.push(currentState);
  
  // Get the previous state
  const previousState = canvas.historyUndo.pop();
  
  // Load previous state
  canvas.loadFromJSON(previousState, () => {
    canvas.renderAll();
    canvas.historyProcessing = false;
  });
  
  return true;
};

// Redo the last undone action
export const redo = (canvas) => {
  if (!canvas || !canvas.historyRedo || canvas.historyRedo.length === 0) return false;
  
  // Flag to prevent history recording during undo/redo operations
  canvas.historyProcessing = true;
  
  // Save current state to undo stack
  const currentState = JSON.stringify(canvas.toJSON(['id', 'name']));
  canvas.historyUndo.push(currentState);
  
  // Get the next state
  const nextState = canvas.historyRedo.pop();
  
  // Load next state
  canvas.loadFromJSON(nextState, () => {
    canvas.renderAll();
    canvas.historyProcessing = false;
  });
  
  return true;
};

// Zoom in the canvas
export const zoomIn = (canvas, factor = 1.1) => {
  if (!canvas) return;
  
  const zoom = canvas.getZoom() * factor;
  
  // Set maximum zoom level
  if (zoom > 5) return;
  
  canvas.setZoom(zoom);
  canvas.renderAll();
  
  return Math.round(zoom * 100);
};

// Zoom out the canvas
export const zoomOut = (canvas, factor = 1.1) => {
  if (!canvas) return;
  
  const zoom = canvas.getZoom() / factor;
  
  // Set minimum zoom level
  if (zoom < 0.1) return;
  
  canvas.setZoom(zoom);
  canvas.renderAll();
  
  return Math.round(zoom * 100);
};

// Reset zoom to 100%
export const zoomReset = (canvas) => {
  if (!canvas) return;
  
  canvas.setZoom(1);
  canvas.renderAll();
  
  return 100;
};

// Add a rectangle to the canvas
export const addRectangle = (canvas, options = {}) => {
  const rect = new fabric.Rect({
    left: options.left || canvas.getWidth() / 2 - 50,
    top: options.top || canvas.getHeight() / 2 - 50,
    width: options.width || 100,
    height: options.height || 100,
    fill: options.fill || '#ffffff',
    stroke: options.stroke || '#000000',
    strokeWidth: options.strokeWidth || 2,
    strokeDashArray: options.dashArray || [],
    rx: 0,
    ry: 0,
  });
  
  canvas.add(rect);
  canvas.setActiveObject(rect);
  canvas.renderAll();
  
  return rect;
};

// Add an ellipse to the canvas
export const addEllipse = (canvas, options = {}) => {
  const ellipse = new fabric.Ellipse({
    left: options.left || canvas.getWidth() / 2 - 50,
    top: options.top || canvas.getHeight() / 2 - 50,
    rx: options.rx || 50,
    ry: options.ry || 50,
    fill: options.fill || '#ffffff',
    stroke: options.stroke || '#000000',
    strokeWidth: options.strokeWidth || 2,
    strokeDashArray: options.dashArray || [],
  });
  
  canvas.add(ellipse);
  canvas.setActiveObject(ellipse);
  canvas.renderAll();
  
  return ellipse;
};

// Add a line to the canvas
export const addLine = (canvas, options = {}) => {
  const line = new fabric.Line([
    options.x1 || canvas.getWidth() / 2 - 50,
    options.y1 || canvas.getHeight() / 2,
    options.x2 || canvas.getWidth() / 2 + 50,
    options.y2 || canvas.getHeight() / 2,
  ], {
    stroke: options.stroke || '#000000',
    strokeWidth: options.strokeWidth || 2,
    strokeDashArray: options.dashArray || [],
  });
  
  canvas.add(line);
  canvas.setActiveObject(line);
  canvas.renderAll();
  
  return line;
};

// Add a triangle to the canvas
export const addTriangle = (canvas, options = {}) => {
  const triangle = new fabric.Triangle({
    left: options.left || canvas.getWidth() / 2 - 50,
    top: options.top || canvas.getHeight() / 2 - 50,
    width: options.width || 100,
    height: options.height || 100,
    fill: options.fill || '#ffffff',
    stroke: options.stroke || '#000000',
    strokeWidth: options.strokeWidth || 2,
    strokeDashArray: options.dashArray || [],
  });
  
  canvas.add(triangle);
  canvas.setActiveObject(triangle);
  canvas.renderAll();
  
  return triangle;
};

// Add a diamond to the canvas
export const addDiamond = (canvas, options = {}) => {
  // Create diamond as a polygon with 4 points
  const centerX = options.left || canvas.getWidth() / 2;
  const centerY = options.top || canvas.getHeight() / 2;
  const size = options.width || 100;
  
  const diamondPoints = [
    { x: centerX, y: centerY - size/2 }, // top
    { x: centerX + size/2, y: centerY }, // right
    { x: centerX, y: centerY + size/2 }, // bottom
    { x: centerX - size/2, y: centerY }  // left
  ];
  
  const diamond = new fabric.Polygon(diamondPoints, {
    fill: options.fill || '#ffffff',
    stroke: options.stroke || '#000000',
    strokeWidth: options.strokeWidth || 2,
    strokeDashArray: options.dashArray || [],
    objectCaching: false
  });
  
  canvas.add(diamond);
  canvas.setActiveObject(diamond);
  canvas.renderAll();
  
  return diamond;
};

// Add text to the canvas
export const addText = (canvas, options = {}) => {
  const text = new fabric.IText(options.text || 'Text', {
    left: options.left || canvas.getWidth() / 2 - 50,
    top: options.top || canvas.getHeight() / 2 - 50,
    fontFamily: options.fontFamily || 'Arial',
    fontSize: options.fontSize || 24,
    fill: options.fill || '#000000',
  });
  
  canvas.add(text);
  canvas.setActiveObject(text);
  canvas.renderAll();
  
  return text;
};

// Create a pattern brush
const createPatternBrush = (canvas, options) => {
  const patternBrush = new fabric.PatternBrush(canvas);
  patternBrush.source = function() {
    const squareSize = 10;
    const square = document.createElement('canvas');
    square.width = squareSize;
    square.height = squareSize;
    const ctx = square.getContext('2d');

    ctx.fillStyle = options.stroke;
    ctx.fillRect(0, 0, squareSize, squareSize);
    
    return square;
  };
  return patternBrush;
};

// Create a layered brush
const createLayeredBrush = (canvas, options) => {
  // We'll use PencilBrush as the base
  const layeredBrush = new fabric.PencilBrush(canvas);
  
  // Store the original onMouseDown method
  const originalOnMouseDown = layeredBrush._onMouseDown;
  
  // Override the _onMouseDown method to add an inner stroke
  layeredBrush._onMouseDown = function(pointer) {
    originalOnMouseDown.call(this, pointer);
    
    // After the original stroke is drawn, we'll add another inside it
    const originalColor = this.color;
    const originalWidth = this.width;
    
    // Use a lighter or darker color for the inner stroke
    const color = fabric.Color.fromHex(originalColor);
    const innerColor = color.toRgba().replace(/,\s*\d+\)/, ', 0.5)'); // Make it semi-transparent
    
    this.color = innerColor;
    this.width = originalWidth * 0.6; // Inner stroke is smaller
    
    // Reset to original values
    setTimeout(() => {
      this.color = originalColor;
      this.width = originalWidth;
    }, 50);
  };
  
  return layeredBrush;
};

// Enable drawing mode (pen/brush)
export const enableDrawingMode = (canvas, options = {}) => {
  if (!canvas) return;

  canvas.isDrawingMode = true;
  
  // Set brush type
  const brushType = options.brushType || 'pencil';
  
  switch (brushType) {
    case 'pencil':
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      break;
    case 'circle':
      canvas.freeDrawingBrush = new fabric.CircleBrush(canvas);
      break;
    case 'spray':
      canvas.freeDrawingBrush = new fabric.SprayBrush(canvas);
      break;
    case 'pattern':
      canvas.freeDrawingBrush = createPatternBrush(canvas, options);
      break;
    case 'layered':
      canvas.freeDrawingBrush = createLayeredBrush(canvas, options);
      break;
    default:
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
  }
  
  canvas.freeDrawingBrush.color = options.stroke || '#000000';
  canvas.freeDrawingBrush.width = options.strokeWidth || 5;
  
  // Apply dash array if available
  if (options.dashArray && options.dashArray.length) {
    canvas.freeDrawingBrush.strokeDashArray = options.dashArray;
  }
};

// Disable drawing mode
export const disableDrawingMode = (canvas) => {
  if (canvas) {
    canvas.isDrawingMode = false;
  }
};

// Enable custom shape drawing
export const enableCustomShapeDrawing = (canvas, options = {}) => {
  // Reset any existing custom shape drawing
  disableCustomShapeDrawing(canvas);
  
  if (!canvas) return;
  
  const points = [];
  let isDrawing = false;
  let line;
  let tempCircles = [];
  
  // Create mouse down handler
  const mouseDownHandler = function(o) {
    isDrawing = true;
    
    const pointer = canvas.getPointer(o.e);
    points.push({ x: pointer.x, y: pointer.y });
    
    const circle = new fabric.Circle({
      radius: 3,
      fill: options.stroke || '#000000',
      stroke: options.stroke || '#000000',
      strokeWidth: 1,
      left: pointer.x,
      top: pointer.y,
      selectable: false,
      originX: 'center',
      originY: 'center',
    });
    
    tempCircles.push(circle);
    canvas.add(circle);
    canvas.renderAll();
  };
  
  // Create mouse move handler
  const mouseMoveHandler = function(o) {
    if (!isDrawing) return;
    
    // Draw a line to show where the next point will be
    if (line) {
      canvas.remove(line);
    }
    
    const pointer = canvas.getPointer(o.e);
    const lastPoint = points[points.length - 1];
    
    line = new fabric.Line([
      lastPoint.x,
      lastPoint.y,
      pointer.x,
      pointer.y
    ], {
      stroke: options.stroke || '#000000',
      strokeWidth: options.strokeWidth || 2,
      strokeDashArray: options.dashArray || [],
      selectable: false,
    });
    
    canvas.add(line);
    canvas.renderAll();
  };
  
  // Create mouse up handler
  const mouseUpHandler = function(o) {
    if (!isDrawing) return;
    
    // Add the last point
    const pointer = canvas.getPointer(o.e);
    points.push({ x: pointer.x, y: pointer.y });
    
    // Remove the temporary line
    if (line) {
      canvas.remove(line);
    }
    
    // Create a custom shape from the points
    if (points.length > 2) {
      const pathData = [];
      
      points.forEach((point, index) => {
        if (index === 0) {
          pathData.push('M', point.x, point.y);
        } else {
          pathData.push('L', point.x, point.y);
        }
      });
      
      // Close the path
      pathData.push('Z');
      
      const path = new fabric.Path(pathData.join(' '), {
        fill: options.fill || 'rgba(0, 0, 0, 0.1)',
        stroke: options.stroke || '#000000',
        strokeWidth: options.strokeWidth || 2,
        strokeDashArray: options.dashArray || [],
        selectable: true,
      });
      
      // Remove all the temporary circles
      tempCircles.forEach(circle => {
        canvas.remove(circle);
      });
      tempCircles = [];
      
      canvas.add(path);
      canvas.setActiveObject(path);
      canvas.renderAll();
      
      // Return the created path
      if (options.onComplete) {
        options.onComplete(path, points);
      }
    }
    
    // Reset
    isDrawing = false;
    points.length = 0;
  };
  
  // Attach event handlers
  canvas.on('mouse:down', mouseDownHandler);
  canvas.on('mouse:move', mouseMoveHandler);
  canvas.on('mouse:up', mouseUpHandler);
  
  // Disable selection while drawing
  canvas.selection = false;
};

// Disable custom shape drawing
export const disableCustomShapeDrawing = (canvas) => {
  if (!canvas) return;
  
  canvas.off('mouse:down');
  canvas.off('mouse:move');
  canvas.off('mouse:up');
  canvas.selection = true;
};

// Add a custom shape from saved points
export const addCustomShape = (canvas, shape) => {
  const { points, fill, stroke, strokeWidth, dashArray } = shape;
  
  if (!points || points.length < 3) return null;
  
  const pathData = [];
  
  points.forEach((point, index) => {
    if (index === 0) {
      pathData.push('M', point.x, point.y);
    } else {
      pathData.push('L', point.x, point.y);
    }
  });
  
  // Close the path
  pathData.push('Z');
  
  const path = new fabric.Path(pathData.join(' '), {
    fill: fill || 'rgba(0, 0, 0, 0.1)',
    stroke: stroke || '#000000',
    strokeWidth: strokeWidth || 2,
    strokeDashArray: dashArray || [],
    selectable: true,
  });
  
  canvas.add(path);
  canvas.setActiveObject(path);
  canvas.renderAll();
  
  return path;
};

// Apply stroke style to an object
export const applyStrokeStyle = (canvas, dashArray) => {
  const activeObject = canvas.getActiveObject();
  if (!activeObject) return;
  
  activeObject.set('strokeDashArray', dashArray || []);
  canvas.renderAll();
};

// Add an image to the canvas
export const addImage = (canvas, url, options = {}) => {
  fabric.Image.fromURL(url, (img) => {
    // Scale the image to fit within a reasonable area
    const maxWidth = options.maxWidth || 300;
    const maxHeight = options.maxHeight || 300;
    
    if (img.width > maxWidth || img.height > maxHeight) {
      const scaleFactor = Math.min(maxWidth / img.width, maxHeight / img.height);
      img.scale(scaleFactor);
    }
    
    img.set({
      left: options.left || canvas.getWidth() / 2 - (img.width * img.scaleX) / 2,
      top: options.top || canvas.getHeight() / 2 - (img.height * img.scaleY) / 2,
    });
    
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.renderAll();
    
    if (options.onComplete) {
      options.onComplete(img);
    }
  }, { crossOrigin: 'anonymous' });
};

// Convert canvas to image data URL
export const canvasToDataURL = (canvas, format = 'png', quality = 1.0) => {
  if (format === 'svg') {
    const svg = canvas.toSVG();
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  } else {
    return canvas.toDataURL({
      format: format,
      quality: quality,
      multiplier: 2  // Higher resolution output
    });
  }
};

// Export canvas as downloadable file
export const exportCanvas = (canvas, format = 'png', fileName = 'whiteboard') => {
  // Get the appropriate data URL based on format
  const dataURL = canvasToDataURL(canvas, format);
  
  // Create extension based on format
  const extension = format === 'jpeg' ? 'jpg' : format;
  
  // Create an anchor element for downloading
  const link = document.createElement('a');
  link.download = `${fileName}.${extension}`;
  link.href = dataURL;
  
  // Trigger the download
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Clear the canvas
export const clearCanvas = (canvas) => {
  canvas.clear();
  canvas.backgroundColor = '#ffffff';
  canvas.renderAll();
};

// Load objects from JSON
export const loadFromJSON = (canvas, json) => {
  try {
    canvas.loadFromJSON(json, () => {
      canvas.renderAll();
    });
  } catch (error) {
    console.error('Error loading canvas from JSON:', error);
  }
};

// Set the canvas background color
export const setCanvasBackground = (canvas, color) => {
  canvas.backgroundColor = color;
  canvas.renderAll();
};

// Enable laser pointer drawing mode
export const enableLaserPointer = (canvas) => {
  if (!canvas) return;
  
  // Disable any existing modes
  disableDrawingMode(canvas);
  disableCustomShapeDrawing(canvas);
  
  let laserPointer = null;
  let fadeOutInterval = null;
  
  // Create mouse move handler
  const mouseMoveHandler = function(o) {
    const pointer = canvas.getPointer(o.e);
    
    // Remove previous laser pointer
    if (laserPointer) {
      canvas.remove(laserPointer);
      laserPointer = null;
    }
    
    // Clear any existing fade interval
    if (fadeOutInterval) {
      clearInterval(fadeOutInterval);
      fadeOutInterval = null;
    }
    
    // Create new laser pointer
    laserPointer = new fabric.Circle({
      left: pointer.x,
      top: pointer.y,
      radius: 5,
      fill: 'rgba(255, 0, 0, 0.7)',
      stroke: 'rgba(255, 0, 0, 1)',
      strokeWidth: 1,
      originX: 'center',
      originY: 'center',
      selectable: false,
      evented: false,
      opacity: 1
    });
    
    canvas.add(laserPointer);
    canvas.renderAll();
    
    // Create fade out effect
    fadeOutInterval = setInterval(() => {
      if (laserPointer && laserPointer.opacity > 0) {
        laserPointer.opacity -= 0.05;
        canvas.renderAll();
      } else {
        if (laserPointer) {
          canvas.remove(laserPointer);
          laserPointer = null;
        }
        clearInterval(fadeOutInterval);
        fadeOutInterval = null;
      }
    }, 20);
  };
  
  // Attach event handlers
  canvas.on('mouse:move', mouseMoveHandler);
  
  // Disable selection while using laser pointer
  canvas.selection = false;
  canvas.defaultCursor = 'none';
  
  // Return a cleanup function
  return () => {
    if (fadeOutInterval) {
      clearInterval(fadeOutInterval);
    }
    if (laserPointer) {
      canvas.remove(laserPointer);
    }
    canvas.off('mouse:move', mouseMoveHandler);
    canvas.selection = true;
    canvas.defaultCursor = 'default';
  };
};

// Disable laser pointer
export const disableLaserPointer = (canvas, cleanupFn) => {
  if (!canvas) return;
  
  if (cleanupFn && typeof cleanupFn === 'function') {
    cleanupFn();
  }
  
  canvas.selection = true;
  canvas.defaultCursor = 'default';
};

// Add UML/Flowchart Shapes
export const addFlowchartShape = (canvas, type, options = {}) => {
  let shape;
  
  switch(type) {
    case 'rectangle':
      // Process/step in flowchart
      shape = addRectangle(canvas, options);
      break;
      
    case 'diamond':
      // Decision in flowchart
      shape = addDiamond(canvas, options);
      break;
      
    case 'ellipse':
      // Terminal/Start/End in flowchart
      shape = addEllipse(canvas, options);
      break;
      
    case 'parallelogram':
      // Input/Output in flowchart
      const centerX = options.left || canvas.getWidth() / 2;
      const centerY = options.top || canvas.getHeight() / 2;
      const width = options.width || 100;
      const height = options.height || 60;
      const skewX = 0.4;
      
      // Create parallelogram points
      const points = [
        { x: centerX - width/2 + height * skewX/2, y: centerY - height/2 },
        { x: centerX + width/2 + height * skewX/2, y: centerY - height/2 },
        { x: centerX + width/2 - height * skewX/2, y: centerY + height/2 },
        { x: centerX - width/2 - height * skewX/2, y: centerY + height/2 }
      ];
      
      shape = new fabric.Polygon(points, {
        fill: options.fill || '#ffffff',
        stroke: options.stroke || '#000000',
        strokeWidth: options.strokeWidth || 2,
        strokeDashArray: options.dashArray || [],
        objectCaching: false
      });
      
      canvas.add(shape);
      canvas.setActiveObject(shape);
      canvas.renderAll();
      break;
      
    case 'document':
      // Document/Report in flowchart
      const docCenterX = options.left || canvas.getWidth() / 2;
      const docCenterY = options.top || canvas.getHeight() / 2;
      const docWidth = options.width || 100;
      const docHeight = options.height || 70;
      
      const path = new fabric.Path(`
        M ${docCenterX - docWidth/2} ${docCenterY - docHeight/2}
        L ${docCenterX + docWidth/2} ${docCenterY - docHeight/2}
        L ${docCenterX + docWidth/2} ${docCenterY + docHeight/2 - 15}
        Q ${docCenterX} ${docCenterY + docHeight/2 + 10}, ${docCenterX - docWidth/2} ${docCenterY + docHeight/2 - 15}
        Z
      `, {
        fill: options.fill || '#ffffff',
        stroke: options.stroke || '#000000',
        strokeWidth: options.strokeWidth || 2,
        strokeDashArray: options.dashArray || []
      });
      
      canvas.add(path);
      canvas.setActiveObject(path);
      canvas.renderAll();
      shape = path;
      break;
      
    case 'cylinder':
      // Database in flowchart
      const cylCenterX = options.left || canvas.getWidth() / 2;
      const cylCenterY = options.top || canvas.getHeight() / 2;
      const cylWidth = options.width || 80;
      const cylHeight = options.height || 100;
      const ellipseHeight = cylHeight * 0.15;
      
      // Create top ellipse
      const topEllipse = new fabric.Ellipse({
        left: cylCenterX - cylWidth/2,
        top: cylCenterY - cylHeight/2,
        rx: cylWidth/2,
        ry: ellipseHeight,
        fill: options.fill || '#ffffff',
        stroke: options.stroke || '#000000',
        strokeWidth: options.strokeWidth || 2,
        strokeDashArray: options.dashArray || []
      });
      
      // Create bottom ellipse
      const bottomEllipse = new fabric.Ellipse({
        left: cylCenterX - cylWidth/2,
        top: cylCenterY + cylHeight/2 - ellipseHeight,
        rx: cylWidth/2,
        ry: ellipseHeight,
        fill: options.fill || '#ffffff',
        stroke: options.stroke || '#000000',
        strokeWidth: options.strokeWidth || 2,
        strokeDashArray: options.dashArray || []
      });
      
      // Create rectangle for the body
      const rect = new fabric.Rect({
        left: cylCenterX - cylWidth/2,
        top: cylCenterY - cylHeight/2 + ellipseHeight,
        width: cylWidth,
        height: cylHeight - ellipseHeight,
        fill: options.fill || '#ffffff',
        stroke: options.stroke || '#000000',
        strokeWidth: options.strokeWidth || 2,
        strokeDashArray: options.dashArray || []
      });
      
      // Group the shapes
      const cylinder = new fabric.Group([rect, topEllipse, bottomEllipse], {
        left: cylCenterX - cylWidth/2,
        top: cylCenterY - cylHeight/2
      });
      
      canvas.add(cylinder);
      canvas.setActiveObject(cylinder);
      canvas.renderAll();
      shape = cylinder;
      break;
      
    default:
      console.error('Unknown flowchart shape type:', type);
      return null;
  }
  
  return shape;
}; 