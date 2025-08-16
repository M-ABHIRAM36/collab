import React from 'react';
import styled from 'styled-components';
import { FiSave, FiTrash } from 'react-icons/fi';

const ShapesContainer = styled.div`
  width: 220px;
  min-width: 200px;
  max-width: 250px;
  background-color: #fff;
  border-left: 1px solid var(--border-color);
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ShapesHeader = styled.div`
  padding: 12px 15px;
  background-color: #f5f5f5;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
`;

const ShapesGrid = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
  }
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #bbb;
  }
`;

const ShapeItem = styled.div`
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: #f9f9f9;
  height: 80px;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  
  &:hover {
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
    
    .shape-controls {
      opacity: 1;
    }
  }
`;

const ShapeControls = styled.div`
  position: absolute;
  top: 3px;
  right: 3px;
  display: flex;
  gap: 3px;
  opacity: 0;
  transition: opacity 0.2s ease;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 2px;
  padding: 1px;
  z-index: 5;
`;

const ControlButton = styled.button`
  background-color: transparent;
  border: none;
  padding: 2px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  
  &.delete:hover {
    color: var(--accent-color);
  }

  svg {
    width: 12px;
    height: 12px;
  }
`;

const ShapeName = styled.div`
  font-size: 12px;
  text-align: center;
  max-width: 90%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const NoShapesMessage = styled.div`
  padding: 20px;
  text-align: center;
  color: #888;
  grid-column: 1 / -1;
  font-size: 13px;
  line-height: 1.5;
`;

const CurrentShapeContainer = styled.div`
  padding: 15px;
  border-top: 1px solid var(--border-color);
  background-color: #f5f5f5;
`;

const CurrentShapeHeader = styled.div`
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const SaveShapeButton = styled.button`
  display: flex;
  align-items: center;
  gap: 5px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 10px 15px;
  margin-top: 10px;
  cursor: pointer;
  font-size: 14px;
  width: 100%;
  justify-content: center;
  font-weight: bold;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #2980b9;
    transform: translateY(-2px);
    box-shadow: 0 3px 5px rgba(0, 0, 0, 0.1);
  }
  
  &:disabled {
    background-color: #bdc3c7;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

const SaveStatus = styled.div`
  margin-top: 5px;
  font-size: 12px;
  color: ${props => props.canSave ? 'green' : 'orange'};
  text-align: center;
`;

const InputGroup = styled.div`
  margin-bottom: 10px;
`;

const Label = styled.label`
  display: block;
  font-size: 12px;
  margin-bottom: 4px;
`;

const Input = styled.input`
  width: 100%;
  padding: 6px 8px;
  font-size: 14px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
`;

const ShapesLibrary = ({ 
  customShapes, 
  onSelectShape, 
  onSaveShape, 
  onDeleteShape,
  currentShape,
  isCustomShape 
}) => {
  const [shapeName, setShapeName] = React.useState('');
  
  React.useEffect(() => {
    if (currentShape && currentShape.name) {
      setShapeName(currentShape.name);
    } else {
      setShapeName(`Shape ${customShapes.length + 1}`);
    }
  }, [currentShape, customShapes.length]);
  
  const canSaveShape = currentShape && isCustomShape && 
                       currentShape.points && 
                       currentShape.points.length >= 3;
  
  const handleSaveShape = () => {
    if (!canSaveShape) return;
    
    onSaveShape({
      ...currentShape,
      name: shapeName.trim() || `Shape ${customShapes.length + 1}`
    });
    
    setShapeName(`Shape ${customShapes.length + 2}`);
  };
  
  return (
    <ShapesContainer>
      <ShapesHeader>
        <h3>Custom Shapes</h3>
      </ShapesHeader>
      
      <ShapesGrid>
        {customShapes.length === 0 ? (
          <NoShapesMessage>
            No custom shapes yet. Draw a shape with the custom tool and save it.
          </NoShapesMessage>
        ) : (
          customShapes.map((shape, index) => (
            <ShapeItem key={index} onClick={() => onSelectShape(shape)}>
              <ShapeName>{shape.name}</ShapeName>
              
              <ShapeControls className="shape-controls">
                <ControlButton 
                  className="delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteShape(index);
                  }}
                  title="Delete"
                  type="button"
                >
                  <FiTrash />
                </ControlButton>
              </ShapeControls>
            </ShapeItem>
          ))
        )}
      </ShapesGrid>
      
      <CurrentShapeContainer>
        <CurrentShapeHeader>
          <span>Save Current Shape</span>
          {currentShape && <small style={{color: 'green'}}>{canSaveShape ? '✓ Ready' : ''}</small>}
        </CurrentShapeHeader>
        
        <InputGroup>
          <Label htmlFor="shapeName">Shape Name</Label>
          <Input
            id="shapeName"
            type="text"
            value={shapeName}
            onChange={(e) => setShapeName(e.target.value)}
            placeholder="Enter a name for your shape"
          />
        </InputGroup>
        
        <SaveShapeButton 
          onClick={handleSaveShape}
          disabled={!canSaveShape}
          type="button"
        >
          <FiSave />
          Save Shape
        </SaveShapeButton>
        
        <SaveStatus canSave={canSaveShape}>
          {!currentShape ? 'Draw a custom shape first' : 
           !canSaveShape ? 'Cannot save: Invalid shape' : 
           'Ready to save'}
        </SaveStatus>
      </CurrentShapeContainer>
    </ShapesContainer>
  );
};

export default ShapesLibrary; 