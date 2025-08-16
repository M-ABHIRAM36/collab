import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket;

export const initSocket = () => {
  socket = io(SOCKET_URL, {
    transports: ['websocket'],
    autoConnect: true,
  });
  
  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const joinSession = (sessionId) => {
  const socket = getSocket();
  if (socket && sessionId) {
    socket.emit('join-session', sessionId);
  }
};

export const sendCodeChange = (sessionId, code, language) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('code-change', { sessionId, code, language });
  }
};

export const sendMessage = (sessionId, message, sender) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('send-message', { sessionId, message, sender });
  }
};

export const executeCode = (sessionId, code, language) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('execute-code', { sessionId, code, language });
  }
};

export const sendWhiteboardUpdate = (sessionId, whiteboard) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('whiteboard-update', { sessionId, ...whiteboard });
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
  }
}; 