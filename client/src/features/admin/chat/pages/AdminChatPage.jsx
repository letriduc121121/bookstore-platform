import { useEffect, useRef, useState } from 'react';
import { MessageCircle, UserRound, X } from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import { claimConversation, closeStaffConversation, getMyConversations, getStaffMessages, getWaitingConversations, markStaffRead, sendStaffMessage } from '../../../chat/api/chat';
import { appendUnique, connectChatSocket } from '../../../chat/api/chatSocket';
import ChatMessageList from '../../../chat/components/ChatMessageList';
import ChatComposer from '../../../chat/components/ChatComposer';

export default function AdminChatPage() {
  const { session } = useAuth(); const token = session?.token;
  const [tab, setTab] = useState('waiting'); const [waiting, setWaiting] = useState([]); const [mine, setMine] = useState([]);
  const [selected, setSelected] = useState(null); const [messages, setMessages] = useState([]); const [text, setText] = useState(''); const [sending, setSending] = useState(false); const [error, setError] = useState(''); const endRef = useRef(null);
  const list = tab === 'waiting' ? waiting : mine;

  const loadRooms = async () => { if (!token) return; try { const [a, b] = await Promise.all([getWaitingConversations(token), getMyConversations(token)]); setWaiting(a || []); setMine(b || []); setError(''); } catch (err) { setError(err.message || 'Không thể tải danh sách hội thoại.'); } };
  useEffect(() => { loadRooms(); const timer = setInterval(loadRooms, 4000); return () => clearInterval(timer); }, [token]);
  useEffect(() => {
    if (!selected?.id || !token) { setMessages([]); return undefined; }
    let active = true; const load = async () => { const data = await getStaffMessages(token, selected.id).catch(() => []); if (active) { setMessages(data || []); markStaffRead(token, selected.id).catch(() => {}); } };
    load(); const timer = setInterval(load, 3000); return () => { active = false; clearInterval(timer); };
  }, [selected?.id, token]);
  useEffect(() => {
    if (!token) return undefined;
    return connectChatSocket({
      token,
      conversationId: selected?.id,
      onMessage: (message) => {
        if (message.conversationId === selected?.id) {
          setMessages((old) => appendUnique(old, message));
          markStaffRead(token, selected.id).catch(() => {});
        }
      },
      onStaffUpdate: (room) => {
        setWaiting((old) => room.staffId ? old.filter((item) => item.id !== room.id) : [room, ...old.filter((item) => item.id !== room.id)]);
        if (room.staffId) setMine((old) => [room, ...old.filter((item) => item.id !== room.id)]);
      },
    });
  }, [token, selected?.id]);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  const selectRoom = (room) => setSelected(room);
  const claim = async () => { if (!selected) return; const room = await claimConversation(token, selected.id).catch(() => null); if (room) { setSelected(room); setTab('mine'); loadRooms(); } };
  const close = async () => { if (!selected || !window.confirm('Kết thúc cuộc trò chuyện này?')) return; await closeStaffConversation(token, selected.id).catch(() => {}); setSelected(null); loadRooms(); };
  const send = async (event) => { event.preventDefault(); const content = text.trim(); if (!content || !selected || sending) return; setSending(true); setText(''); const message = await sendStaffMessage(token, selected.id, { content, clientMessageId: crypto.randomUUID() }).catch(() => null); if (message) setMessages((old) => [...old, message]); else setText(content); setSending(false); };

  return <main className="chat-admin-page">
    <div className="page-header"><div><h1>Quản lý chat</h1><p>Chọn một khách hàng để xem và trả lời.</p></div><button className="ui-button secondary" onClick={loadRooms}>Làm mới</button></div>
    {error && <div className="chat-admin-error">{error}</div>}
    <div className="chat-admin-layout">
      <aside className="chat-room-list"><div className="chat-tabs"><button className={tab === 'waiting' ? 'active' : ''} onClick={() => setTab('waiting')}>Đang chờ <b>{waiting.length}</b></button><button className={tab === 'mine' ? 'active' : ''} onClick={() => setTab('mine')}>Đang xử lý <b>{mine.length}</b></button></div>
        {list.length === 0 ? <div className="chat-list-empty"><MessageCircle size={28} /><p>Không có cuộc trò chuyện</p></div> : list.map((room) => <button key={room.id} className={`chat-room ${selected?.id === room.id ? 'selected' : ''}`} onClick={() => selectRoom(room)}><span className="chat-avatar"><UserRound size={17} /></span><span className="chat-room-content"><strong>{room.customerName || `Khách #${room.customerId}`}</strong><small>{room.customerRole === 'GUEST' ? 'Khách vãng lai' : 'Khách hàng'} · {room.lastMessage?.content || 'Chưa có tin nhắn'}</small></span>{room.unreadCount > 0 && <em>{room.unreadCount}</em>}</button>)}
      </aside>
      <section className="chat-admin-panel">{!selected ? <div className="chat-select-empty"><MessageCircle size={42} /><h2>Chưa chọn khách hàng</h2><p>Chọn một cuộc trò chuyện bên trái để bắt đầu.</p></div> : <><header className="chat-panel-header"><div><strong>{selected.customerName || `Khách #${selected.customerId}`}</strong><small>{selected.customerEmail || 'Khách vãng lai'} · {selected.customerRole}</small></div><div>{!selected.staffId ? <button className="ui-button primary" onClick={claim}>Tiếp nhận</button> : <button className="ui-button secondary" onClick={close}><X size={15} /> Kết thúc</button>}</div></header><ChatMessageList messages={messages} currentRole="STAFF" bottomRef={endRef} /><ChatComposer value={text} onChange={setText} onSubmit={send} disabled={!selected.staffId || sending} placeholder={selected.staffId ? 'Nhập câu trả lời...' : 'Tiếp nhận khách để trả lời'} /></>}</section>
    </div>
  </main>;
}
