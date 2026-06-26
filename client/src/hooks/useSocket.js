import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

let socket = null;

function getSocket() {
  if (!socket) {
    socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3001', {
    });
  }
  return socket;
}

/**
 *
 * @param {string}   eventName - Socket.IO event to listen for
 * @param {Function} handler   - Callback receiving the event payload
 */
export function useSocket(eventName, handler) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const sock = getSocket();
    const listener = (...args) => handlerRef.current(...args);

    sock.on(eventName, listener);
    return () => {
      sock.off(eventName, listener);
    };
  }, [eventName]);
}
