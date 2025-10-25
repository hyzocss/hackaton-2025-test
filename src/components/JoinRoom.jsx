import { useState } from "react";
import { useLocation } from "react-router-dom";
import toast, {Toaster} from "react-hot-toast";
import {ref, get} from 'firebase/database';
import {db} from '../firebase';

export default function JoinRoom() {
    const [roomId, setRoomId]=useState('');
    const [userName, setUserName]=useState('');
    const location=useLocation();
    const navigate=useNavigate();
    
    useEffect(()=>{
        const params=new URLSearchParams(location.search);
        const id=params.get('room');
        if (id) setRoomId(id);
    },[location]);

    const handleJoin=async(e)=>{
        e.preventDefault();
        if(!roomId || !userName) {
            toast.error('Введите ID комнаты и ваше имя');
            return;
        }
        try {
            const rooRef=ref(db, 'rooms/${roomId}');
            const snapshot=await get(roomRef);
            if(!snapshot.exists()) {
                toast.error('Комната не найдена');
                return;
            }
            navigate('/room/${roomId',{state:{userName, inHost: false} });
            toast.success('Вход выполнен!');
        } catch {
            toast.error('Ошибка при входе в комнату');
        }
    };

    return(
        <div className="d-flex align-items-center justify-content-center min-vh-100 fade-in">
            <Toaster position='top-right' />
            <form onSumbit={handleJoin} className='bg-white p-4 rounded shadow-lg w-50'>
                <h1 className='h3 mb-4 text-centre'>Войти в комнату</h1>
                <div className="mb-3">
                    <input
                        type="text"
                        placeholder="Ваше имя"
                        value={userName}
                        onChange={(e)=> setUserName(e.target.value)}
                        className="form-control"
                        required
                    />
                </div>
                <button type="sumbit" className="btn btn-succes w-100">Войти</button>
            </form>
        </div>
    );
}
