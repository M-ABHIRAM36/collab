import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Toolbar from '../components/Toolbar';
import SlidesList from '../components/SlidesList';
import ShapesLibrary from '../components/ShapesLibrary';
import * as fabricUtil from '../utils/fabricUtil';
import { v4 as uuidv4 } from 'uuid';
import { 
  getWhiteboardById, 
  createWhiteboard, 
  updateWhiteboard,
  addSlide as apiAddSlide,
  updateSlide as apiUpdateSlide,
  deleteSlide as apiDeleteSlide,
  addCustomShape as apiAddCustomShape
} from '../services/api';

const WhiteboardContainer = styled.div`
  display: flex;
  flex: 1;
  height: calc(100vh - var(--header-height) - var(--toolbar-height));
  position: relative;
  overflow: hidden;
`;

const CanvasContainer = styled.div`
  flex: 1;
  overflow: hidden;
  background-color: #f0f0f0;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  canvas {
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  }
`;

const SaveIndicator = styled.div`
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  opacity: ${props => props.visible ? 1 : 0};
  transition: opacity 0.3s ease;
  z-index: 100;
`;

const MainContentContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: hidden;
`;

const ToolbarWrapper = styled.div`
  flex-shrink: 0;
  z-index: 1000;
  position: relative;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  height: var(--toolbar-height);
  min-height: 50px;
  width: 100%;
`;

const WhiteboardHeader = styled.div`
  padding: 10px 20px;
  background-color: #f5f5f5;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
`;

const WhiteboardName = styled.h1`
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  
  small {
    font-size: 11px;
    color: #888;
    font-weight: normal;
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  
  &:hover small {
    opacity: 1;
  }
`;

const WhiteboardNameInput = styled.input`
  font-size: 18px;
  font-weight: 600;
  border: 1px solid var(--primary-color);
  border-radius: 4px;
  padding: 4px 8px;
  width: 300px;
  outline: none;
  
  &:focus {
    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.3);
  }
