import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import CodeEditor from '../components/CodeEditor';
import ChatBox from '../components/ChatBox';
import ExecutionResult from '../components/ExecutionResult';
import Whiteboard from '../components/Whiteboard';

// File Explorer component
const FileExplorer = ({ fileTree, onFileClick, onCreateFolder, onCreateFile }) => {
  const [tree, setTree] = useState(fileTree || []);
  const [contextMenu, setContextMenu] = useState(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingPath, setEditingPath] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  
  // Update tree when fileTree prop changes
  useEffect(() => {
    if (fileTree) {
      setTree(fileTree);
    }
  }, [fileTree]);
  
  const toggleFolder = (path) => {
    const newTree = [...tree];
    
    const findAndToggle = (items, pathParts) => {
      const current = pathParts[0];
      
      for (let i = 0; i < items.length; i++) {
        if (items[i].name === current) {
          if (pathParts.length === 1) {
            // Toggle the folder
            items[i].isOpen = !items[i].isOpen;
            return true;
          } else if (items[i].children) {
            // Go deeper into the tree
            return findAndToggle(items[i].children, pathParts.slice(1));
          }
        }
      }
      return false;
    };
    
    findAndToggle(newTree, path.split('/'));
    setTree(newTree);
  };
  
  const handleContextMenu = (e, path, item) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      path: path,
      type: item.type
    });
    setSelectedPath(path);
  };
  
  const closeContextMenu = () => {
    setContextMenu(null);
  };
  
  const handleCreateFolder = (path) => {
    setContextMenu(null);
    setEditingPath(path);
    setNewFolderName('');
    
    // Focus the input after rendering
    setTimeout(() => {
      const inputElement = document.querySelector(`input[data-path="${path}"]`);
      if (inputElement) {
        inputElement.focus();
      }
    }, 100);
  };
  
  const submitNewFolder = (path) => {
    if (!newFolderName.trim()) {
      setEditingPath(null);
      return;
    }
    
    // Call parent handler
    if (onCreateFolder) {
      onCreateFolder(path, newFolderName);
    }
    
    setEditingPath(null);
    setNewFolderName('');
  };
  
  const handleCreateFile = (path) => {
    setContextMenu(null);
    
    // Call parent handler
    if (onCreateFile) {
      onCreateFile(path);
    }
  };
  
  const renderTree = (items, path = '') => {
    return items.map(item => {
      const itemPath = path ? `${path}/${item.name}` : item.name;
      
      if (item.type === 'folder') {
        return (
          <div key={itemPath} className="pl-2">
            <div
              className={`flex items-center py-0.5 hover:bg-gray-700 cursor-pointer ${selectedPath === itemPath ? 'bg-gray-700' : ''}`}
              onClick={() => toggleFolder(itemPath)}
              onContextMenu={(e) => handleContextMenu(e, itemPath, item)}
            >
              <span className="text-gray-400 mr-1">
                {item.isOpen ? '▼' : '►'}
              </span>
              <span className="text-blue-300">📁 {item.name}</span>
            </div>
            
            {/* New folder input */}
            {editingPath === itemPath && (
              <div className="ml-6 mt-1 flex items-center">
                <input
                  type="text"
                  className="py-0.5 px-2 bg-gray-700 text-gray-200 text-sm rounded border border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitNewFolder(itemPath);
                    if (e.key === 'Escape') setEditingPath(null);
                  }}
                  placeholder="New folder name"
                  autoFocus
                  data-path={itemPath}
                />
                <button
                  className="ml-1 text-xs text-blue-400 hover:text-blue-300"
                  onClick={() => submitNewFolder(itemPath)}
                >
                  ✓
                </button>
                <button
                  className="ml-1 text-xs text-red-400 hover:text-red-300"
                  onClick={() => setEditingPath(null)}
                >
                  ✕
                </button>
              </div>
            )}
            
            {item.isOpen && item.children && (
              <div className="ml-2 border-l border-gray-700">
                {renderTree(item.children, itemPath)}
              </div>
            )}
          </div>
        );
      } else {
        return (
          <div
            key={itemPath}
            className={`pl-4 py-0.5 hover:bg-gray-700 cursor-pointer flex items-center ${selectedPath === itemPath ? 'bg-gray-700' : ''}`}
            onClick={() => onFileClick(item)}
            onContextMenu={(e) => handleContextMenu(e, itemPath, item)}
          >
            <span className="text-gray-300">📄 {item.name}</span>
          </div>
        );
      }
    });
  };
  
  // Handle clicks outside context menu to close it
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (contextMenu) {
        closeContextMenu();
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenu]);
  
  return (
    <div className="h-full text-sm overflow-y-auto bg-gray-800 relative" onClick={(e) => e.stopPropagation()}>
      <div className="p-2 text-gray-300 font-semibold border-b border-gray-700 flex justify-between items-center">
        <span>EXPLORER</span>
        <div className="flex space-x-1">
          <button 
            className="text-gray-400 hover:text-gray-200 text-xs p-1"
            onClick={() => handleCreateFolder('')}
            title="New Folder"
          >
            📁+
          </button>
          <button 
            className="text-gray-400 hover:text-gray-200 text-xs p-1"
            onClick={() => handleCreateFile('')}
            title="New File"
          >
            📄+
          </button>
        </div>
      </div>
      <div className="p-2">
        {tree.length > 0 ? (
          renderTree(tree)
        ) : (
          <div className="text-gray-400 italic text-xs mt-4 text-center">
            <p>No files yet.</p>
            <p className="mt-2">Use "Open Folder" or "New File" buttons to get started.</p>
          </div>
        )}
      </div>
      
      {/* New folder input at root level */}
      {editingPath === '' && (
        <div className="p-2 mt-1 flex items-center">
          <input
            type="text"
            className="py-0.5 px-2 bg-gray-700 text-gray-200 text-sm rounded border border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 w-full"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitNewFolder('');
              if (e.key === 'Escape') setEditingPath(null);
            }}
            placeholder="New folder name"
            autoFocus
            data-path=""
          />
          <button
            className="ml-1 text-xs text-blue-400 hover:text-blue-300"
            onClick={() => submitNewFolder('')}
          >
            ✓
          </button>
          <button
            className="ml-1 text-xs text-red-400 hover:text-red-300"
            onClick={() => setEditingPath(null)}
          >
            ✕
          </button>
        </div>
      )}
      
      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="absolute z-10 bg-gray-800 border border-gray-700 shadow-lg rounded"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <ul className="py-1">
            {contextMenu.type === 'folder' && (
              <>
                <li 
                  className="px-4 py-1 text-gray-300 hover:bg-gray-700 cursor-pointer"
                  onClick={() => handleCreateFolder(contextMenu.path)}
                >
                  New Folder
                </li>
                <li 
                  className="px-4 py-1 text-gray-300 hover:bg-gray-700 cursor-pointer"
                  onClick={() => handleCreateFile(contextMenu.path)}
                >
                  New File
                </li>
              </>
            )}
            <li 
              className="px-4 py-1 text-gray-300 hover:bg-gray-700 cursor-pointer opacity-50" // Disabled for now
            >
              Rename
            </li>
            <li 
              className="px-4 py-1 text-red-400 hover:bg-gray-700 cursor-pointer opacity-50" // Disabled for now
            >
              Delete
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

