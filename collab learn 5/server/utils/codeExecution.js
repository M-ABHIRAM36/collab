const axios = require('axios');

// Piston API for code execution
const PISTON_API = 'https://emkc.org/api/v2/piston';

// Map frontend language names to Piston API language names
const languageMap = {
  javascript: 'nodejs',
  python: 'python3',
  java: 'java',
  cpp: 'cpp',
  csharp: 'csharp',
  go: 'go',
  ruby: 'ruby',
  rust: 'rust',
  php: 'php',
};

/**
 * Execute code using Piston API
 * @param {string} code - The code to execute
 * @param {string} language - The programming language
 * @returns {Promise<Object>} - The execution result
 */
async function executeCode(code, language) {
  try {
    // Map to Piston language
    const pistonLang = languageMap[language.toLowerCase()] || language.toLowerCase();
    
    // Get version for the language
    const version = getLanguageVersion(pistonLang);
    
    // Prepare payload for Piston API
    const payload = {
      language: pistonLang,
      version: version,
      files: [
        {
          name: `main.${getFileExtension(language)}`,
          content: code
        }
      ],
      stdin: '',
      args: [],
      compile_timeout: 10000,
      run_timeout: 5000,
      compile_memory_limit: -1,
      run_memory_limit: -1
    };

    // Call Piston API
    const response = await axios.post(`${PISTON_API}/execute`, payload);
    
    if (response.data.run && response.data.run.output) {
      return {
        output: response.data.run.output,
        error: response.data.run.stderr || null
      };
    } else if (response.data.compile && response.data.compile.stderr) {
      return {
        output: null,
        error: response.data.compile.stderr
      };
    } else {
      return {
        output: 'No output',
        error: null
      };
    }
  } catch (error) {
    console.error('Code execution error:', error);
    return {
      output: null,
      error: error.response?.data?.message || error.message || 'Failed to execute code'
    };
  }
}

/**
 * Get file extension for a language
 * @param {string} language - The programming language
 * @returns {string} - The file extension
 */
function getFileExtension(language) {
  const extensions = {
    javascript: 'js',
    nodejs: 'js',
    python: 'py',
    python3: 'py',
    java: 'java',
    cpp: 'cpp',
    csharp: 'cs',
    go: 'go',
    ruby: 'rb',
    rust: 'rs',
    php: 'php',
  };
  
  return extensions[language.toLowerCase()] || language.toLowerCase();
}

/**
 * Get specific version for a language runtime
 * @param {string} language - The programming language
 * @returns {string} - The version to use
 */
function getLanguageVersion(language) {
  const versions = {
    nodejs: '18.15.0',
    python3: '3.10.0',
    java: '15.0.2',
    cpp: '10.2.0',
    csharp: '6.12.0',
    go: '1.18.1',
    ruby: '3.1.2',
    rust: '1.60.0',
    php: '8.1.6',
  };
  
  return versions[language.toLowerCase()] || '18.15.0'; // Default to Node.js if language not found
}

module.exports = {
  executeCode
}; 