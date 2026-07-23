import { useState, useEffect } from 'react';
import axios from 'axios';
import "./App.css";

// Твій бекенд на Render
const API_URL = 'https://vibeify-player.onrender.com';

function App() {
  const [tracks, setTracks] = useState([]);

  const fetchTracks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tracks`);
      // Сортуємо треки від нових до старих
      const sortedTracks = res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setTracks(sortedTracks);
    } catch (err) {
      console.error("Помилка завантаження треків:", err);
    }
  };

  const deleteTrack = async (id) => {
    try {
      await axios.delete(`${API_URL}/tracks/${id}`);
      fetchTracks(); // Оновлюємо список після видалення
    } catch (err) {
      console.error("Помилка видалення треку:", err);
      alert('Не вдалося видалити трек. Спробуй пізніше.');
    }
  };

  // Автоматичне оновлення списку кожні 5 секунд
  useEffect(() => {
    fetchTracks();
    const interval = setInterval(fetchTracks, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-container">
          <span className="logo-icon">♪</span>
          <h1 className="logo-text">Vibeify Player</h1>
        </div>
        <div className="header-status">
            <span className="status-dot online"></span>
            <span className="status-text">Online</span>
        </div>
      </header>

      <div className="main-content">
        {tracks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-emoji">🎧</p>
            <h2 className="empty-title">Тут поки пусто</h2>
            <p className="empty-subtitle">Надішли посилання на треки або відео через нашого <b>Telegram-бота</b>, щоб вони з'явилися у твоїй колекції.</p>
          </div>
        ) : (
          <div className="tracks-list">
            {tracks.map((track) => {
              const trackId = track.id || track._id; // Залежить від структури БД (mongoose зазвичай _id)
              const formattedDate = new Date(track.createdAt).toLocaleDateString('uk-UA', {
                  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
              });

              return (
                <div key={trackId} className="track-card">
                  <div className="track-info">
                    <div className="info-header">
                       <h3 className="track-title">{track.title}</h3>
                       <span className={`track-badge ${track.type}`}>{track.type}</span>
                    </div>
                    <div className="track-meta">
                        <span className="track-date">Додано: {formattedDate}</span>
                        {track.duration && <span className="track-duration">• {track.duration}</span>}
                    </div>
                  </div>

                  <div className="track-controls">
                    {track.type === 'youtube' ? (
                      <a href={track.url} target="_blank" rel="noopener noreferrer" className="media-link youtube-btn">
                        ▶ Відкрити на YouTube
                      </a>
                    ) : (
                      <audio controls src={track.url} className="media-player" preload="metadata"/>
                    )}

                    <button
                      onClick={() => deleteTrack(trackId)}
                      className="delete-btn"
                      title="Видалити трек"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;