import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FiSquare, 
  FiCircle, 
  FiEdit, 
  FiType, 
  FiMove,
  FiMinus,
  FiSave,
  FiTrash2,
  FiImage,
  FiDroplet,
  FiBox,
  FiGrid,
  FiMoreHorizontal,
  FiChevronDown,
  FiLayers,
  FiRotateCcw,
  FiRotateCw,
  FiZoomIn,
  FiZoomOut,
  FiMaximize2,
  FiDownload,
  FiTarget,
  FiActivity
} from 'react-icons/fi';
import ColorPicker from './ColorPicker';

const ToolbarContainer = styled.div`
  height: var(--toolbar-height);
  min-height: 50px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 15px;
  overflow-x: auto;
  width: 100%;
  position: relative;
  z-index: 50;

  /* Hide scrollbar but allow scrolling */
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
`;

const ToolGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 15px;
  height: 100%;
  min-width: fit-content;
  position: relative;
  
  &:not(:last-child) {
    border-right: 1px solid var(--border-color);
  }
`;

const ToolButton = styled.button`
  background-color: ${props => props.active ? 'rgba(0, 0, 0, 0.1)' : 'transparent'};
  color: ${props => props.active ? 'var(--primary-color)' : 'var(--text-color)'};
  border: 1px solid ${props => props.active ? 'var(--primary-color)' : 'transparent'};
  border-radius: 4px;
  width: 36px;
  height: 36px;
  min-width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  padding: 0;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
    border-color: var(--border-color);
  }
  
  ${props => props.disabled && `
    opacity: 0.5;
    cursor: not-allowed;
    
    &:hover {
      background-color: transparent;
      border-color: transparent;
    }
  `}

  svg {
    width: 20px;
    height: 20px;
  }
`;

const ColorPickerGroup = styled.div`
  display: flex;
  gap: 15px;
  min-width: 100px;
`;

const BrushSizeInput = styled.input`
  width: 60px;
  min-width: 60px;
  text-align: center;
  height: 32px;
`;

const ToolbarLabel = styled.span`
  font-size: 12px;
  color: var(--text-color);
  white-space: nowrap;
`;

const Spacer = styled.div`
  flex: 1;
  min-width: 20px;
`;

const WidthControl = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const CustomShapeIcon = styled.svg`
  width: 20px;
  height: 20px;
`;

const TriangleIcon = styled.svg`
  width: 20px;
  height: 20px;
`;

const DiamondIcon = styled.svg`
  width: 20px;
  height: 20px;
`;

const DropdownContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const DropdownButton = styled.button`
  display: flex;
  align-items: center;
  gap: 5px;
  background-color: ${props => props.active ? 'rgba(0, 0, 0, 0.1)' : 'transparent'};
  color: ${props => props.active ? 'var(--primary-color)' : 'var(--text-color)'};
  border: 1px solid ${props => props.active ? 'var(--primary-color)' : 'transparent'};
  border-radius: 4px;
  padding: 5px 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
    border-color: var(--border-color);
  }
`;

const PopoverContainer = styled.div`
  position: fixed;
  z-index: 9999;
  top: calc(var(--header-height) + var(--toolbar-height) + 10px);
  left: 50%;
  transform: translateX(-50%);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.25);
  border-radius: 4px;
  background-color: white;
`;

const PopoverCover = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--z-index-dropdown-backdrop);
`;

const DropdownContent = styled.div`
  position: fixed;
  top: calc(var(--header-height) + var(--toolbar-height) + 10px);
  left: 50%;
  transform: translateX(-50%);
  background-color: white;
  min-width: 160px;
  box-shadow: 0px 8px 16px 0px rgba(0,0,0,0.2);
  z-index: var(--z-index-dropdown);
  border-radius: 4px;
  padding: 5px;
  max-height: 300px;
  overflow-y: auto;
`;

const DropdownItem = styled.button`
  width: 100%;
  text-align: left;
  background-color: ${props => props.active ? 'rgba(0, 0, 0, 0.1)' : 'transparent'};
  color: ${props => props.active ? 'var(--primary-color)' : 'var(--text-color)'};
  border: none;
  padding: 8px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 4px;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

const BrushStyleGroup = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
`;

const BrushStyleLabel = styled.span`
  font-size: 12px;
  font-weight: bold;
  margin-bottom: 5px;
  padding: 0 12px;
`;

const ZoomControls = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
`;

const ZoomText = styled.span`
  font-size: 14px;
  min-width: 60px;
  text-align: center;
