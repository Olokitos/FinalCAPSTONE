import React, { useEffect, useState } from 'react';

export default function WeatherWidget({ onWeatherUpdate }) {
  const [state, setState] = useState({ loading: false, temp: null, code: null, error: null });
  const [city, setCity] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    // Default to edit mode so user can enter a city immediately
    setEditing(true);

    const fetchJsonWithTimeout = async (url, timeoutMs = 5000) => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(id);
        return res;
      } catch (e) {
        clearTimeout(id);
        throw e;
      }
    };

    const fetchByCoords = async (latitude, longitude, cityName = '') => {
      try {
        const res = await fetchJsonWithTimeout(`/api/weather?latitude=${latitude}&longitude=${longitude}`, 5000);
        const data = await res.json();
        if (data && data.current_weather) {
          const weatherData = { temp: data.current_weather.temperature, code: data.current_weather.weathercode };
          setState({ loading: false, ...weatherData, error: null });
          localStorage.setItem('weather_coords', JSON.stringify({ latitude, longitude, city: cityName }));
          if (cityName) setCity(cityName);
          setEditing(false);
          if (onWeatherUpdate) onWeatherUpdate(weatherData);
        } else {
          setState({ loading: false, temp: null, code: null, error: 'Weather unavailable' });
        }
      } catch (e) {
        // As last resort, show a benign default and keep editing enabled
        const fallbackWeather = { temp: 30, code: 2 };
        setState({ loading: false, ...fallbackWeather, error: 'Network error' });
        if (onWeatherUpdate) onWeatherUpdate(fallbackWeather);
      }
    };

    const saved = localStorage.getItem('weather_coords');
    if (saved) {
      const { latitude, longitude, city: savedCity } = JSON.parse(saved);
      if (savedCity) setCity(savedCity);
      setState(s => ({ ...s, loading: true }));
      fetchByCoords(latitude, longitude, savedCity || '');
      return;
    }

    if ('geolocation' in navigator) {
      setState(s => ({ ...s, loading: true }));
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
        () => setState({ loading: false, temp: null, code: null, error: 'Location denied' }),
        { timeout: 5000, maximumAge: 600000 }
      );
    } else {
      setState({ loading: false, temp: null, code: null, error: 'Location unavailable' });
    }
  }, []);

  const fetchByCityName = async (name) => {
    if (!name.trim()) return;
    try {
      setState(s => ({ ...s, loading: true }));

      const norm = name.trim().replace(/\s+/g, ' ');
      const title = norm.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
      const hyphen = norm.replace(/\s+/g, '-');
      const variants = [
        norm,
        title,
        hyphen,
        `${title} City`,
        `${norm} City`,
        `${title}, Philippines`,
        `${hyphen}, Philippines`,
        `${norm}, Philippines`
      ];

      let found = null;
      for (const q of variants) {
        const geo = await fetchJsonWithTimeout(`/api/geocode?name=${encodeURIComponent(q)}`, 5000);
        const g = await geo.json();
        if (g && Array.isArray(g.results) && g.results.length) {
          found = g.results.find(x => x.country_code === 'PH') || g.results[0];
          if (found) break;
        }
      }

      if (found) {
        const { latitude, longitude, name: resolvedName } = found;
        await fetchByCoords(latitude, longitude, resolvedName || title);
        setEditing(false);
      } else {
        setState({ loading: false, temp: null, code: null, error: 'City not found' });
      }
    } catch (e) {
      // Client-side fallback for common local cities if backend/network fails
      const fallback = {
        'lapu-lapu': { name: 'Lapu-Lapu City', latitude: 10.3103, longitude: 123.9494 },
        'lapu lapu': { name: 'Lapu-Lapu City', latitude: 10.3103, longitude: 123.9494 },
        'cebu': { name: 'Cebu City', latitude: 10.3157, longitude: 123.8854 },
        'cebu city': { name: 'Cebu City', latitude: 10.3157, longitude: 123.8854 },
        'mandaue': { name: 'Mandaue City', latitude: 10.3236, longitude: 123.9222 },
      };
      const key = name.trim().toLowerCase();
      if (fallback[key]) {
        await fetchByCoords(fallback[key].latitude, fallback[key].longitude, fallback[key].name);
        setEditing(false);
        return;
      }
      setState({ loading: false, temp: null, code: null, error: 'Network error' });
    }
  };

  const codeToLabel = (code) => {
    const map = {
      0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Depositing rime fog',
      51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
      61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
      71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
      80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers',
      95: 'Thunderstorm'
    };
    return map[code] || '—';
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      background: '#f8f9fa',
      border: '1px solid #eee',
      borderRadius: '8px',
      padding: '10px 12px',
      color: '#333'
    }}>
      <span style={{ fontSize: '18px' }}>☀️</span>
      {state.loading ? (
        <span style={{ fontSize: '14px', color: '#666' }}>Fetching weather…</span>
      ) : state.error || editing ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '14px', color: '#999' }}>{state.error ? `${state.error}.` : ''} Enter city:</span>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Cebu City"
            style={{ padding: '6px 8px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '13px' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                fetchByCityName(city);
              }
            }}
          />
          <button
            onClick={() => fetchByCityName(city)}
            style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', background: '#ff4757', color: 'white', fontSize: '13px', cursor: 'pointer' }}
          >
            Use City
          </button>
          <button
            onClick={() => {
              localStorage.removeItem('weather_coords');
              setEditing(false);
              setState({ loading: false, temp: null, code: null, error: 'Location not set' });
            }}
            style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #ddd', background: 'white', color: '#333', fontSize: '13px', cursor: 'pointer' }}
          >
            Clear
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px' }}>
            {Math.round(state.temp)}°C · {codeToLabel(state.code)}{city ? ` in ${city}` : ''}
          </span>
          <button
            title="Edit location"
            onClick={() => setEditing(true)}
            style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #ddd', background: 'white', color: '#333', fontSize: '12px', cursor: 'pointer' }}
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}


