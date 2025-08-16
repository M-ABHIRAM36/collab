import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';

const HeaderContainer = styled.header`
  height: var(--header-height);
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 10;
`;

const Logo = styled(Link)`
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary-color);
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Nav = styled.nav`
  display: flex;
  gap: 20px;
`;

const NavLink = styled(Link)`
  padding: 8px 12px;
  color: var(--text-color);
  position: relative;
  
  &:after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background-color: var(--primary-color);
    transform: scaleX(0);
    transition: transform 0.3s ease;
  }
  
  &.active:after, &:hover:after {
    transform: scaleX(1);
  }
`;

const NewButton = styled(Link)`
  background-color: var(--secondary-color);
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: #27ae60;
  }
`;

const Header = () => {
  const location = useLocation();
  
  return (
    <HeaderContainer>
      <Logo to="/">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 4H20V20H4V4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M4 9H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <path d="M9 4V20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        Whiteboard App
      </Logo>
      
      <Nav>
        <NavLink to="/" className={location.pathname === '/' ? 'active' : ''}>
          Dashboard
        </NavLink>
        <NewButton to="/whiteboard/new">New Whiteboard</NewButton>
      </Nav>
    </HeaderContainer>
  );
};

export default Header; 