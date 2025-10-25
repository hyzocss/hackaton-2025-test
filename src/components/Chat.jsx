import { useState, useEffect, useRef } from 'react';
import { ref, push, onValue } from 'firebase/database';
import { db } from '../firebase';
import { Send, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Chat({ roomId, userName }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const messagesRef = ref(db, `rooms/${roomId}/messages`);
    onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messageList = Object.entries(data).map(([id, msg]) => ({
          id,
          ...msg,
        }));
        setMessages(messageList);
      }
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
  }, [roomId]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) {
      toast.error('Сообщение не может быть пустым');
      return;
    }
    push(ref(db, `rooms/${roomId}/messages`), {
      userName,
      text: input.trim(),
      timestamp: Date.now(),
    });
    setInput('');
    if (!isOpen) setIsOpen(true);
  };

  return (
    <div className={`h-100 transition-all ${isOpen ? 'w-25' : 'w-auto'} bg-white shadow d-flex flex-column`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-primary p-2 chat-toggle"
      >
        <MessageCircle size={20} className={messages.length > 0 && !isOpen ? 'animate-bounce' : ''} />
      </button>
      {isOpen && (
        <>
          <div className="flex-grow-1 overflow-auto p-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-2 rounded mb-2 chat-message ${msg.userName === userName ? 'bg-primary text-white ms-auto' : 'bg-light'} ${msg.timestamp > Date.now() - 5000 ? 'new' : ''}`}
              >
                <strong>{msg.userName}:</strong> {msg.text}
                <div className="text-xs text-muted">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={sendMessage} className="p-3 border-top">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Сообщение..."
              className="form-control mb-2"
            />
            <button type="submit" className="btn btn-success w-100">
              <Send size={16} className="me-2" />
              Отправить
            </button>
          </form>
        </>
      )}
    </div>
  );
}