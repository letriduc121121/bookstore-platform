import { Send } from 'lucide-react';

export default function ChatComposer({ value, onChange, onSubmit, disabled = false, placeholder = 'Nhập tin nhắn...' }) {
  return <form className="chat-composer" onSubmit={onSubmit}><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled} /><button disabled={disabled || !value.trim()} aria-label="Gửi"><Send size={17} /></button></form>;
}
