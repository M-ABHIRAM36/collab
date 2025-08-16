import React from 'react';
import { useSession } from '../context/SessionContext';
import { executeCode } from '../services/socket';

const ExecutionResult = ({ fullScreen = false }) => {
  const { sessionId, code, language, executionResult } = useSession();

  const handleExecuteCode = () => {
    if (sessionId && code) {
      executeCode(sessionId, code, language);
    }
  };

  return (
    <div className={`flex flex-col ${fullScreen ? 'h-full' : 'h-full'} bg-gray-800`}>
      <div className="bg-gray-900 px-4 py-3 border-b border-gray-700 flex justify-between items-center">
        <h2 className="font-semibold text-gray-300">Execution Results</h2>
        <button
          onClick={handleExecuteCode}
          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500"
          disabled={!sessionId || !code}
        >
          Run Code
        </button>
      </div>
      
      <div className="flex-1 p-4 overflow-auto">
        {executionResult.error ? (
          <div className="bg-red-900 bg-opacity-20 border border-red-700 text-red-400 p-3 rounded-md font-mono text-sm whitespace-pre-wrap overflow-x-auto">
            {executionResult.error}
          </div>
        ) : executionResult.output ? (
          <div className="bg-gray-900 border border-gray-700 p-3 rounded-md font-mono text-sm text-gray-300 whitespace-pre-wrap overflow-x-auto">
            {executionResult.output}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-4">
            Click "Run Code" to execute your code and see the results here.
          </div>
        )}
      </div>
    </div>
  );
};

export default ExecutionResult; 