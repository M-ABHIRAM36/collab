import React, { useState, useRef, useEffect } from 'react';
import { useSession } from '../context/SessionContext';
import { sendMessage } from '../services/socket';

const ChatBox = ({ fullScreen = false }) => {
  const { sessionId, username, messages } = useSession();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !sessionId || !username) return;
    
    // Send message via socket
    sendMessage(sessionId, newMessage.trim(), username);
    
    // Clear input field
    setNewMessage('');
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex flex-col ${fullScreen ? 'h-full' : 'h-full'} bg-gray-800 text-gray-200`}>
      <div className="p-3 border-b border-gray-700 bg-gray-900 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-200">Live Chat</h2>
        <div className="text-sm text-gray-400">
          {username ? `Logged in as: ${username}` : 'Not logged in'}
        </div>
      </div>
      
      <div className={`flex-grow overflow-y-auto p-4 ${fullScreen ? 'h-[calc(100vh-180px)]' : 'h-[calc(100%-90px)]'}`}>
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-4">
            No messages yet. Start the conversation!
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-4 ${msg.sender === username ? 'text-right' : 'text-left'}`}
          >
            <div className={`inline-block max-w-[80%] rounded-lg px-4 py-2 ${
              msg.sender === username 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-gray-700 text-gray-200 rounded-bl-none'
            }`}>
              <div className="text-xs mb-1 opacity-80">
                {msg.sender} • {formatTime(msg.timestamp)}
              </div>
              <div className="break-words">{msg.message}</div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-3 border-t border-gray-700 bg-gray-900">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!sessionId || !username}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500"
            disabled={!newMessage.trim() || !sessionId || !username}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox; 