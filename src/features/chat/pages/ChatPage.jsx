import React from 'react';
import { MessageCircle } from 'lucide-react';
import ChatPanel from '../components/ChatPanel';
import { useAppState } from '../../../app/AppContext';
export default function ChatPage() {
  const {
    events,
    chatEvent,
    setChatEvent,
    chats,
    message,
    setMessage,
    send
  } = useAppState();
  return <><div className="page-title"><div><h1>Messages</h1><p>Event-based conversations with your members.</p></div></div><div className="chat-layout"><div className="card chat-sidebar"><h3>Conversations</h3>{events.filter(e => e.type === 'EVENT').map(e => <button className={chatEvent === e.id ? 'conversation selected' : 'conversation'} key={e.id} onClick={() => setChatEvent(e.id)}><MessageCircle size={19} /><span><b>{e.title}</b><small>{(chats[e.id] || []).length} messages</small></span></button>)}</div><div className="card chat-main"><h3>{events.find(e => e.id === chatEvent)?.title || 'Event Chat'}</h3><ChatPanel eventId={chatEvent} chats={chats} message={message} setMessage={setMessage} onSend={send} /></div></div></>;
}