`;

// Define brush types
const brushTypes = [
  { id: 'pencil', name: 'Pencil', icon: <FiEdit /> },
  { id: 'spray', name: 'Spray', icon: <FiDroplet /> },
  { id: 'circle', name: 'Circle', icon: <FiCircle /> },
  { id: 'pattern', name: 'Pattern', icon: <FiGrid /> },
  { id: 'layered', name: 'Layered', icon: <FiLayers /> }
];

// Define stroke types
const strokeTypes = [
  { id: 'solid', name: 'Solid', dashArray: [] },
  { id: 'dashed', name: 'Dashed', dashArray: [10, 5] },
  { id: 'dotted', name: 'Dotted', dashArray: [3, 3] },
  { id: 'dashdot', name: 'Dash-Dot', dashArray: [10, 5, 3, 5] },
  { id: 'longdash', name: 'Long Dash', dashArray: [20, 10] }
];

// Define shape types
const shapeTypes = [
  { id: 'rectangle', name: 'Rectangle', icon: <FiSquare /> },
  { id: 'ellipse', name: 'Circle', icon: <FiCircle /> },
  { id: 'line', name: 'Line', icon: <FiMinus /> },
  { 
    id: 'triangle', 
    name: 'Triangle', 
    icon: <TriangleIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L3 20h18z"/>
          </TriangleIcon> 
  },
  { 
    id: 'diamond', 
    name: 'Diamond', 
    icon: <DiamondIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2l10 10-10 10L2 12z"/>
          </DiamondIcon>
  },
  { 
    id: 'custom', 
    name: 'Custom Shape', 
    icon: <CustomShapeIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </CustomShapeIcon>
  }
];

// Define file export types
const exportTypes = [
  { id: 'png', name: 'PNG Image', description: 'Best for web use' },
  { id: 'jpeg', name: 'JPEG Image', description: 'Smaller file size' },
  { id: 'svg', name: 'SVG Vector', description: 'Scalable vector graphics' }
];

// Define flowchart shape types
const flowchartShapes = [
  { id: 'rectangle', name: 'Process', icon: <FiSquare /> },
  { id: 'diamond', name: 'Decision', icon: <DiamondIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2l10 10-10 10L2 12z"/>
          </DiamondIcon> },
  { id: 'ellipse', name: 'Terminal', icon: <FiCircle /> },
  { id: 'parallelogram', name: 'Input/Output', icon: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 4h14l-4 16H2z" />
  </svg> },
  { id: 'document', name: 'Document', icon: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4v16h16v-16h-16zM4 16c4 4 12 0 16 0" />
  </svg> },
  { id: 'cylinder', name: 'Database', icon: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v14c0 1.5 3.6 3 8 3s8-1.5 8-3V5" />
  </svg> }
];

const Toolbar = ({ 
  activeTool, 
  setActiveTool, 
  fillColor,
  setFillColor,
  strokeColor,
  setStrokeColor,
  strokeWidth,
  setStrokeWidth,
  onSave,
  onClear,
  isCustomShape,
  setIsCustomShape,
  // New props for enhanced brushes
  brushType = 'pencil',
  setBrushType = () => {},
  strokeType = 'solid',
  setStrokeType = () => {},
  // Undo, redo, zoom props
  onUndo = () => {},
  onRedo = () => {},
  zoomValue = 100,
  onZoomIn = () => {},
  onZoomOut = () => {},
  onZoomReset = () => {},
  canUndo = false,
  canRedo = false,
  // Export props
  onExport = () => {},
  // Flowchart props
  onFlowchartShapeSelect = () => {},
  // Laser pointer props
  onLaserPointerToggle = () => {}
}) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const brushDropdownRef = useRef(null);
  const strokeDropdownRef = useRef(null);
  const shapesDropdownRef = useRef(null);
  const exportDropdownRef = useRef(null);
  const flowchartDropdownRef = useRef(null);
  const brushBtnRef = useRef(null);
  const strokeBtnRef = useRef(null);
  const shapesBtnRef = useRef(null);
  const exportBtnRef = useRef(null);
  const flowchartBtnRef = useRef(null);
  
  useEffect(() => {
    // Add click outside handler
    const handleClickOutside = (event) => {
      if (
        (brushDropdownRef.current && !brushDropdownRef.current.contains(event.target) && 
        brushBtnRef.current && !brushBtnRef.current.contains(event.target)) ||
        (strokeDropdownRef.current && !strokeDropdownRef.current.contains(event.target) &&
        strokeBtnRef.current && !strokeBtnRef.current.contains(event.target)) ||
        (shapesDropdownRef.current && !shapesDropdownRef.current.contains(event.target) &&
        shapesBtnRef.current && !shapesBtnRef.current.contains(event.target)) ||
        (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target) &&
        exportBtnRef.current && !exportBtnRef.current.contains(event.target)) ||
        (flowchartDropdownRef.current && !flowchartDropdownRef.current.contains(event.target) &&
        flowchartBtnRef.current && !flowchartBtnRef.current.contains(event.target))
      ) {
        setOpenDropdown(null);
      }
    };
    
    // Add the event listener
    if (openDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    // Clean up
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdown]);
  
  const handleBrushSelect = (type) => {
    setBrushType(type);
    setActiveTool('brush');
    setOpenDropdown(null);
  };

  const handleStrokeSelect = (type) => {
    setStrokeType(type);
    setOpenDropdown(null);
  };

  const handleShapeSelect = (id) => {
    setActiveTool(id);
    setIsCustomShape(id === 'custom');
    setOpenDropdown(null);
  };

  const handleFlowchartShapeSelect = (shapeType) => {
    onFlowchartShapeSelect(shapeType);
    setOpenDropdown(null);
  };

  const getCurrentBrush = () => {
    return brushTypes.find(b => b.id === brushType) || brushTypes[0];
  };

  const getCurrentShape = () => {
    return shapeTypes.find(s => s.id === activeTool) || 
           (activeTool === 'select' ? { id: 'select', icon: <FiMove /> } : shapeTypes[0]);
  };

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <ToolbarContainer>
      <ToolGroup>
        <ToolButton 
          active={activeTool === 'select'} 
          onClick={() => setActiveTool('select')}
          title="Select"
          type="button"
        >
          <FiMove />
        </ToolButton>
      </ToolGroup>
      
      <ToolGroup>
        <DropdownContainer>
          <DropdownButton 
            ref={shapesBtnRef}
            active={['rectangle', 'ellipse', 'line', 'triangle', 'diamond', 'custom'].includes(activeTool)} 
            title="Shapes"
            onClick={() => toggleDropdown('shapes')}
            type="button"
          >
            {getCurrentShape().icon}
            <FiChevronDown />
          </DropdownButton>
          {openDropdown === 'shapes' && (
            <>
              <PopoverCover className="popover-cover" />
              <DropdownContent ref={shapesDropdownRef}>
                <BrushStyleGroup>
                  <BrushStyleLabel>Shapes</BrushStyleLabel>
                  {shapeTypes.map(shape => (
                    <DropdownItem 
                      key={shape.id} 
                      active={activeTool === shape.id}
                      onClick={() => handleShapeSelect(shape.id)}
                      type="button"
                    >
                      {shape.icon} {shape.name}
                    </DropdownItem>
                  ))}
                </BrushStyleGroup>
              </DropdownContent>
            </>
          )}
        </DropdownContainer>
      </ToolGroup>
      
      <ToolGroup>
        <DropdownContainer>
          <DropdownButton 
            ref={flowchartBtnRef}
            active={false} 
            title="Flowchart"
            onClick={() => toggleDropdown('flowchart')}
            type="button"
          >
            <FiActivity />
            <FiChevronDown />
          </DropdownButton>
          {openDropdown === 'flowchart' && (
            <>
              <PopoverCover className="popover-cover" />
              <DropdownContent ref={flowchartDropdownRef} style={{ minWidth: '200px' }}>
                <BrushStyleGroup>
                  <BrushStyleLabel>UML & Flowchart</BrushStyleLabel>
                  {flowchartShapes.map(shape => (
                    <DropdownItem 
                      key={shape.id} 
                      onClick={() => handleFlowchartShapeSelect(shape.id)}
                      type="button"
                    >
                      {shape.icon} {shape.name}
                    </DropdownItem>
                  ))}
                </BrushStyleGroup>
              </DropdownContent>
            </>
          )}
        </DropdownContainer>
        
        <ToolButton 
          active={activeTool === 'laser'} 
          onClick={() => {
            onLaserPointerToggle();
            setActiveTool(activeTool === 'laser' ? 'select' : 'laser');
          }}
          title="Laser Pointer"
          type="button"
        >
          <FiTarget />
        </ToolButton>
        
        <DropdownContainer>
          <DropdownButton 
            ref={brushBtnRef}
            active={activeTool === 'brush'} 
            title="Brush Options"
            onClick={() => toggleDropdown('brush')}
            type="button"
          >
            {getCurrentBrush().icon}
            <FiChevronDown />
          </DropdownButton>
          {openDropdown === 'brush' && (
            <>
              <PopoverCover className="popover-cover" />
              <DropdownContent ref={brushDropdownRef}>
                <BrushStyleGroup>
                  <BrushStyleLabel>Brush Types</BrushStyleLabel>
                  {brushTypes.map(type => (
                    <DropdownItem 
                      key={type.id} 
                      active={brushType === type.id}
                      onClick={() => handleBrushSelect(type.id)}
                      type="button"
                    >
                      {type.icon} {type.name}
                    </DropdownItem>
                  ))}
                </BrushStyleGroup>
              </DropdownContent>
            </>
          )}
        </DropdownContainer>

        <DropdownContainer>
          <DropdownButton 
            ref={strokeBtnRef}
            active={strokeType !== 'solid'} 
            title="Stroke Options"
            onClick={() => toggleDropdown('stroke')}
            type="button"
          >
            <FiMoreHorizontal />
            <FiChevronDown />
          </DropdownButton>
          {openDropdown === 'stroke' && (
            <>
              <PopoverCover className="popover-cover" />
              <DropdownContent ref={strokeDropdownRef}>
                <BrushStyleGroup>
                  <BrushStyleLabel>Line Styles</BrushStyleLabel>
                  {strokeTypes.map(type => (
                    <DropdownItem 
                      key={type.id} 
                      active={strokeType === type.id}
                      onClick={() => handleStrokeSelect(type.id)}
                      type="button"
                    >
                      {type.name}
                    </DropdownItem>
                  ))}
                </BrushStyleGroup>
              </DropdownContent>
            </>
          )}
        </DropdownContainer>
        
        <ToolButton 
          active={activeTool === 'text'} 
          onClick={() => {
            setActiveTool('text');
            setIsCustomShape(false);
          }}
          title="Text"
          type="button"
        >
          <FiType />
        </ToolButton>
        <ToolButton 
          active={activeTool === 'image'} 
          onClick={() => {
            setActiveTool('image');
            setIsCustomShape(false);
          }}
          title="Image"
          type="button"
        >
          <FiImage />
        </ToolButton>
      </ToolGroup>
      
      <ToolGroup>
        <ColorPickerGroup>
          <ColorPicker 
            color={fillColor} 
            onChange={setFillColor}
            label="Fill"
          />
          <ColorPicker 
            color={strokeColor} 
            onChange={setStrokeColor}
            label="Stroke"
          />
        </ColorPickerGroup>
        
        <WidthControl>
          <ToolbarLabel>Width</ToolbarLabel>
          <BrushSizeInput 
            type="number" 
            min="1" 
            max="50" 
            value={strokeWidth} 
            onChange={(e) => setStrokeWidth(parseInt(e.target.value) || 1)}
          />
        </WidthControl>
      </ToolGroup>

      <ToolGroup>
        <ToolButton 
          onClick={onUndo}
          title="Undo"
          type="button"
          disabled={!canUndo}
        >
          <FiRotateCcw />
        </ToolButton>
        <ToolButton 
          onClick={onRedo}
          title="Redo"
          type="button"
          disabled={!canRedo}
        >
          <FiRotateCw />
        </ToolButton>
      </ToolGroup>

      <ToolGroup>
        <ZoomControls>
          <ToolButton 
            onClick={onZoomOut}
            title="Zoom Out"
            type="button"
          >
            <FiZoomOut />
          </ToolButton>
          
          <ZoomText onClick={onZoomReset} title="Reset Zoom" style={{cursor: 'pointer'}}>
            {zoomValue}%
          </ZoomText>
          
          <ToolButton 
            onClick={onZoomIn}
            title="Zoom In"
            type="button"
          >
            <FiZoomIn />
          </ToolButton>
        </ZoomControls>
      </ToolGroup>
      
      <Spacer />
      
      <ToolGroup>
        <ToolButton 
          onClick={onSave}
          title="Save"
          type="button"
        >
          <FiSave />
        </ToolButton>
        
        <DropdownContainer>
          <DropdownButton 
            ref={exportBtnRef}
            title="Download"
            onClick={() => toggleDropdown('export')}
            type="button"
          >
            <FiDownload />
            <FiChevronDown />
          </DropdownButton>
          {openDropdown === 'export' && (
            <>
              <PopoverCover className="popover-cover" />
              <DropdownContent ref={exportDropdownRef} style={{ minWidth: '200px' }}>
                <BrushStyleGroup>
                  <BrushStyleLabel>Export As</BrushStyleLabel>
                  {exportTypes.map(type => (
                    <DropdownItem 
                      key={type.id} 
                      onClick={() => {
                        onExport(type.id);
                        setOpenDropdown(null);
                      }}
                      type="button"
                      className="export-item"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <FiDownload className="export-icon" /> 
                        <div>
                          <span>{type.name}</span>
                          <span className="export-description">{type.description}</span>
                        </div>
                      </div>
                    </DropdownItem>
                  ))}
                </BrushStyleGroup>
              </DropdownContent>
            </>
          )}
        </DropdownContainer>
        
        <ToolButton 
          onClick={onClear}
          title="Clear"
          type="button"
        >
          <FiTrash2 />
        </ToolButton>
      </ToolGroup>
    </ToolbarContainer>
  );
};

export default Toolbar; 