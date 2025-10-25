import { useWebRTC } from '../hooks/useWebRTC';
import { Video, Mic, Settings, Monitor } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function VideoGrid({ roomId, userId }) {
  const { myVideo, peers, toggleVideo, toggleAudio, switchDevice, shareScreen, videoEnabled, audioEnabled } = useWebRTC(roomId, userId);
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then((deviceInfos) => {
      setDevices(deviceInfos.filter((d) => ['videoinput', 'audioinput'].includes(d.kind)));
    }).catch((err) => console.error('Device enumeration error:', err));
  }, []);

  const handleDeviceChange = async (kind, deviceId) => {
    try {
      await switchDevice(kind, deviceId);
      toast.success(`Устройство ${kind === 'videoinput' ? 'камера' : 'микрофон'} изменено`);
    } catch {
      toast.error('Ошибка смены устройства');
    }
  };

  return (
    <div className="row g-3 p-3">
      <div className="col-md-4 video-container">
        <video ref={myVideo} autoPlay muted className="w-100 rounded" style={{ height: '200px', objectFit: 'cover' }} />
        <div className="position-absolute bottom-0 start-0 p-2 d-flex gap-2">
          <button
            onClick={toggleVideo}
            className={`btn ${videoEnabled ? 'btn-dark' : 'btn-danger'}`}
            title={videoEnabled ? 'Выключить видео' : 'Включить видео'}
          >
            <Video size={16} />
          </button>
          <button
            onClick={toggleAudio}
            className={`btn ${audioEnabled ? 'btn-dark' : 'btn-danger'}`}
            title={audioEnabled ? 'Выключить микрофон' : 'Включить микрофон'}
          >
            <Mic size={16} />
          </button>
          <button onClick={shareScreen} className="btn btn-dark" title="Поделиться экраном">
            <Monitor size={16} />
          </button>
          <select
            onChange={(e) => handleDeviceChange('videoinput', e.target.value)}
            className="form-select form-select-sm"
          >
            <option value="">Выбрать камеру</option>
            {devices
              .filter((d) => d.kind === 'videoinput')
              .map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Камера ${d.deviceId}`}
                </option>
              ))}
          </select>
          <select
            onChange={(e) => handleDeviceChange('audioinput', e.target.value)}
            className="form-select form-select-sm"
          >
            <option value="">Выбрать микрофон</option>
            {devices
              .filter((d) => d.kind === 'audioinput')
              .map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Микрофон ${d.deviceId}`}
                </option>
              ))}
          </select>
        </div>
      </div>
      {peers.map((peer) => (
        <div key={peer.id} className="col-md-4 video-container">
          <video
            ref={(video) => {
              if (video) {
                video.srcObject = peer.stream;
                video.play();
              }
            }}
            autoPlay
            className="w-100 rounded"
            style={{ height: '200px', objectFit: 'cover' }}
          />
        </div>
      ))}
    </div>
  );
}