import { useRef, useEffect, useState } from 'react';
import Peer from 'peerjs';
import { ref, set, onValue } from 'firebase/database';
import { db } from '../firebase';
import toast from 'react-hot-toast';

export function useWebRTC(roomId, userId) {
  const myVideo = useRef(null);
  const [peers, setPeers] = useState([]);
  const peersRef = useRef({});
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const peer = new Peer(userId, {
      host: 'peerjs-server.herokuapp.com',
      secure: true,
      port: 443,
    });

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        myVideo.current.srcObject = stream;
        myVideo.current.play();

        // Детекция активности
        const audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const checkSpeaking = () => {
          analyser.getByteFrequencyData(dataArray);
          const volume = dataArray.reduce((a, b) => a + b) / dataArray.length;
          const speaking = volume > 50;
          setIsSpeaking(speaking);
          set(ref(db, `rooms/${roomId}/users/${userId}`), {
            name: userId,
            video: videoEnabled,
            audio: audioEnabled,
            isSpeaking: speaking,
            timestamp: Date.now(),
          });
          requestAnimationFrame(checkSpeaking);
        };
        checkSpeaking();

        // Слушаем новых участников
        const usersRef = ref(db, `rooms/${roomId}/users`);
        onValue(usersRef, (snapshot) => {
          const users = snapshot.val() || {};
          Object.keys(users).forEach((id) => {
            if (id !== userId && !peersRef.current[id]) {
              const call = peer.call(id, stream);
              call.on('stream', (remoteStream) => {
                setPeers((prev) => {
                  if (!prev.some((p) => p.id === id)) {
                    return [...prev, { id, stream: remoteStream }];
                  }
                  return prev;
                });
              });
              peersRef.current[id] = call;
            }
          });
        });

        peer.on('call', (call) => {
          call.answer(stream);
          call.on('stream', (remoteStream) => {
            setPeers((prev) => {
              if (!prev.some((p) => p.id === call.peer)) {
                return [...prev, { id: call.peer, stream: remoteStream }];
              }
              return prev;
            });
          });
        });
      })
      .catch((err) => {
        console.error('Media error:', err);
        toast.error('Не удалось подключить камеру/микрофон');
      });

    return () => {
      peer.destroy();
      myVideo.current?.srcObject?.getTracks().forEach((track) => track.stop());
    };
  }, [roomId, userId, videoEnabled, audioEnabled]);

  const toggleVideo = () => {
    const stream = myVideo.current?.srcObject;
    if (stream) {
      stream.getVideoTracks()[0].enabled = !videoEnabled;
      setVideoEnabled(!videoEnabled);
    }
  };

  const toggleAudio = () => {
    const stream = myVideo.current?.srcObject;
    if (stream) {
      stream.getAudioTracks()[0].enabled = !audioEnabled;
      setAudioEnabled(!audioEnabled);
    }
  };

  const switchDevice = async (kind, deviceId) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        [kind]: { deviceId: { exact: deviceId } },
        audio: kind === 'videoinput' ? audioEnabled : true,
        video: kind === 'audioinput' ? videoEnabled : true,
      });
      myVideo.current.srcObject = stream;
      Object.values(peersRef.current).forEach((call) => {
        const sender = call.peerConnection.getSenders().find((s) => s.track.kind === kind.replace('input', ''));
        if (sender) {
          sender.replaceTrack(stream.getTracks().find((t) => t.kind === kind.replace('input', '')));
        }
      });
      toast.success(`Устройство ${kind === 'videoinput' ? 'камера' : 'микрофон'} изменено`);
    } catch (err) {
      console.error('Device switch error:', err);
      toast.error('Не удалось сменить устройство');
    }
  };

  const shareScreen = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      myVideo.current.srcObject = stream;
      Object.values(peersRef.current).forEach((call) => {
        const sender = call.peerConnection.getSenders().find((s) => s.track.kind === 'video');
        if (sender) {
          sender.replaceTrack(stream.getVideoTracks()[0]);
        }
      });
      toast.success('Экран поделён');
    } catch (err) {
      console.error('Screen share error:', err);
      toast.error('Не удалось поделиться экраном');
    }
  };

  return { myVideo, peers, toggleVideo, toggleAudio, switchDevice, shareScreen, videoEnabled, audioEnabled, isSpeaking };
}