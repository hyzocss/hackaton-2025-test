import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { ref, set } from 'firebase/database';
import { db } from '../firebase';

export default function CreateRoom() {
  const [roomName, setRoomName] = useState('');
  const [userName, setUserName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!roomName || !userName) {
      toast.error('Заполните имя комнаты и своё имя!');
      return;
    }
    const roomId = Math.random().toString(36).substring(7);
    try {
      await set(ref(db, `rooms/${roomId}`), {
        name: roomName,
        createdAt: Date.now(),
        creator: userName,
      });
      navigate(`/room/${roomId}`, { state: { userName, avatar, isHost: true } });
      toast.success('Комната создана!');
    } catch (err) {
      toast.error('Ошибка при создании комнаты');
      console.error(err);
    }
  };

  const copyLink = () => {
    const inviteUrl = `${window.location.origin}/join?room=${roomId}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    toast.success('Ссылка скопирована!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 fade-in">
      <Toaster position="top-right" />
      <form onSubmit={handleCreate} className="bg-white p-4 rounded shadow-lg w-50">
        <h1 className="h3 mb-4 text-center">Создать комнату</h1>
        <div className="mb-3">
          <input
            type="text"
            placeholder="Имя комнаты"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="form-control"
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="text"
            placeholder="Ваше имя"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="form-control"
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="url"
            placeholder="Ссылка на аватар (опционально)"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            className="form-control"
          />
        </div>
        <button type="submit" className="btn btn-primary w-100 mb-3">Создать</button>
        <div className="d-flex justify-content-center">
          <button type="button" onClick={copyLink} className="btn btn-link">
            {copied ? <Check size={16} className="me-2" /> : <Copy size={16} className="me-2" />}
            Скопировать ссылку
          </button>
        </div>
      </form>
    </div>
  );
}