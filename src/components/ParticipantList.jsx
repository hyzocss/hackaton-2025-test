import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import { User, Mic, Video } from 'lucide-react';

export default function ParticipantList({ roomId, userId }) {
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    const usersRef = ref(db, `rooms/${roomId}/users`);
    onValue(usersRef, (snapshot) => {
      const users = snapshot.val() || {};
      const participantList = Object.entries(users).map(([id, data]) => ({
        id,
        name: data.name,
        video: data.video,
        audio: data.audio,
        isSpeaking: data.isSpeaking || false,
      }));
      setParticipants(participantList);
    });
  }, [roomId]);

  return (
    <div className="w-25 bg-light p-3 h-100">
      <h2 className="h5 mb-3">Участники ({participants.length})</h2>
      {participants.map((user) => (
        <div key={user.id} className="d-flex align-items-center mb-2 p-2 bg-white rounded participant-card">
          <img
            src={user.avatar || '/default-avatar.png'}
            alt={user.name}
            className="rounded-circle me-2"
            style={{ width: '32px', height: '32px' }}
          />
          <span className="flex-grow-1">{user.name}</span>
          {user.video ? (
            <Video className="text-success" size={16} />
          ) : (
            <Video className="text-muted" size={16} />
          )}
          {user.audio ? (
            <Mic className="text-success ms-1" size={16} />
          ) : (
            <Mic className="text-muted ms-1" size={16} />
          )}
          {user.isSpeaking && <span className="ms-1 text-warning animate-pulse">🎙️</span>}
        </div>
      ))}
    </div>
  );
}