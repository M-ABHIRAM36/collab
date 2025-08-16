import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { getWhiteboards, deleteWhiteboard } from '../services/api';
import { FiPlus, FiTrash, FiEdit } from 'react-icons/fi';

const DashboardContainer = styled.div`
  padding: 20px;
  width: 100%;
`;

const WhiteboardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 20px;
`;

const WhiteboardCard = styled.div`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  }
`;

const WhiteboardPreview = styled(Link)`
  display: block;
  height: 160px;
  background-color: #f9f9f9;
  border-bottom: 1px solid var(--border-color);
  position: relative;
`;

const WhiteboardInfo = styled.div`
  padding: 16px;
`;

const WhiteboardTitle = styled.h3`
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
`;

const WhiteboardDate = styled.p`
  margin: 0;
  font-size: 12px;
  color: #777;
`;

const WhiteboardActions = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
`;

const ActionButton = styled.button`
  background-color: transparent;
  color: #777;
  padding: 5px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease, color 0.3s ease;
  
  &:hover {
    background-color: #f5f5f5;
    color: var(--primary-color);
  }
  
  &.delete:hover {
    color: var(--accent-color);
  }
`;

const NewWhiteboardCard = styled(Link)`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  min-height: 250px;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  }
`;

const PlusIcon = styled(FiPlus)`
  font-size: 48px;
  color: var(--secondary-color);
  margin-bottom: 16px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 0;
`;

const Dashboard = ({ userId }) => {
  const [whiteboards, setWhiteboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchWhiteboards = async () => {
      try {
        setLoading(true);
        const data = await getWhiteboards(userId);
        setWhiteboards(data);
        setError(null);
      } catch (err) {
        setError('Failed to load whiteboards');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWhiteboards();
  }, [userId]);
  
  const handleDeleteWhiteboard = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm('Are you sure you want to delete this whiteboard?')) {
      try {
        await deleteWhiteboard(id);
        setWhiteboards(whiteboards.filter(wb => wb._id !== id));
      } catch (err) {
        console.error('Error deleting whiteboard:', err);
      }
    }
  };
  
  if (loading) {
    return <DashboardContainer>Loading...</DashboardContainer>;
  }
  
  if (error) {
    return <DashboardContainer>{error}</DashboardContainer>;
  }
  
  return (
    <DashboardContainer>
      <h1>My Whiteboards</h1>
      
      {whiteboards.length === 0 ? (
        <EmptyState>
          <h2>You don't have any whiteboards yet</h2>
          <p>Create your first whiteboard to get started!</p>
          <Link to="/whiteboard/new" className="btn">Create Whiteboard</Link>
        </EmptyState>
      ) : (
        <WhiteboardsGrid>
          <NewWhiteboardCard to="/whiteboard/new">
            <PlusIcon />
            <p>Create New Whiteboard</p>
          </NewWhiteboardCard>
          
          {whiteboards.map((whiteboard) => (
            <WhiteboardCard key={whiteboard._id}>
              <WhiteboardPreview to={`/whiteboard/${whiteboard._id}`} />
              <WhiteboardInfo>
                <WhiteboardTitle>{whiteboard.name}</WhiteboardTitle>
                <WhiteboardDate>
                  Last edited: {new Date(whiteboard.lastModified).toLocaleDateString()}
                </WhiteboardDate>
                <WhiteboardActions>
                  <ActionButton as={Link} to={`/whiteboard/${whiteboard._id}`}>
                    <FiEdit size={18} />
                  </ActionButton>
                  <ActionButton 
                    className="delete"
                    onClick={(e) => handleDeleteWhiteboard(whiteboard._id, e)}
                  >
                    <FiTrash size={18} />
                  </ActionButton>
                </WhiteboardActions>
              </WhiteboardInfo>
            </WhiteboardCard>
          ))}
        </WhiteboardsGrid>
      )}
    </DashboardContainer>
  );
};

export default Dashboard; 