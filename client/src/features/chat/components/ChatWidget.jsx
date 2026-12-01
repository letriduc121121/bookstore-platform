import { useEffect, useRef, useState } from 'react';
import { Headphones, MessageCircle, X } from 'lucide-react';
import { useAuth } from '../../auth/context/AuthContext';
import { getCustomerMessages, getOrCreateCustomerConversation, markCustomerRead, sendCustomerMessage } from '../api/chat';
import { appendUnique, connectChatSocket } from '../api/chatSocket';
import ChatMessageList from './ChatMessageList';
import ChatComposer from './ChatComposer';

export default function ChatWidget() {
  const { session, initGuest, currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    let token;
    const load = async () => {
      try {
        token = session?.token || await initGuest();
        if (!token) return;
        setLoading(true);
        const room = await getOrCreateCustomerConversation(token);
        const list = await getCustomerMessages(token, room.id);
        if (!active) return;
        setConversation(room); setMessages(list || []);
        await markCustomerRead(token, room.id);
      } finally { if (active) setLoading(false); }
    };
    load().catch(() => {});
    const timer = setInterval(async () => {
      if (!token || !conversation?.id) return;
      const list = await getCustomerMessages(token, conversation.id).catch(() => null);
      if (active && list) { setMessages(list); markCustomerRead(token, conversation.id).catch(() => {}); }
    }, 3000);
    return () => { active = false; clearInterval(timer); };
  }, [open, session?.token, conversation?.id]);

  useEffect(() => {
    if (!open || !conversation?.id || !session?.token) return undefined;
    return connectChatSocket({
      token: session.token,
      conversationId: conversation.id,
      onMessage: (message) => {
        setMessages((old) => appendUnique(old, message));
        markCustomerRead(session.token, conversation.id).catch(() => {});
      },
    });
  }, [open, conversation?.id, session?.token]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open]);

  const send = async (event) => {
    event.preventDefault();
    const content = text.trim();
    if (!content || sending) return;
    const token = session?.token || await initGuest();
    if (!token) return;
    setSending(true); setText('');
    try {
      const room = conversation || await getOrCreateCustomerConversation(token);
      if (!conversation) setConversation(room);
      const message = await sendCustomerMessage(token, room.id, { content, clientMessageId: crypto.randomUUID() });
      setMessages((old) => [...old, message]);
    } catch { setText(content); } finally { setSending(false); }
  };

  return <div className="chat-widget">
    {open && <section className="chat-popup" aria-label="Hỗ trợ khách hàng">
      <header className="chat-popup-header"><div><strong><Headphones size={17} /> SpringBook hỗ trợ</strong><small>Nhân viên sẽ phản hồi sớm nhất</small></div><button onClick={() => setOpen(false)} aria-label="Đóng"><X size={18} /></button></header>
      <ChatMessageList messages={messages} loading={loading} emptyText={`Xin chào ${currentUser?.fullName || 'bạn'}! Hãy để lại tin nhắn.`} bottomRef={bottomRef} />
      <ChatComposer value={text} onChange={setText} onSubmit={send} disabled={sending} />
    </section>}
    <button className="chat-launcher" onClick={() => setOpen((value) => !value)} aria-label="Mở chat"><MessageCircle size={23} />{!open && <span>Chat hỗ trợ</span>}</button>
  </div>;
}
