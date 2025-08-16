import React from 'react';
import styled from 'styled-components';
import { FiPlus, FiTrash, FiEdit } from 'react-icons/fi';

const SlidesContainer = styled.div`
  width: 200px;
  min-width: 180px;
  max-width: 220px;
  background-color: #fff;
  border-right: 1px solid var(--border-color);
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const SlidesListContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 10px;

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

const SlideItem = styled.div`
  border: 2px solid ${props => props.active ? 'var(--primary-color)' : 'transparent'};
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  position: relative;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  background-color: #f9f9f9;
  transition: all 0.2s ease;
  
  &:hover {
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
    
    .slide-controls {
      opacity: 1;
    }
  }
`;

const SlidePreview = styled.div`
  width: 100%;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 12px;
  border-radius: 3px;
  overflow: hidden;
  background: #ffffff;
  background-image: 
    linear-gradient(45deg, #f9f9f9 25%, transparent 25%),
    linear-gradient(-45deg, #f9f9f9 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #f9f9f9 75%),
    linear-gradient(-45deg, transparent 75%, #f9f9f9 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
`;

const SlideControls = styled.div`
  position: absolute;
  top: 5px;
  right: 5px;
  display: flex;
  gap: 5px;
  opacity: 0;
  transition: opacity 0.2s ease;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 4px;
  padding: 2px;
  z-index: 5;
`;

const ControlButton = styled.button`
  background-color: transparent;
  border: none;
  padding: 3px;
  border-radius: 2px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  
  &.delete:hover {
    color: var(--accent-color);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const SlideName = styled.div`
  padding: 8px;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  background-color: white;
  border-top: 1px solid var(--border-color);
  font-weight: ${props => props.active ? 'bold' : 'normal'};
`;

const SlidesHeader = styled.div`
  padding: 12px 15px;
  background-color: #f5f5f5;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
`;

const SlideActionsFooter = styled.div`
  padding: 10px;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f5f5f5;
`;

const AddSlideButton = styled.button`
  display: flex;
  align-items: center;
  gap: 5px;
  background-color: var(--secondary-color);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  width: 100%;
  justify-content: center;
  
  &:hover {
    background-color: #27ae60;
  }
`;

const RenameInput = styled.input`
  width: 100%;
  padding: 5px;
  border: 1px solid var(--primary-color);
  border-radius: 4px;
  font-size: 12px;
`;

const SlidesList = ({ 
  slides, 
  activeSlideIndex, 
  setActiveSlideIndex, 
  onAddSlide, 
  onRenameSlide, 
  onDeleteSlide 
}) => {
  const [editingSlideIndex, setEditingSlideIndex] = React.useState(null);
  const [slideName, setSlideName] = React.useState('');
  const renameInputRef = React.useRef(null);
  
  // Focus the rename input when it appears
  React.useEffect(() => {
    if (editingSlideIndex !== null && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingSlideIndex]);
  
  const handleStartRename = (index, name) => {
    setEditingSlideIndex(index);
    setSlideName(name);
  };
  
  const handleFinishRename = () => {
    if (editingSlideIndex !== null) {
      // Only rename if the name has actually changed and is not empty
      const trimmedName = slideName.trim();
      if (trimmedName && trimmedName !== slides[editingSlideIndex].name) {
        onRenameSlide(editingSlideIndex, trimmedName);
      } else if (!trimmedName) {
        // If name is empty, revert to original
        setSlideName(slides[editingSlideIndex].name);
      }
      setEditingSlideIndex(null);
    }
  };
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleFinishRename();
    } else if (e.key === 'Escape') {
      // Cancel rename on Escape
      setEditingSlideIndex(null);
      setSlideName(slides[editingSlideIndex].name);
    }
  };
  
  const handleDelete = (index) => {
    // Confirm before deleting
    if (window.confirm(`Are you sure you want to delete slide "${slides[index].name}"?`)) {
      onDeleteSlide(index);
    }
  };
  
  return (
    <SlidesContainer>
      <SlidesHeader>
        <h3>Slides</h3>
      </SlidesHeader>
      
      <SlidesListContainer>
        {slides.map((slide, index) => (
          <SlideItem
            key={slide.id}
            active={index === activeSlideIndex}
            onClick={() => setActiveSlideIndex(index)}
          >
            <SlidePreview>
              {/* This would be a thumbnail of the slide in a real app */}
              Slide {index + 1}
            </SlidePreview>
            
            <SlideControls className="slide-controls">
              <ControlButton 
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartRename(index, slide.name);
                }}
                title="Rename"
                type="button"
              >
                <FiEdit size={16} />
              </ControlButton>
              
              <ControlButton 
                className="delete"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(index);
                }}
                disabled={slides.length <= 1}
                title={slides.length <= 1 ? "Cannot delete the only slide" : "Delete"}
                type="button"
              >
                <FiTrash size={16} />
              </ControlButton>
            </SlideControls>
            
            <SlideName active={index === activeSlideIndex}>
              {editingSlideIndex === index ? (
                <RenameInput
                  ref={renameInputRef}
                  value={slideName}
                  onChange={(e) => setSlideName(e.target.value)}
                  onBlur={handleFinishRename}
                  onKeyDown={handleKeyDown}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              ) : (
                slide.name
              )}
            </SlideName>
          </SlideItem>
        ))}
      </SlidesListContainer>
      
      <SlideActionsFooter>
        <AddSlideButton onClick={onAddSlide} type="button">
          <FiPlus size={16} />
          Add Slide
        </AddSlideButton>
      </SlideActionsFooter>
    </SlidesContainer>
  );
};

export default SlidesList; 