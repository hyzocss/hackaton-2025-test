import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CreateRoom from './Components/CreateRoom';
import JoinRoom from './Components/JoinRoom';
import Room from './Components/Room';
import { Component } from 'react';

class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center p-4">
          <h1>Ошибка: {this.state.error?.message}</h1>
          <p>Попробуйте перезагрузить страницу или проверьте консоль браузера.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="min-vh-100">
          <Routes>
            <Route path="/" element={<CreateRoom />} />
            <Route path="/join" element={<JoinRoom />} />
            <Route path="/room/:roomId" element={<Room />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}