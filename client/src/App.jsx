import { useState, useEffect } from 'react';
import axios from 'axios';
import "./App.css"; // Твій файл стилів

// Твій бекенд на Render
const API_URL = 'https://vibeify-player.onrender.com';

function App() {
  const [tracks, setTracks] = useState([]);

  const fetchTracks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tracks`);
      // Сортуємо від нових до старих
      const sortedTracks = res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setTracks(sortedTracks);
    } catch (err) {
      console.error("Помилка завантаження треків:", err);
    }
  };

  const deleteTrack = async (id) => {
    try {
      await axios.delete(`${API_URL}/tracks/${id}`);
      fetchTracks();
    } catch (err) {
      console.error("Помилка видалення треку:", err);
      alert('Не вдалося видалити трек. Спробуй пізніше.');
    }
  };

  useEffect(() => {
    fetchTracks();
    const interval = setInterval(fetchTracks, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="spotify-layout"> {/* Глобальний контейнер (темна тема) */}
      <nav className="sidebar"> {/* Бічна навігація */}
        <div className="logo-container">
          <span className="logo-icon">♪</span>
          <h1 className="logo-text">Vibeify</h1>
        </div>
        <ul className="sidebar-menu">
          <li className="menu-item active">
            <span className="icon">🏠</span> Головна
          </li>
          <li className="menu-item">
            <span className="icon">🔍</span> Пошук
          </li>
          <li className="menu-item">
             <span className="icon">📚</span> Ваша бібліотека
          </li>
        </ul>
        <div className="status-pill online">
            <span className="status-dot"></span>
            <span>Бот активний</span>
        </div>
      </nav>

      <main className="main-content"> {/* Основний контент (праворуч) */}
        <header className="content-header">
            <h2>Твоя колекція</h2>
             <div className="user-profile">
                <span className="user-avatar">В</span>
                <span className="user-name">Вікторія</span>
            </div>
        </header>

        {tracks.length === 0 ? (
          <div className="empty-state spotify-style">
            <p className="empty-emoji">🎵</p>
            <h2 className="empty-title">Тут поки пусто</h2>
            <p className="empty-subtitle">Надішли посилання через свого <b>Telegram-бота</b>, і вони з'являться тут миттєво.</p>
          </div>
        ) : (
          <div className="tracks-grid"> {/* Сітка треків, як у Spotify */}
            {tracks.map((track) => {
              const trackId = track.id || track._id;
              const formattedDate = new Date(track.createdAt).toLocaleDateString('uk-UA', {
                  day: '2-digit', month: 'short'
              });

              return (
                <div key={trackId} className="track-card spotify-card"> {/* Модна картка */}
                  <div className="card-image">
                     <span className={`type-icon ${track.type}`}>{track.type === 'youtube' ? '▶' : '♫'}</span>
                     {track.thumbnail ? <img src={track.thumbnail} alt={track.title} /> : null}
                     <button onClick={() => deleteTrack(trackId)} className="delete-card-btn" title="Видалити">✕</button>
                  </div>
                  <div className="card-info">
                    <h3 className="card-title">{track.title}</h3>
                    <p className="card-subtitle">{track.type === 'youtube' ? 'YouTube Video' : 'Audio Track'}</p>
                    <span className="card-date">{formattedDate}</span>
                  </div>

                  <div className="card-player">
                    {track.type === 'youtube' ? (
                      <a href={track.url} target="_blank" rel="noopener noreferrer" className="play-btn youtube-link">
                        ►
                      </a>
                    ) : (
                      <audio controls src={track.url} className="mini-audio-player" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;