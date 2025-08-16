import React, { useState, useEffect, useRef } from 'react';
import { SketchPicker } from 'react-color';
import styled from 'styled-components';

const ColorPickerContainer = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const ColorButton = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 4px;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  background-color: ${props => props.color};
  padding: 0;
  margin: 0;
`;

const PopoverContainer = styled.div`
  position: fixed;
  z-index: var(--z-index-colorpicker);
  top: calc(var(--header-height) + var(--toolbar-height) + 10px);
  left: 50%;
  transform: translateX(-50%);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.25);
  border-radius: 4px;
  background-color: white;
  max-height: 80vh;
  overflow-y: auto;
`;

const PopoverCover = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--z-index-colorpicker-backdrop);
`;

const LabelText = styled.div`
  margin-bottom: 5px;
  font-size: 14px;
  color: var(--text-color);
  text-align: center;
`;

const ColorPicker = ({ color, onChange, label }) => {
  const [displayColorPicker, setDisplayColorPicker] = useState(false);
  const [currentColor, setCurrentColor] = useState(color);
  const pickerRef = useRef(null);
  const buttonRef = useRef(null);
  
  useEffect(() => {
    setCurrentColor(color);
  }, [color]);
  
  useEffect(() => {
    // Add click outside handler
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target) &&
          buttonRef.current && !buttonRef.current.contains(event.target)) {
        setDisplayColorPicker(false);
      }
    };
    
    // Add the event listener
    if (displayColorPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    // Clean up
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [displayColorPicker, pickerRef]);

  const handleClick = () => {
    setDisplayColorPicker(!displayColorPicker);
  };

  const handleChange = (newColor) => {
    setCurrentColor(newColor.hex);
    onChange(newColor.hex);
  };

  return (
    <ColorPickerContainer>
      <LabelText>{label}</LabelText>
      <ColorButton 
        ref={buttonRef}
        color={currentColor} 
        onClick={handleClick} 
        type="button"
      />
      {displayColorPicker && (
        <>
          <PopoverCover className="popover-cover" />
          <PopoverContainer ref={pickerRef}>
            <SketchPicker 
              color={currentColor} 
              onChange={handleChange} 
              disableAlpha={false}
              presetColors={[
                '#D0021B', '#F5A623', '#F8E71C', '#8B572A', '#7ED321', 
                '#417505', '#BD10E0', '#9013FE', '#4A90E2', '#50E3C2', 
                '#B8E986', '#000000', '#4A4A4A', '#9B9B9B', '#FFFFFF'
              ]}
            />
          </PopoverContainer>
        </>
      )}
    </ColorPickerContainer>
  );
};

export default ColorPicker; 