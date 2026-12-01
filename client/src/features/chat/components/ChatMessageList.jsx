import { Check, CheckCheck, LoaderCircle, MessageCircle } from 'lucide-react';

export default function ChatMessageList({ messages = [], loading = false, emptyText = 'Chưa có tin nhắn.', currentRole, bottomRef }) {
  return <div className="chat-message-list">
    {loading ? <LoaderCircle className="spin" /> : messages.length === 0 ? <div className="chat-empty"><MessageCircle size={30} /><p>{emptyText}</p></div> : messages.map((message) => {
      const staff = message.senderRole === 'STAFF' || message.senderRole === 'ADMIN';
      const mine = currentRole ? (currentRole === 'STAFF' || currentRole === 'ADMIN') === staff : !staff;
      return <div key={message.id || message.clientMessageId} className={`chat-message-row ${mine ? 'mine' : 'theirs'}`}><div className={`chat-bubble ${mine ? 'customer' : 'staff'}`}>{message.content}<time>{message.createdAt ? new Date(message.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}{mine && currentRole && (message.read ? <CheckCheck size={12} /> : <Check size={12} />)}</time></div></div>;
    })}
    <div ref={bottomRef} />
  </div>;
}
