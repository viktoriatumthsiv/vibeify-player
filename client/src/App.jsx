import { useState, useEffect } from 'react';
import axios from 'axios';
import "./App.css";

function App() {
  const [tracks, setTracks] = useState([]);

  const fetchTracks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/tracks');
      setTracks(res.data);
    } catch (err) { 
      console.error("Помилка завантаження треків:", err); 
    }
  };
  
  const deleteTrack = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/tracks/${id}`);
      fetchTracks();
    } catch (err) { 
      console.error("Помилка видалення треку:", err); 
    }
  };

  useEffect(() => {
    fetchTracks();
    const interval = setInterval(fetchTracks, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #090d16 0%, #111b2b 50%, #05070a 100%)', 
      color: '#fff', 
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '40px 20px',
      boxSizing: 'border-box'
    }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        {/* Шапка */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', background: 'linear-gradient(90deg, #38ef7d, #11998e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              🎵 Vibeify Player
            </h1>
            <p style={{ margin: '5px 0 0 0', color: '#8a99ad', fontSize: '14px' }}>Твоя персональна музична колекція</p>
          </div>
          <div style={{ background: 'rgba(29, 185, 84, 0.1)', color: '#1db954', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', border: '1px solid rgba(29, 185, 84, 0.2)' }}>
            Online
          </div>
        </div>

        {/* Список треків */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {tracks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 0', color: '#62728a' }}>
              <p style={{ fontSize: '16px' }}>Тут поки пусто 🎧</p>
              <p style={{ fontSize: '13px' }}>Надішли треки через Telegram-бота, щоб вони з'явилися тут.</p>
            </div>
          ) : (
            tracks.map((track, index) => (
              <div 
                key={track.id} 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  gap: '12px',
                  padding: '18px 20px', 
                  background: 'rgba(17, 27, 43, 0.7)', 
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px', 
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '10px', 
                      background: 'linear-gradient(135deg, #1db954, #1ed760)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      color: '#000',
                      fontSize: '14px',
                      flexShrink: 0
                    }}>
                      0{index + 1}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                      <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {track.title}
                      </h3>
                      <span style={{ 
                        display: 'inline-block',
                        background: 'rgba(255, 255, 255, 0.08)', 
                        color: '#8a99ad', 
                        padding: '2px 8px', 
                        borderRadius: '6px', 
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {track.type}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => deleteTrack(track.id)} 
                    style={{ 
                      background: 'transparent', 
                      color: '#ff5c5c', 
                      border: '1px solid rgba(255, 92, 92, 0.2)', 
                      padding: '8px 12px', 
                      borderRadius: '10px', 
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => { e.target.style.background = 'rgba(255, 92, 92, 0.1)'; }}
                    onMouseOut={(e) => { e.target.style.background = 'transparent'; }}
                  >
                    Видалити
                  </button>
                </div>

                {/* Плеєр / Посилання */}
                <div style={{ width: '100%' }}>
                  {track.type === 'youtube' ? (
                    <a 
                      href={track.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '10px', 
                        background: 'rgba(255, 0, 0, 0.1)', 
                        color: '#ff4d4d', 
                        borderRadius: '10px', 
                        textDecoration: 'none', 
                        fontSize: '14px', 
                        fontWeight: '600',
                        border: '1px solid rgba(255, 0, 0, 0.2)'
                      }}
                    >
                      ▶ Слухати на YouTube
                    </a>
                  ) : (
                    <audio 
                      controls 
                      src={track.url} 
                      style={{ 
                        width: '100%', 
                        height: '40px',
                        accentColor: '#1db954',
                        filter: 'invert(100%) hue-rotate(180deg) brightness(1.5) contrast(90%)'
                      }} 
                    />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;