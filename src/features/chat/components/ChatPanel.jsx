import React from 'react';
import { Send } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import { name } from '../../../utils/shared';
export default function ChatPanel({
  eventId,
  chats,
  message,
  setMessage,
  onSend
}) {
  return <><div className="chat-messages">{(chats[eventId] || []).length === 0 && <p className="muted">No messages yet. Start the conversation!</p>}{(chats[eventId] || []).map((m, i) => <div className={'bubble-row ' + (false ? 'mine' : '')} key={i}>{true && <Avatar id={m.user} owner={false} size={31} />}<div className="bubble"><small>{name(m.user)} · {m.at}</small><p>{m.text}</p></div></div>)}</div><div className="chat-input"><input value={message} placeholder="Message event members..." onChange={e => setMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSend()} /><button className="primary" onClick={onSend}><Send size={18} /></button></div><small className="muted">Demo messages are stored only in this browser.</small></>;
}
