import React, { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useSession } from '../context/SessionContext';
import { sendCodeChange } from '../services/socket';

const languageOptions = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'sql', label: 'SQL' },
];

// Map file extensions to language IDs
const extensionToLanguage = {
  '.js': 'javascript',
  '.py': 'python',
  '.java': 'java',
  '.cpp': 'cpp',
  '.c': 'cpp',
  '.h': 'cpp',
  '.cs': 'csharp',
  '.php': 'php',
  '.rb': 'ruby',
  '.go': 'go',
  '.rs': 'rust',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.jsx': 'javascript',
  '.html': 'html',
  '.css': 'css',
  '.json': 'json',
  '.md': 'markdown',
  '.sql': 'sql',
};

// Map languages to file extensions (for new files)
const languageToExtension = {
  'javascript': '.js',
  'python': '.py',
  'java': '.java',
  'cpp': '.cpp',
  'csharp': '.cs',
  'php': '.php',
  'ruby': '.rb',
  'go': '.go',
  'rust': '.rs',
  'typescript': '.ts',
  'html': '.html',
  'css': '.css',
  'json': '.json',
  'markdown': '.md',
  'sql': '.sql'
};

const CodeEditor = ({ onFileSelect, activeFile, fullScreen = false }) => {
  const { 
    sessionId, 
    code, 
    setCode, 
    language, 
    setLanguage 
  } = useSession();
  
  const [fileName, setFileName] = useState('Untitled');
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showFolderPickerDialog, setShowFolderPickerDialog] = useState(false);
  const [editingExtension, setEditingExtension] = useState(false);

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const newFileInputRef = useRef(null);

  // Handle active file changes from file explorer
  useEffect(() => {
    if (activeFile && activeFile.name) {
      setFileName(activeFile.name);
      
      // Set language based on file extension
      const extension = `.${activeFile.name.split('.').pop()}`;
      if (extensionToLanguage[extension]) {
        setLanguage(extensionToLanguage[extension]);
      }
    }
  }, [activeFile, setLanguage]);

  // Handle editor mount
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Add key bindings for common operations
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      saveToFile();
    });
    
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyO, () => {
      fileInputRef.current.click();
    });
    
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyN, () => {
      openNewFileDialog();
    });
    
    // Add Alt+O shortcut for opening folder
    editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.KeyO, () => {
      openFolderDialog();
    });
  };

  // Handle code changes
  const handleCodeChange = (value) => {
    setCode(value);
    // Debounce code change to reduce socket events
    const timeoutId = setTimeout(() => {
      if (sessionId) {
        sendCodeChange(sessionId, value, language);
      }
    }, 500);
    
    return () => clearTimeout(timeoutId);
  };

  // Handle language changes
  const handleLanguageChange = (e) => {
    const newLanguage = e.target.value;
    setLanguage(newLanguage);
    
    // If filename is still the default, update extension based on language
    if (fileName === 'Untitled' || editingExtension) {
      updateFilenameExtension(newLanguage);
    }
    
    if (sessionId) {
      sendCodeChange(sessionId, code, newLanguage);
    }
  };

  // Update filename extension based on language
  const updateFilenameExtension = (newLanguage) => {
    if (languageToExtension[newLanguage]) {
      const baseName = fileName.includes('.') 
        ? fileName.substring(0, fileName.lastIndexOf('.'))
        : fileName;
      setFileName(`${baseName}${languageToExtension[newLanguage]}`);
      setEditingExtension(false);
    }
  };
  
  // Open file from computer
  const openFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Set file name
    setFileName(file.name);
    
    // Detect language from file extension
    const extension = `.${file.name.split('.').pop()}`;
    if (extensionToLanguage[extension]) {
      setLanguage(extensionToLanguage[extension]);
    }
    
    // Read file contents
    const reader = new FileReader();
    reader.onload = (event) => {
      const fileContent = event.target.result;
      setCode(fileContent);
      
      // Send to other users
      if (sessionId) {
        sendCodeChange(sessionId, fileContent, language);
      }
    };
    reader.readAsText(file);
    
    // Reset file input
    e.target.value = null;
  };
  
  // Open folder dialog
  const openFolderDialog = () => {
    setShowFolderPickerDialog(true);
    // Using setTimeout to ensure DOM is updated before clicking
    setTimeout(() => {
      if (folderInputRef.current) {
        folderInputRef.current.click();
      }
    }, 100);
  };
  
  // Handle folder selection
  const handleFolderSelect = (e) => {
    setShowFolderPickerDialog(false);
    // This will only work in Chrome and Edge with the webkitdirectory attribute
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    // Convert FileList to Array and process
    const fileArray = Array.from(files);
    
    // Structure the folder and files for the file explorer
    const folderStructure = buildFolderStructure(fileArray);
    
    // Pass folder structure to parent component
    if (onFileSelect && typeof onFileSelect === 'function') {
      onFileSelect({
        type: 'folder-structure',
        structure: folderStructure
      });
    }
    
    // Reset folder input
    e.target.value = null;
  };
  
  // Build folder structure from file list
  const buildFolderStructure = (files) => {
    const root = [];
    const folderMap = {};
    
    // Process each file
    files.forEach(file => {
      // Use webkitRelativePath for path information
      const pathParts = file.webkitRelativePath.split('/');
      const rootFolder = pathParts[0];
      
      // Create root folder if it doesn't exist
      if (!folderMap[rootFolder]) {
        const rootNode = { name: rootFolder, type: 'folder', children: [], isOpen: true };
        folderMap[rootFolder] = rootNode;
        root.push(rootNode);
      }
      
      // Build path incrementally
      let currentPath = rootFolder;
      let currentFolder = folderMap[rootFolder];
      
      // Start from index 1 to skip the root folder (already processed)
      for (let i = 1; i < pathParts.length - 1; i++) {
        const folderName = pathParts[i];
        currentPath = `${currentPath}/${folderName}`;
        
        if (!folderMap[currentPath]) {
          const newFolder = { name: folderName, type: 'folder', children: [], isOpen: false };
          folderMap[currentPath] = newFolder;
          currentFolder.children.push(newFolder);
        }
        
        currentFolder = folderMap[currentPath];
      }
      
      // Add file to the current folder
      if (pathParts.length > 1) {
        const fileName = pathParts[pathParts.length - 1];
        const extension = `.${fileName.split('.').pop()}`;
        
        currentFolder.children.push({
          name: fileName,
          type: 'file',
          language: extensionToLanguage[extension] || 'text',
          path: file.webkitRelativePath
        });
      }
    });
    
    return root;
  };
  
  // Open new file dialog
  const openNewFileDialog = () => {
    setShowNewFileDialog(true);
    setNewFileName('');
    setEditingExtension(true);
    
    // Focus the input after rendering
    setTimeout(() => {
      if (newFileInputRef.current) {
        newFileInputRef.current.focus();
      }
    }, 100);
  };
  
  // Create new file
  const createNewFile = () => {
    if (!newFileName.trim()) {
      alert('Please enter a file name');
      return;
    }
    
    let finalFileName = newFileName;
    
    // Add extension based on language if not present
    if (!finalFileName.includes('.') && languageToExtension[language]) {
      finalFileName = `${finalFileName}${languageToExtension[language]}`;
    }
    
    setFileName(finalFileName);
    setCode('');
    setShowNewFileDialog(false);
    
    // Detect language from extension
    const extension = `.${finalFileName.split('.').pop()}`;
    if (extensionToLanguage[extension]) {
      setLanguage(extensionToLanguage[extension]);
    }
    
    // Send to other users
    if (sessionId) {
      sendCodeChange(sessionId, '', language);
    }
    
    // Add to file explorer
    if (onFileSelect && typeof onFileSelect === 'function') {
      onFileSelect({
        type: 'new-file',
        file: {
          name: finalFileName,
          type: 'file',
          language: extensionToLanguage[extension] || language
        }
      });
    }
  };
  
  // Save to file
  const saveToFile = () => {
    // Create blob with current code
    const blob = new Blob([code], { type: 'text/plain' });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Make sure filename has proper extension
    let saveFileName = fileName;
    if (!saveFileName.includes('.') && languageToExtension[language]) {
      saveFileName = `${saveFileName}${languageToExtension[language]}`;
      setFileName(saveFileName);
    }
    
    link.download = saveFileName;
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  // Create new empty file
  const newFile = () => {
    if (code.trim() !== '') {
      if (!window.confirm('Discard current changes and create a new file?')) {
        return;
      }
    }
    
    openNewFileDialog();
  };

  return (
    <div className={`flex flex-col ${fullScreen ? 'h-full' : 'h-full'}`}>
      <div className="flex justify-between items-center px-3 py-2 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center">
          <h2 className="text-md font-semibold text-gray-300 mr-4">
            {fileName}
          </h2>
          <div className="flex space-x-2">
            <button 
              onClick={newFile}
              className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded hover:bg-gray-700"
              title="New File (Ctrl+N)"
            >
              New
            </button>
            <button 
              onClick={() => fileInputRef.current.click()}
              className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded hover:bg-gray-700"
              title="Open File (Ctrl+O)"
            >
              Open
            </button>
            <button 
              onClick={openFolderDialog}
              className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded hover:bg-gray-700"
              title="Open Folder (Alt+O)"
            >
              Folder
            </button>
            <button 
              onClick={saveToFile}
              className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded hover:bg-gray-700"
              title="Save File (Ctrl+S)"
            >
              Save
            </button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={openFile}
              accept=".js,.py,.java,.cpp,.c,.h,.cs,.php,.rb,.go,.rs,.ts,.tsx,.jsx,.html,.css,.json,.md,.sql,.txt"
            />
            <input
              ref={folderInputRef}
              type="file"
              className="hidden"
              onChange={handleFolderSelect}
              webkitdirectory="true"
              directory="true"
              multiple
            />
          </div>
        </div>
        <div className="flex items-center">
          <label className="text-xs text-gray-400 mr-2">Language:</label>
          <select
            className="px-2 py-1 text-xs bg-gray-800 text-gray-300 border border-gray-700 rounded"
            value={language}
            onChange={handleLanguageChange}
          >
            {languageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className={`editor-container flex-1 bg-gray-800 ${fullScreen ? 'h-[calc(100vh-120px)]' : 'h-full'}`}>
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleCodeChange}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
            cursorBlinking: 'smooth',
            folding: true,
            glyphMargin: true,
            lineDecorationsWidth: 5,
            renderIndentGuides: true,
            codeLens: true,
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
          }}
        />
      </div>
      
      {/* New File Dialog */}
      {showNewFileDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl w-96">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Create New File</h3>
            <div className="mb-4">
              <label className="block text-gray-300 text-sm font-medium mb-2">
                File Name:
              </label>
              <input
                ref={newFileInputRef}
                type="text"
                className="w-full px-3 py-2 text-gray-300 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') createNewFile();
                  if (e.key === 'Escape') setShowNewFileDialog(false);
                }}
                placeholder="Enter file name (e.g. main.py)"
              />
              <p className="text-xs text-gray-400 mt-1">
                Extension will be added automatically based on selected language if not specified
              </p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 text-sm text-gray-300 bg-gray-700 rounded hover:bg-gray-600"
                onClick={() => setShowNewFileDialog(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700"
                onClick={createNewFile}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Folder Picker Dialog - Only shown for browsers that don't support directory selection */}
      {showFolderPickerDialog && !('webkitdirectory' in HTMLInputElement.prototype) && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl w-96">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Open Folder</h3>
            <p className="text-gray-300 mb-4">
              Your browser doesn't support folder selection. Please select files individually or use Chrome/Edge for folder support.
            </p>
            <div className="flex justify-end">
              <button
                className="px-4 py-2 text-sm text-gray-300 bg-gray-700 rounded hover:bg-gray-600"
                onClick={() => setShowFolderPickerDialog(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeEditor; 