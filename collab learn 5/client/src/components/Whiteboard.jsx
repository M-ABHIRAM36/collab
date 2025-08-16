import React, { useEffect, useState, useRef } from 'react';
import { useSession } from '../context/SessionContext';
import { sendWhiteboardUpdate } from '../services/socket';
import { fabric } from 'fabric';
import './Whiteboard.css';

// Create a custom Whiteboard component that uses Fabric.js for drawing and collaboration
const Whiteboard = ({ fullScreen = false }) => {
  const { sessionId, whiteboardData } = useSession();
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  
  // Initialize the canvas once
  useEffect(() => {
    // Function to handle canvas changes
    function handleChange() {
      if (!canvasRef.current || !sessionId) return;
      
      const objects = canvasRef.current.toJSON().objects;
      sendWhiteboardUpdate(sessionId, {
        elements: objects,
        appState: { viewBackgroundColor: '#121212' }
      });
    }
    
    if (!canvasRef.current) {
      // Create initial canvas element
      const canvas = new fabric.Canvas('fabric-canvas', {
        backgroundColor: '#121212',
        width: 800,
        height: 600,
        isDrawingMode: false
      });
      
      canvasRef.current = canvas;
      
      // Load data if available
      if (whiteboardData && whiteboardData.elements && whiteboardData.elements.length > 0) {
        try {
          canvas.loadFromJSON({ objects: whiteboardData.elements }, () => {
            canvas.renderAll();
          });
        } catch (error) {
          console.error('Error loading whiteboard data:', error);
        }
      }
      
      // Set up event handlers
      canvas.on('object:modified', handleChange);
      canvas.on('object:added', handleChange);
      canvas.on('object:removed', handleChange);
      canvas.on('path:created', handleChange);
      
      // Set up resize handler
      const handleResize = () => {
        if (containerRef.current) {
          canvas.setWidth(containerRef.current.clientWidth);
          canvas.setHeight(containerRef.current.clientHeight);
          canvas.renderAll();
        }
      };
      
      // Initial resize
      setTimeout(() => {
        handleResize();
        setLoading(false);
      }, 100);
      
      window.addEventListener('resize', handleResize);
      
      // Cleanup
      return () => {
        window.removeEventListener('resize', handleResize);
        if (canvas) {
          canvas.off('object:modified', handleChange);
          canvas.off('object:added', handleChange);
          canvas.off('object:removed', handleChange);
          canvas.off('path:created', handleChange);
          
          try {
            canvas.dispose();
          } catch (err) {
            console.error("Error disposing canvas:", err);
          }
          
          canvasRef.current = null;
        }
      };
    }
  }, [sessionId, whiteboardData]);
  
  // Drawing tools
  function setDrawingMode() {
    if (canvasRef.current) {
      canvasRef.current.isDrawingMode = true;
      canvasRef.current.freeDrawingBrush.width = 3;
      canvasRef.current.freeDrawingBrush.color = '#ffffff';
    }
  }
  
  function setSelectMode() {
    if (canvasRef.current) {
      canvasRef.current.isDrawingMode = false;
    }
  }
  
  function addRectangle() {
    if (canvasRef.current) {
      const rect = new fabric.Rect({
        left: 100,
        top: 100,
        fill: '#3498db',
        width: 100,
        height: 100,
      });
      canvasRef.current.add(rect);
      canvasRef.current.setActiveObject(rect);
    }
  }
  
  function addCircle() {
    if (canvasRef.current) {
      const circle = new fabric.Circle({
        left: 100,
        top: 100,
        fill: '#e74c3c',
        radius: 50,
      });
      canvasRef.current.add(circle);
      canvasRef.current.setActiveObject(circle);
    }
  }
  
  function addText() {
    if (canvasRef.current) {
      const text = new fabric.IText('Text', {
        left: 100,
        top: 100,
        fontFamily: 'Arial',
        fill: '#ffffff',
        fontSize: 24
      });
      canvasRef.current.add(text);
      canvasRef.current.setActiveObject(text);
    }
  }
  
  function deleteSelected() {
    if (canvasRef.current) {
      const active = canvasRef.current.getActiveObject();
      if (active) {
        canvasRef.current.remove(active);
      }
    }
  }
  
  function clearCanvas() {
    if (canvasRef.current) {
      canvasRef.current.clear();
      canvasRef.current.setBackgroundColor('#121212', canvasRef.current.renderAll.bind(canvasRef.current));
    }
  }

  return (
    <div className="whiteboard-container">
      <div className="whiteboard-header bg-gray-900 px-4 py-2 flex items-center justify-between">
        <h3 className="font-semibold text-gray-300">Fabric.js Whiteboard</h3>
        <div className="flex space-x-2">
          <button onClick={setDrawingMode} className="px-2 py-1 bg-blue-600 text-xs rounded hover:bg-blue-700">Draw</button>
          <button onClick={setSelectMode} className="px-2 py-1 bg-blue-600 text-xs rounded hover:bg-blue-700">Select</button>
          <button onClick={addRectangle} className="px-2 py-1 bg-blue-600 text-xs rounded hover:bg-blue-700">Rectangle</button>
          <button onClick={addCircle} className="px-2 py-1 bg-blue-600 text-xs rounded hover:bg-blue-700">Circle</button>
          <button onClick={addText} className="px-2 py-1 bg-blue-600 text-xs rounded hover:bg-blue-700">Text</button>
          <button onClick={deleteSelected} className="px-2 py-1 bg-red-600 text-xs rounded hover:bg-red-700">Delete</button>
          <button onClick={clearCanvas} className="px-2 py-1 bg-red-600 text-xs rounded hover:bg-red-700">Clear All</button>
        </div>
      </div>
      <div className="whiteboard-content" ref={containerRef}>
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-80 z-10">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-300">Loading Whiteboard...</p>
            </div>
          </div>
        ) : null}
        <canvas id="fabric-canvas"></canvas>
      </div>
    </div>
  );
};

export default Whiteboard; 