const SessionPage = () => {
  const { id: sessionId } = useParams();
  const navigate = useNavigate();
  const { 
    setSessionId, 
    username,
    isConnected, 
    isLoading, 
    error 
  } = useSession();
  
  // Refs for section navigation
  const codeEditorRef = useRef(null);
  const chatRef = useRef(null);
  const whiteboardRef = useRef(null);
  
  // Section states
  const [activeSection, setActiveSection] = useState('code'); // 'code', 'chat', 'whiteboard'
  
  // State for components
  const [sidebarWidth, setSidebarWidth] = useState(30); // percentage
  const [showFileExplorer, setShowFileExplorer] = useState(true);
  const [fileExplorerWidth, setFileExplorerWidth] = useState(15); // percentage
  const [fileTree, setFileTree] = useState([
    { 
      name: 'workspace', 
      type: 'folder', 
      isOpen: true,
      children: [
        { name: 'main.js', type: 'file', language: 'javascript' },
        { name: 'index.html', type: 'file', language: 'html' },
      ]
    }
  ]);
  const [activeFile, setActiveFile] = useState(null);

  // Set session ID from URL parameter
  useEffect(() => {
    if (sessionId) {
      setSessionId(sessionId);
    }
  }, [sessionId, setSessionId]);

  // Handle case when user name is not set
  useEffect(() => {
    const storedUsername = localStorage.getItem('collablearn-username');
    
    if (!username && !storedUsername) {
      // Redirect to home page if no username
      navigate('/');
    }
  }, [username, navigate]);
  
  // Scroll to section function
  const scrollToSection = (section) => {
    setActiveSection(section);
    
    let targetRef = null;
    switch (section) {
      case 'code':
        targetRef = codeEditorRef;
        break;
      case 'chat':
        targetRef = chatRef;
        break;
      case 'whiteboard':
        targetRef = whiteboardRef;
        break;
      default:
        targetRef = codeEditorRef;
    }
    
    if (targetRef && targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Resizer for sidebar
  const startSidebarResize = (e) => {
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    
    const onMouseMove = (moveEvent) => {
      const containerWidth = document.body.clientWidth;
      const newWidth = startWidth + ((moveEvent.clientX - startX) / containerWidth * 100);
      // Clamp sidebar width between 15% and 50%
      const clampedWidth = Math.max(15, Math.min(50, newWidth));
      setSidebarWidth(clampedWidth);
    };
    
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  // Resizer for file explorer
  const startFileExplorerResize = (e) => {
    const startX = e.clientX;
    const startWidth = fileExplorerWidth;
    
    const onMouseMove = (moveEvent) => {
      const containerWidth = document.body.clientWidth;
      const newWidth = startWidth + ((moveEvent.clientX - startX) / containerWidth * 100);
      // Clamp file explorer width between 10% and 30%
      const clampedWidth = Math.max(10, Math.min(30, newWidth));
      setFileExplorerWidth(clampedWidth);
    };
    
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };
  
  // Handle file click in the explorer
  const handleFileClick = (file) => {
    console.log('File clicked:', file);
    // Set the active file to update the editor
    setActiveFile(file);
  };
  
  // Handle file operations from code editor
  const handleFileOperation = useCallback((data) => {
    if (data.type === 'folder-structure') {
      // Replace the entire file tree with the new structure
      setFileTree(data.structure);
    } else if (data.type === 'new-file') {
      // Add a new file to the root by default
      const newFile = data.file;
      setFileTree(prevTree => {
        if (prevTree.length === 0) {
          return [{ 
            name: 'workspace', 
            type: 'folder', 
            isOpen: true,
            children: [newFile]
          }];
        }
        
        // Find the first folder and add the file there
        const updatedTree = [...prevTree];
        const firstFolder = updatedTree.find(item => item.type === 'folder');
        if (firstFolder) {
          firstFolder.children = [...(firstFolder.children || []), newFile];
          firstFolder.isOpen = true;
        } else {
          // If no folder exists, add the file to the root
          updatedTree.push(newFile);
        }
        
        return updatedTree;
      });
      
      // Set as active file
      setActiveFile(newFile);
    }
  }, []);
  
  // Handle creating a new folder
  const handleCreateFolder = (path, folderName) => {
    setFileTree(prevTree => {
      const newTree = [...prevTree];
      
      // If path is empty, add at the root
      if (!path) {
        newTree.push({
          name: folderName,
          type: 'folder',
          isOpen: true,
          children: []
        });
        return newTree;
      }
      
      // Helper function to find and update the folder structure
      const addFolderAt = (items, pathParts, index = 0) => {
        if (index >= pathParts.length) {
          // We've reached the path, add the new folder
          items.push({
            name: folderName,
            type: 'folder',
            isOpen: true,
            children: []
          });
          return true;
        }
        
        const current = pathParts[index];
        for (let i = 0; i < items.length; i++) {
          if (items[i].name === current && items[i].type === 'folder') {
            // Make sure children exists
            if (!items[i].children) items[i].children = [];
            
            // Go deeper in the tree
            if (index === pathParts.length - 1) {
              // We found the folder where to add the new folder
              items[i].children.push({
                name: folderName,
                type: 'folder',
                isOpen: true,
                children: []
              });
              return true;
            } else {
              return addFolderAt(items[i].children, pathParts, index + 1);
            }
          }
        }
        return false;
      };
      
      addFolderAt(newTree, path.split('/'));
      return newTree;
    });
  };
  
  // Handle creating a new file from context menu
  const handleCreateFile = (path) => {
    // We'll use the CodeEditor's dialog for creating the file
    // Just tell the parent where to add the file
    console.log('Create file in path:', path);
    
    // For now just call the onFileOperation handler directly
    // In a real app, this would be tied to a modal that gets the filename
    const newFile = {
      name: 'new_file.js',
      type: 'file',
      language: 'javascript'
    };
    
    if (!path) {
      // Add at root
      handleFileOperation({
        type: 'new-file',
        file: newFile
      });
      return;
    }
    
    // Add file to specific folder
    setFileTree(prevTree => {
      const newTree = [...prevTree];
      
      // Helper function to find and update the folder structure
      const addFileAt = (items, pathParts, index = 0) => {
        if (index >= pathParts.length) return false;
        
        const current = pathParts[index];
        for (let i = 0; i < items.length; i++) {
          if (items[i].name === current && items[i].type === 'folder') {
            // Make sure children exists
            if (!items[i].children) items[i].children = [];
            
            // If this is the target folder, add the file
            if (index === pathParts.length - 1) {
              items[i].children.push(newFile);
              return true;
            } else {
              // Go deeper in the tree
              return addFileAt(items[i].children, pathParts, index + 1);
            }
          }
        }
        return false;
      };
      
      addFileAt(newTree, path.split('/'));
      return newTree;
    });
    
    // Set as active file
    setActiveFile(newFile);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading session...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-red-500 text-3xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-3">Error</h2>
          <p className="mb-4 text-gray-700">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary text-white rounded-md"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-300">
      {/* Fixed top navbar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gray-800 py-2 px-4 flex justify-between items-center border-b border-gray-700 shadow-md">
        <div className="flex items-center">
          <h1 className="text-xl font-bold text-white">CollabLearn</h1>
          <div className="ml-8 text-sm">
            Session: <span className="font-mono text-blue-400">{sessionId}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button 
              onClick={() => scrollToSection('code')}
              className={`px-3 py-1 rounded-md text-sm ${activeSection === 'code' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >
              VS Code Editor
            </button>
            <button 
              onClick={() => scrollToSection('chat')}
              className={`px-3 py-1 rounded-md text-sm ${activeSection === 'chat' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >
              Chat
            </button>
            <button 
              onClick={() => scrollToSection('whiteboard')}
              className={`px-3 py-1 rounded-md text-sm ${activeSection === 'whiteboard' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >
              Whiteboard
            </button>
          </div>
          <div className={`px-2 py-1 text-xs rounded-full ${isConnected ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
          <div className="text-sm">
            <span className="font-semibold text-blue-400">{username}</span>
          </div>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to leave this session?')) {
                navigate('/');
              }
            }}
            className="px-3 py-1 bg-gray-700 text-gray-300 rounded-md text-sm hover:bg-gray-600"
          >
            Leave Session
          </button>
        </div>
      </div>
      
      {/* Main content - each section is full height */}
      <div className="pt-14"> {/* Add padding for fixed navbar */}
        {/* VS Code Editor Section */}
        <section 
          ref={codeEditorRef} 
          className="min-h-screen flex flex-col"
          id="code-section"
        >
          <div className="bg-gray-800 py-2 px-4 border-b border-gray-700">
            <h2 className="font-semibold">VS Code Editor</h2>
          </div>
          
          <div className="flex flex-1 overflow-hidden">
            {/* File Explorer */}
            {showFileExplorer && (
              <div 
                className="bg-gray-800 overflow-hidden"
                style={{ width: `${fileExplorerWidth}%` }}
              >
                <FileExplorer 
                  fileTree={fileTree}
                  onFileClick={handleFileClick}
                  onCreateFolder={handleCreateFolder} 
                  onCreateFile={handleCreateFile}
                />
              </div>
            )}
            
            {/* File Explorer resize handle */}
            {showFileExplorer && (
              <div 
                className="w-1 bg-gray-700 hover:bg-blue-500 cursor-col-resize"
                onMouseDown={startFileExplorerResize}
              ></div>
            )}
            
            {/* Toggle File Explorer button */}
            <div className="absolute top-20 left-2 z-10">
              <button
                onClick={() => setShowFileExplorer(!showFileExplorer)}
                className="p-1 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
                title={showFileExplorer ? "Hide Explorer" : "Show Explorer"}
              >
                {showFileExplorer ? "◀" : "▶"}
              </button>
            </div>
            
            {/* Code editor */}
            <div 
              className="bg-gray-800 overflow-hidden"
              style={{ width: `${showFileExplorer ? 100 - fileExplorerWidth - sidebarWidth : 100 - sidebarWidth}%` }}
            >
              <CodeEditor 
                onFileSelect={handleFileOperation}
                activeFile={activeFile}
                fullScreen={true}
              />
            </div>
            
            {/* Sidebar resize handle */}
            <div 
              className="w-1 bg-gray-700 hover:bg-blue-500 cursor-col-resize"
              onMouseDown={startSidebarResize}
            ></div>
            
            {/* Sidebar */}
            <div 
              className="bg-gray-800 flex flex-col overflow-hidden"
              style={{ width: `${sidebarWidth}%` }}
            >
              {/* Execution result */}
              <div className="h-full">
                <ExecutionResult fullScreen={true} />
              </div>
            </div>
          </div>
        </section>
        
        {/* Chat Section */}
        <section 
          ref={chatRef} 
          className="min-h-screen flex flex-col"
          id="chat-section"
        >
          <div className="bg-gray-800 py-2 px-4 border-b border-gray-700">
            <h2 className="font-semibold">Collaborative Chat</h2>
          </div>
          
          <div className="flex-1">
            <ChatBox fullScreen={true} />
          </div>
        </section>
        
        {/* Whiteboard Section */}
        <section 
          ref={whiteboardRef} 
          className="min-h-screen"
          id="whiteboard-section"
        >
          <Whiteboard fullScreen={true} />
        </section>
      </div>
      
      {/* Quick navigation buttons (fixed at bottom right) */}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => scrollToSection('code')}
          className="p-2 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700"
          title="Go to VS Code Editor"
        >
          💻
        </button>
        <button
          onClick={() => scrollToSection('chat')}
          className="p-2 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700"
          title="Go to Chat"
        >
          💬
        </button>
        <button
          onClick={() => scrollToSection('whiteboard')}
          className="p-2 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700"
          title="Go to Whiteboard"
        >
          🖌️
        </button>
      </div>
    </div>
  );
};

export default SessionPage; 