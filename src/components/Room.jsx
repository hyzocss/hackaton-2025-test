import { useLocation, useParams } from 'react-router-dom';
import VideoGrid from './VideoGrid';
import ParticipantList from './ParticipantList';
import Chat from './Chat';

export default function Room() {
  const { roomId } = useParams();
  const { state } = useLocation();
  const { userName, avatar, isHost } = state || {};

  return (
    <div className="d-flex min-vh-100">
      <ParticipantList roomId={roomId} userId={userName} />
      <div className="flex-grow-1 d-flex flex-column">
        <div className="p-3 bg-white shadow-sm">
          <h1 className="h4">Комната: {roomId}</h1>
          <p>Пользователь: {userName || 'Гость'}</p>
          {avatar && (
            <img
              src={avatar}
              alt="Аватар"
              className="rounded-circle"
              style={{ width: '64px', height: '64px' }}
            />
          )}
          {isHost && <p className="text-primary">Вы ведущий</p>}
        </div>
        <VideoGrid roomId={roomId} userId={userName} />
      </div>
      <Chat roomId={roomId} userName={userName} />
    </div>
  );
}