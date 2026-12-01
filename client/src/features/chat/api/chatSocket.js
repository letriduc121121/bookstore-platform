import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

function socketOrigin() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (configured) return configured.replace(/\/api\/v1\/?$/, '');
  return window.location.origin;
}

export function connectChatSocket({ token, conversationId, onMessage, onStaffUpdate, onError }) {
  const client = new Client({
    webSocketFactory: () => new SockJS(`${socketOrigin()}/ws/chat`),
    connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    reconnectDelay: 3000,
    onConnect: () => {
      if (conversationId) client.subscribe(`/topic/chat.conversations.${conversationId}`, (frame) => onMessage?.(JSON.parse(frame.body)));
      if (onStaffUpdate) client.subscribe('/topic/chat.staff.updates', (frame) => onStaffUpdate(JSON.parse(frame.body)));
    },
    onStompError: (frame) => onError?.(frame),
    onWebSocketError: (error) => onError?.(error),
  });
  client.activate();
  return () => client.deactivate();
}

export function appendUnique(items, incoming) {
  if (!incoming) return items;
  const key = incoming.id || incoming.clientMessageId;
  if (items.some((item) => (item.id || item.clientMessageId) === key)) return items;
  return [...items, incoming];
}
