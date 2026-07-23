import { useState, useEffect } from 'react';
import axios from 'axios';
import "./App.css";

const API_URL = 'https://vibeify-player.onrender.com';

function App() {
  const [tracks, setTracks] = useState([]);

  const fetchTracks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tracks`);
      setTracks(res.data);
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
    }
  };

  useEffect(() => {
    fetchTracks();
    const interval = setInterval(fetchTracks, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', color: '#fff', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>Ваша музика</h1>
      <div>
        {tracks.map((track) => {
          const trackId = track.id;

          return (
            <div key={trackId} style={{ marginBottom: '15px', padding: '15px', background: '#1e1e1e', borderRadius: '10px' }}>
              <div style={{ marginBottom: '10px' }}>
                <h3 style={{ margin: '0 0 5px 0' }}>{track.title}</h3>
                <p style={{ margin: 0, color: '#aaa', fontSize: '12px' }}>Тип: {track.type}</p>
              </div>

              <div style={{ marginBottom: '10px' }}>
                {track.type === 'youtube' ? (
                  <a href={track.url} target="_blank" rel="noopener noreferrer" style={{ color: '#4da6ff' }}>
                    ▶ Відкрити YouTube відео
                  </a>
                ) : (
                  <audio controls src={track.url} style={{ width: '100%' }} />
                )}
              </div>

              <button 
                onClick={() => deleteTrack(trackId)} 
                style={{ background: '#ff4d4d', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer' }}
              >
                Видалити ✕
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;