`;

const Whiteboard = ({ userId, isNew = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const canvasInstanceRef = useRef(null);
  
  const [whiteboard, setWhiteboard] = useState(null);
  const [slides, setSlides] = useState([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeTool, setActiveTool] = useState('select');
  const [fillColor, setFillColor] = useState('#ffffff');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [isCustomShape, setIsCustomShape] = useState(false);
  const [currentCustomShape, setCurrentCustomShape] = useState(null);
  const [customShapes, setCustomShapes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [brushType, setBrushType] = useState('pencil');
  const [strokeType, setStrokeType] = useState('solid');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [laserPointerCleanup, setLaserPointerCleanup] = useState(null);
  const [isRenamingWhiteboard, setIsRenamingWhiteboard] = useState(false);
  const [whiteboardName, setWhiteboardName] = useState('');
  const whiteboardNameInputRef = useRef(null);
  
  // Get dash array based on stroke type
  const getDashArray = () => {
    switch (strokeType) {
      case 'dashed': return [10, 5];
      case 'dotted': return [3, 3];
      case 'dashdot': return [10, 5, 3, 5];
      case 'longdash': return [20, 10];
      default: return [];
    }
  };
  
  // Initialize whiteboard
  useEffect(() => {
    const init = async () => {
      try {
        if (isNew) {
          // Create a new whiteboard
          const newWhiteboard = await createWhiteboard({
            name: 'Untitled Whiteboard',
            userId
          });
          
          setWhiteboard(newWhiteboard);
          setSlides(newWhiteboard.slides);
          setCustomShapes(newWhiteboard.customShapes || []);
          
          // Redirect to the new whiteboard URL
          navigate(`/whiteboard/${newWhiteboard._id}`, { replace: true });
        } else if (id) {
          // Load existing whiteboard
          const loadedWhiteboard = await getWhiteboardById(id);
          setWhiteboard(loadedWhiteboard);
          setSlides(loadedWhiteboard.slides);
          setCustomShapes(loadedWhiteboard.customShapes || []);
        }
      } catch (error) {
        console.error('Error initializing whiteboard:', error);
      }
    };
    
    init();
  }, [id, isNew, userId, navigate]);
  
  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current || !slides.length) return;
    
    // Initialize the canvas
    const canvas = fabricUtil.initCanvas('whiteboard-canvas');
    canvasInstanceRef.current = canvas;
    
    // Load the active slide content
    const activeSlide = slides[activeSlideIndex];
    if (activeSlide && activeSlide.elements && activeSlide.elements.length > 0) {
      // Load the elements as JSON
      const elementsJson = {
        version: '4.6.0',
        objects: activeSlide.elements
      };
      
      fabricUtil.loadFromJSON(canvas, JSON.stringify(elementsJson));
    }
    
    // Set the background color
    if (activeSlide && activeSlide.background) {
      fabricUtil.setCanvasBackground(canvas, activeSlide.background);
    }
    
    // Add object modified handler to track changes
    canvas.on('object:modified', () => {
      setIsSaved(false);
      updateUndoRedoState();
    });
    
    canvas.on('object:added', () => {
      setIsSaved(false);
      updateUndoRedoState();
    });
    
    canvas.on('object:removed', () => {
      setIsSaved(false);
      updateUndoRedoState();
    });
    
    // Initial undo/redo state
    updateUndoRedoState();
    
    return () => {
      // Cleanup
      canvas.dispose();
    };
  }, [slides, activeSlideIndex]);
  
  // Update undo/redo button states
  const updateUndoRedoState = () => {
    if (!canvasInstanceRef.current) return;
    
    const canvas = canvasInstanceRef.current;
    setCanUndo(canvas.historyUndo && canvas.historyUndo.length > 0);
    setCanRedo(canvas.historyRedo && canvas.historyRedo.length > 0);
  };
  
  // Handle undo action
  const handleUndo = () => {
    if (!canvasInstanceRef.current) return;
    
    const undone = fabricUtil.undo(canvasInstanceRef.current);
    if (undone) {
      setIsSaved(false);
      updateUndoRedoState();
    }
  };
  
  // Handle redo action
  const handleRedo = () => {
    if (!canvasInstanceRef.current) return;
    
    const redone = fabricUtil.redo(canvasInstanceRef.current);
    if (redone) {
      setIsSaved(false);
      updateUndoRedoState();
    }
  };
  
  // Handle zoom in
  const handleZoomIn = () => {
    if (!canvasInstanceRef.current) return;
    
    const newZoom = fabricUtil.zoomIn(canvasInstanceRef.current);
    if (newZoom) {
      setZoomLevel(newZoom);
    }
  };
  
  // Handle zoom out
  const handleZoomOut = () => {
    if (!canvasInstanceRef.current) return;
    
    const newZoom = fabricUtil.zoomOut(canvasInstanceRef.current);
    if (newZoom) {
      setZoomLevel(newZoom);
    }
  };
  
  // Handle zoom reset
  const handleZoomReset = () => {
    if (!canvasInstanceRef.current) return;
    
    const newZoom = fabricUtil.zoomReset(canvasInstanceRef.current);
    if (newZoom) {
      setZoomLevel(newZoom);
    }
  };
  
  // Handle tool changes
  useEffect(() => {
    if (!canvasInstanceRef.current) return;
    
    const canvas = canvasInstanceRef.current;
    const dashArray = getDashArray();
    
    // Disable all drawing modes first
    fabricUtil.disableDrawingMode(canvas);
    fabricUtil.disableCustomShapeDrawing(canvas);
    
    // Disable laser pointer if active
    if (laserPointerCleanup && activeTool !== 'laser') {
      fabricUtil.disableLaserPointer(canvas, laserPointerCleanup);
      setLaserPointerCleanup(null);
    }
    
    // Enable the selected tool
    switch (activeTool) {
      case 'select':
        // Just disable drawing modes
        break;
      case 'rectangle':
        canvas.once('mouse:down', (options) => {
          if (options.target) return; // Don't create shape if clicking on existing object
          
          fabricUtil.addRectangle(canvas, {
            left: options.e.layerX,
            top: options.e.layerY,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth,
            dashArray
          });
          
          // Reset to select tool after adding
          setActiveTool('select');
        });
        break;
      case 'ellipse':
        canvas.once('mouse:down', (options) => {
          if (options.target) return;
          
          fabricUtil.addEllipse(canvas, {
            left: options.e.layerX,
            top: options.e.layerY,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth,
            dashArray
          });
          
          setActiveTool('select');
        });
        break;
      case 'triangle':
        canvas.once('mouse:down', (options) => {
          if (options.target) return;
          
          fabricUtil.addTriangle(canvas, {
            left: options.e.layerX,
            top: options.e.layerY,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth,
            dashArray
          });
          
          setActiveTool('select');
        });
        break;
      case 'diamond':
        canvas.once('mouse:down', (options) => {
          if (options.target) return;
          
          fabricUtil.addDiamond(canvas, {
            left: options.e.layerX,
            top: options.e.layerY,
            width: 100,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth,
            dashArray
          });
          
          setActiveTool('select');
        });
        break;
      case 'line':
        canvas.once('mouse:down', (options) => {
          if (options.target) return;
          
          fabricUtil.addLine(canvas, {
            x1: options.e.layerX - 50,
            y1: options.e.layerY,
            x2: options.e.layerX + 50,
            y2: options.e.layerY,
            stroke: strokeColor,
            strokeWidth,
            dashArray
          });
          
          setActiveTool('select');
        });
        break;
      case 'text':
        canvas.once('mouse:down', (options) => {
          if (options.target) return;
          
          fabricUtil.addText(canvas, {
            left: options.e.layerX,
            top: options.e.layerY,
            fill: strokeColor
          });
          
          setActiveTool('select');
        });
        break;
      case 'brush':
        fabricUtil.enableDrawingMode(canvas, {
          stroke: strokeColor,
          strokeWidth,
          brushType,
          dashArray
        });
        break;
      case 'custom':
        fabricUtil.enableCustomShapeDrawing(canvas, {
          fill: fillColor,
          stroke: strokeColor,
          strokeWidth,
          dashArray,
          onComplete: (path, points) => {
            console.log("Custom shape created with points:", points);
            const newCustomShape = {
              type: 'custom',
              points: points.map(p => ({ x: p.x, y: p.y })),
              fill: fillColor,
              stroke: strokeColor,
              strokeWidth,
              dashArray
            };
            
            setCurrentCustomShape(newCustomShape);
            console.log("Current custom shape set:", newCustomShape);
            setIsSaved(false);
          }
        });
        break;
      case 'image':
        // Open file picker
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              fabricUtil.addImage(canvas, event.target.result);
              setActiveTool('select');
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
        break;
      case 'laser':
        // This is now handled by the handleLaserPointerToggle function
        break;
      default:
        break;
    }
  }, [activeTool, fillColor, strokeColor, strokeWidth, brushType, strokeType, laserPointerCleanup]);
  
  // Apply stroke type to selected object when it changes
  useEffect(() => {
    if (!canvasInstanceRef.current) return;
    
    const canvas = canvasInstanceRef.current;
    const dashArray = getDashArray();
    
    // Apply to selected object if there is one
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      fabricUtil.applyStrokeStyle(canvas, dashArray);
    }
  }, [strokeType]);
  
  // Save the current slide
  const saveCurrentSlide = async () => {
    if (!canvasInstanceRef.current || !whiteboard || !slides[activeSlideIndex]) return;
    
    try {
      setSaving(true);
      
      // Get canvas JSON
      const canvasJSON = canvasInstanceRef.current.toJSON(['id', 'name']);
      
      // Update the slide
      const updatedSlide = {
        ...slides[activeSlideIndex],
        elements: canvasJSON.objects,
        background: canvasInstanceRef.current.backgroundColor
      };
      
      // Update slides array
      const updatedSlides = [...slides];
      updatedSlides[activeSlideIndex] = updatedSlide;
      setSlides(updatedSlides);
      
      // Save to API
      await apiUpdateSlide(whiteboard._id, updatedSlide.id, updatedSlide);
      
      setIsSaved(true);
      
      // Show saved indicator
      setTimeout(() => {
        setSaving(false);
      }, 1000);
    } catch (error) {
      console.error('Error saving slide:', error);
      setSaving(false);
    }
  };
  
  // Change active slide
  const handleSlideChange = async (newSlideIndex) => {
    // Save current slide before changing
    if (!isSaved) {
      await saveCurrentSlide();
    }
    
    setActiveSlideIndex(newSlideIndex);
  };
  
  // Add a new slide
  const handleAddSlide = async () => {
    try {
      // Save current slide first
      if (!isSaved) {
        await saveCurrentSlide();
      }
      
      // Create new slide
      const newSlideName = `Slide ${slides.length + 1}`;
      const newSlide = await apiAddSlide(whiteboard._id, newSlideName);
      
      // Update slides
      setSlides([...slides, newSlide]);
      
      // Switch to the new slide
      setActiveSlideIndex(slides.length);
    } catch (error) {
      console.error('Error adding slide:', error);
    }
  };
  
  // Rename a slide
  const handleRenameSlide = async (index, newName) => {
    try {
      const slideToUpdate = slides[index];
      const updatedSlide = { ...slideToUpdate, name: newName };
      
      // Update slides array
      const updatedSlides = [...slides];
      updatedSlides[index] = updatedSlide;
      setSlides(updatedSlides);
      
      // Save to API
      await apiUpdateSlide(whiteboard._id, slideToUpdate.id, { name: newName });
      
      // Show feedback
      setSaving(true);
      setTimeout(() => setSaving(false), 1000);
    } catch (error) {
      console.error('Error renaming slide:', error);
    }
  };
  
  // Delete a slide
  const handleDeleteSlide = async (index) => {
    try {
      const slideToDelete = slides[index];
      
      // Can't delete the only slide
      if (slides.length <= 1) return;
      
      // Delete from API
      await apiDeleteSlide(whiteboard._id, slideToDelete.id);
      
      // Update slides array
      const updatedSlides = slides.filter((_, i) => i !== index);
      setSlides(updatedSlides);
      
      // Adjust active slide index
      if (activeSlideIndex >= index && activeSlideIndex > 0) {
        setActiveSlideIndex(activeSlideIndex - 1);
      }
    } catch (error) {
      console.error('Error deleting slide:', error);
    }
  };
  
  // Save a custom shape to library
  const handleSaveCustomShape = async (shape) => {
    try {
      console.log("Attempting to save custom shape:", shape);
      
      if (!shape || !shape.points || shape.points.length < 3) {
        console.error("Invalid shape data:", shape);
        alert("Cannot save shape: Invalid or incomplete shape data");
        return;
      }
      
      // Add to API
      const savedShape = await apiAddCustomShape(whiteboard._id, shape);
      console.log("Shape saved successfully:", savedShape);
      
      // Update custom shapes
      setCustomShapes([...customShapes, savedShape]);
      
      // Don't reset currentCustomShape here, so user can save again if needed
      // setCurrentCustomShape(null);
      
      // Show success message
      alert("Shape saved successfully!");
      
      // Switch to select tool after successful save
      setActiveTool('select');
    } catch (error) {
      console.error('Error saving custom shape:', error);
      alert("Failed to save shape. Please try again.");
    }
  };
  
  // Use a custom shape from library
  const handleUseCustomShape = (shape) => {
    if (!canvasInstanceRef.current) return;
    
    fabricUtil.addCustomShape(canvasInstanceRef.current, shape);
  };
  
  // Delete a custom shape from library
  const handleDeleteCustomShape = async (index) => {
    try {
      // Update custom shapes array
      const updatedShapes = customShapes.filter((_, i) => i !== index);
      setCustomShapes(updatedShapes);
      
      // Update whiteboard
      await updateWhiteboard(whiteboard._id, { customShapes: updatedShapes });
    } catch (error) {
      console.error('Error deleting custom shape:', error);
    }
  };
  
  // Handle clear canvas
  const handleClearCanvas = () => {
    if (!canvasInstanceRef.current) return;
    
    if (window.confirm('Are you sure you want to clear the current slide?')) {
      fabricUtil.clearCanvas(canvasInstanceRef.current);
      setIsSaved(false);
    }
  };
  
  // Handle export of current slide as image file
  const handleExport = (format) => {
    if (!canvasInstanceRef.current) return;
    
    // Get current slide name for filename
    const currentSlide = slides[activeSlideIndex];
    const fileName = currentSlide.name.replace(/\s+/g, '_').toLowerCase() || `slide_${activeSlideIndex + 1}`;
    
    // Export the canvas
    fabricUtil.exportCanvas(canvasInstanceRef.current, format, fileName);
  };
  
  useEffect(() => {
    // This effect will run when activeTool changes
    // When custom shape tool is activated, reset the current custom shape
    if (activeTool === 'custom') {
      setCurrentCustomShape(null);
    }
  }, [activeTool]);
  
  // When whiteboard loads, set the whiteboard name state
  useEffect(() => {
    if (whiteboard && whiteboard.name) {
      setWhiteboardName(whiteboard.name);
    }
  }, [whiteboard]);
  
  // Handle laser pointer toggle
  const handleLaserPointerToggle = () => {
    if (!canvasInstanceRef.current) return;
    
    if (activeTool === 'laser') {
      // Disable laser pointer
      if (laserPointerCleanup) {
        fabricUtil.disableLaserPointer(canvasInstanceRef.current, laserPointerCleanup);
        setLaserPointerCleanup(null);
      }
    } else {
      // Enable laser pointer
      const cleanup = fabricUtil.enableLaserPointer(canvasInstanceRef.current);
      setLaserPointerCleanup(cleanup);
    }
  };
  
  // Handle flowchart shapes
  const handleFlowchartShapeSelect = (shapeType) => {
    if (!canvasInstanceRef.current) return;
    
    const canvas = canvasInstanceRef.current;
    
    // Add the flowchart shape
    fabricUtil.addFlowchartShape(canvas, shapeType, {
      left: canvas.getWidth() / 2,
      top: canvas.getHeight() / 2,
      fill: fillColor,
      stroke: strokeColor,
      strokeWidth,
      dashArray: getDashArray()
    });
    
    // Set tool back to select
    setActiveTool('select');
  };
  
  // Handle whiteboard rename
  const handleWhiteboardRename = async () => {
    if (!whiteboard) return;
    
    try {
      // Call API to update whiteboard name
      await updateWhiteboard(whiteboard._id, { name: whiteboardName });
      
      // Update local state
      setWhiteboard({ ...whiteboard, name: whiteboardName });
      setIsRenamingWhiteboard(false);
    } catch (error) {
      console.error('Error renaming whiteboard:', error);
    }
  };
  
  if (!whiteboard || !slides.length) {
    return <div>Loading...</div>;
  }
  
  return (
    <MainContentContainer>
      <WhiteboardHeader>
        {isRenamingWhiteboard ? (
          <WhiteboardNameInput
            ref={whiteboardNameInputRef}
            type="text"
            value={whiteboardName}
            onChange={(e) => setWhiteboardName(e.target.value)}
            onBlur={handleWhiteboardRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleWhiteboardRename();
              } else if (e.key === 'Escape') {
                setIsRenamingWhiteboard(false);
                setWhiteboardName(whiteboard.name);
              }
            }}
            autoFocus
          />
        ) : (
          <WhiteboardName onClick={() => setIsRenamingWhiteboard(true)}>
            {whiteboard?.name || 'Untitled Whiteboard'}
            <small>(click to edit)</small>
          </WhiteboardName>
        )}
      </WhiteboardHeader>
      
      <ToolbarWrapper className="toolbar-wrapper">
        <Toolbar
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          fillColor={fillColor}
          setFillColor={setFillColor}
          strokeColor={strokeColor}
          setStrokeColor={setStrokeColor}
          strokeWidth={strokeWidth}
          setStrokeWidth={setStrokeWidth}
          onSave={saveCurrentSlide}
          onClear={handleClearCanvas}
          isCustomShape={isCustomShape}
          setIsCustomShape={setIsCustomShape}
          brushType={brushType}
          setBrushType={setBrushType}
          strokeType={strokeType}
          setStrokeType={setStrokeType}
          onUndo={handleUndo}
          onRedo={handleRedo}
          zoomValue={zoomLevel}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onZoomReset={handleZoomReset}
          canUndo={canUndo}
          canRedo={canRedo}
          onExport={handleExport}
          onFlowchartShapeSelect={handleFlowchartShapeSelect}
          onLaserPointerToggle={handleLaserPointerToggle}
        />
      </ToolbarWrapper>
      
      <WhiteboardContainer>
        <SlidesList
          slides={slides}
          activeSlideIndex={activeSlideIndex}
          setActiveSlideIndex={handleSlideChange}
          onAddSlide={handleAddSlide}
          onRenameSlide={handleRenameSlide}
          onDeleteSlide={handleDeleteSlide}
        />
        
        <CanvasContainer>
          <canvas ref={canvasRef} id="whiteboard-canvas" />
          <SaveIndicator visible={saving}>
            {saving ? 'Saving...' : 'Saved!'}
          </SaveIndicator>
        </CanvasContainer>
        
        <ShapesLibrary
          customShapes={customShapes}
          onSelectShape={handleUseCustomShape}
          onSaveShape={handleSaveCustomShape}
          onDeleteShape={handleDeleteCustomShape}
          currentShape={currentCustomShape}
          isCustomShape={isCustomShape}
        />
      </WhiteboardContainer>
    </MainContentContainer>
  );
};

export default Whiteboard; 