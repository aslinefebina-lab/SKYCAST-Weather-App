
import { useEffect, useState } from 'react';
import {
  Search, MapPin, Cloud, CloudSun, Sun, CloudRain,
  CloudSnow, CloudFog, CloudLightning, Droplets,
  Wind, Eye, Thermometer, Sunrise, Sunset, LoaderCircle,
  CalendarDays, RefreshCw
} from 'lucide-react';

const weatherTypes = {
  0: ['Clear sky', 'sun'],
  1: ['Mainly clear', 'sun'],
  2: ['Partly cloudy', 'partly'],
  3: ['Overcast', 'cloud'],
  45: ['Foggy', 'fog'],
  48: ['Rime fog', 'fog'],
  51: ['Light drizzle', 'rain'],
  53: ['Drizzle', 'rain'],
  55: ['Heavy drizzle', 'rain'],
  56: ['Freezing drizzle', 'rain'],
  57: ['Heavy freezing drizzle', 'rain'],
  61: ['Light rain', 'rain'],
  63: ['Moderate rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Freezing rain', 'rain'],
  67: ['Heavy freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Moderate snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Rain showers', 'rain'],
  81: ['Moderate showers', 'rain'],
  82: ['Heavy showers', 'rain'],
  85: ['Snow showers', 'snow'],
  86: ['Heavy snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'],
  96: ['Thunderstorm with hail', 'storm'],
  99: ['Heavy thunderstorm', 'storm'],
};

function WeatherIcon({ code, isDay = 1, size = 48 }) {
  const type = weatherTypes[code]?.[1] || 'cloud';
  const props = { size, strokeWidth: 1.6 };

  if (type === 'sun') return isDay ? <Sun {...props} color="#FFD477" /> : <Cloud {...props} color="#AFC9E8" />;
  if (type === 'partly') return <CloudSun {...props} color="#FFD477" />;
  if (type === 'rain') return <CloudRain {...props} color="#72B9F5" />;
  if (type === 'snow') return <CloudSnow {...props} color="#C5E6FF" />;
  if (type === 'fog') return <CloudFog {...props} color="#B8CADB" />;
  if (type === 'storm') return <CloudLightning {...props} color="#D3A4FF" />;
  return <Cloud {...props} color="#B5C9DF" />;
}

function formatHour(time) {
  return new Date(time).toLocaleTimeString('en-US', {
    hour: 'numeric',
    hour12: true
  });
}

function formatDay(date, index) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';

  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'short'
  });
}

function App() {
  const [cityInput, setCityInput] = useState('Coimbatore');
  const [city, setCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchWeather(cityName) {
    if (!cityName.trim()) {
      setError('Please enter a city name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=5&language=en&format=json`
      );

      if (!geoResponse.ok) throw new Error('Unable to search for this city.');

      const geoData = await geoResponse.json();

      if (!geoData.results?.length) {
        throw new Error('City not found. Please try another city.');
      }

      const location = geoData.results[0];

      const params = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
        hourly: 'temperature_2m,precipitation_probability,weather_code,visibility,uv_index',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max',
        timezone: 'auto',
        forecast_days: '7'
      });

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`
      );

      if (!weatherResponse.ok) throw new Error('Unable to retrieve weather data.');

      const weatherData = await weatherResponse.json();

      setCity(location);
      setWeather(weatherData);
      setCityInput(location.name);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeather('Coimbatore');
  }, []);

  const current = weather?.current;
  const hourly = weather?.hourly;
  const daily = weather?.daily;

  let hourlyStart = 0;

  if (weather && current && hourly) {
    const currentTime = current.time.slice(11, 16);
    const foundIndex = hourly.time.findIndex(
      time => time.slice(11, 16) >= currentTime
    );
    hourlyStart = foundIndex >= 0 ? foundIndex : 0;
  }

  const hourlyItems = hourly
    ? hourly.time.slice(hourlyStart, hourlyStart + 8).map((time, i) => {
        const index = hourlyStart + i;
        return {
          time,
          temperature: hourly.temperature_2m[index],
          code: hourly.weather_code[index],
          rain: hourly.precipitation_probability[index]
        };
      })
    : [];

  const visibilityIndex = hourly
    ? hourly.time.findIndex(time => time === current?.time)
    : -1;

  const visibility = visibilityIndex >= 0
    ? hourly.visibility[visibilityIndex]
    : null;

  const uvIndex = daily?.uv_index_max?.[0];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap');

        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #071426;
          color: #F5F8FF;
          font-family: 'Montserrat', sans-serif;
        }

        button, input { font: inherit; }

        button { cursor: pointer; }

        .app {
          min-height: 100vh;
          padding: 35px 6%;
          background:
            radial-gradient(ellipse at 80% 0%, rgba(51,115,176,.17), transparent 40%),
            radial-gradient(ellipse at 0% 45%, rgba(37,91,145,.10), transparent 40%),
            #071426;
        }

        .container { max-width: 1250px; margin: auto; }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 42px;
        }

        .brand {
          font-size: 27px;
          font-weight: 800;
          letter-spacing: 3px;
          color: #F5F8FF;
        }

        .brand span { color: #72B9F5; }

        .brand-sub {
          font-size: 9px;
          letter-spacing: 3px;
          color: #8CA4BE;
          margin-top: 5px;
        }

        .live {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #A9BED4;
          font-size: 11px;
          letter-spacing: 1.5px;
        }

        .live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #6ED6A1;
          box-shadow: 0 0 12px #6ED6A1;
        }

        .search-area {
          max-width: 650px;
          margin: 0 auto 38px;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 7px 8px 7px 19px;
          border: 1px solid rgba(143,184,222,.20);
          background: rgba(20,38,61,.85);
          border-radius: 15px;
          transition: .2s;
        }

        .search-box:focus-within {
          border-color: #72B9F5;
          box-shadow: 0 0 20px rgba(114,185,245,.12);
        }

        .search-box input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          color: white;
          background: transparent;
          font-size: 13px;
        }

        .search-box input::placeholder { color: #8297AF; }

        .search-btn {
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg,#72B9F5,#387DB8);
          color: white;
          padding: 12px 19px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .search-btn:hover { filter: brightness(1.12); }

        .section-label {
          color: #829BB7;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 700;
          margin-bottom: 17px;
        }

        .main-weather {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.3fr .7fr;
          align-items: center;
          min-height: 285px;
          padding: 35px 45px;
          border: 1px solid rgba(133,179,220,.2);
          border-radius: 23px;
          background: linear-gradient(115deg,rgba(28,57,88,.97),rgba(16,39,65,.93));
          box-shadow: 0 18px 60px rgba(0,0,0,.16);
        }

        .main-weather:after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: rgba(90,158,217,.10);
          filter: blur(60px);
          right: 8%;
          top: -100px;
          pointer-events: none;
        }

        .location {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #A8C0DA;
          font-size: 13px;
        }

        .location h2 {
          color: white;
          font-size: 25px;
          margin: 0;
        }

        .country {
          color: #8CA5C0;
          font-size: 12px;
          margin-top: 9px;
        }

        .temperature {
          display: flex;
          align-items: flex-start;
          margin-top: 22px;
          font-size: clamp(70px,9vw,105px);
          line-height: 1;
          font-weight: 600;
          letter-spacing: -7px;
        }

        .temperature sup {
          font-size: 30px;
          letter-spacing: 0;
          margin: 12px 0 0 7px;
          color: #B7D9F6;
        }

        .condition {
          margin-top: 14px;
          color: #B5C9DF;
          font-size: 15px;
        }

        .weather-visual {
          position: relative;
          z-index: 1;
          text-align: center;
        }

        .weather-visual svg {
          filter: drop-shadow(0 0 25px rgba(114,185,245,.25));
        }

        .today-date {
          color: #9DB5CE;
          font-size: 11px;
          margin-top: 17px;
        }

        .high-low {
          color: #C0D0E1;
          font-size: 12px;
          margin-top: 9px;
        }

        .highlights { margin-top: 35px; }

        .highlight-grid {
          display: grid;
          grid-template-columns: repeat(5,minmax(0,1fr));
          gap: 14px;
        }

        .highlight-card {
          min-width: 0;
          padding: 20px 17px;
          border: 1px solid rgba(134,175,213,.13);
          background: rgba(20,38,61,.75);
          border-radius: 16px;
          transition: transform .2s,border-color .2s;
        }

        .highlight-card:hover {
          transform: translateY(-4px);
          border-color: rgba(114,185,245,.4);
        }

        .highlight-top {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #94AAC2;
          font-size: 10px;
          min-height: 25px;
        }

        .highlight-value {
          margin-top: 17px;
          font-size: 23px;
          font-weight: 700;
          color: #F5F8FF;
        }

        .highlight-unit {
          font-size: 11px;
          color: #91A9C3;
          margin-left: 3px;
        }

        .highlight-note {
          margin-top: 7px;
          color: #8299B1;
          font-size: 9px;
        }

        .forecast-section { margin-top: 38px; }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
        }

        .section-heading .section-label { margin: 0; }

        .section-caption {
          color: #829BB7;
          font-size: 10px;
        }

        .hourly-grid {
          display: grid;
          grid-template-columns: repeat(8,minmax(0,1fr));
          gap: 10px;
        }

        .hour-card {
          text-align: center;
          padding: 18px 5px;
          border: 1px solid rgba(134,175,213,.13);
          background: rgba(20,38,61,.72);
          border-radius: 14px;
        }

        .hour-time {
          color: #A2B7CE;
          font-size: 10px;
          margin-bottom: 15px;
        }

        .hour-card svg { margin: 0 auto; }

        .hour-temp {
          margin-top: 12px;
          font-size: 17px;
          font-weight: 700;
        }

        .rain-chance {
          margin-top: 9px;
          color: #72B9F5;
          font-size: 9px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 3px;
        }

        .daily-list {
          overflow: hidden;
          border: 1px solid rgba(134,175,213,.13);
          background: rgba(20,38,61,.72);
          border-radius: 16px;
        }

        .daily-row {
          display: grid;
          grid-template-columns: 1.1fr 1fr 1fr 1.2fr 1.3fr;
          align-items: center;
          gap: 10px;
          padding: 15px 23px;
          border-bottom: 1px solid rgba(134,175,213,.10);
          font-size: 11px;
        }

        .daily-row:last-child { border-bottom: none; }

        .daily-day { font-weight: 600; }

        .daily-condition {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #B2C5D9;
        }

        .daily-condition svg { width: 25px; height: 25px; }

        .daily-rain {
          color: #72B9F5;
          text-align: center;
        }

        .daily-temperatures {
          display: flex;
          justify-content: flex-end;
          gap: 15px;
        }

        .daily-high { font-weight: 700; }

        .daily-low { color: #8CA4BD; }

        .sun-times {
          display: flex;
          gap: 25px;
          justify-content: center;
          margin-top: 24px;
          color: #9DB4CB;
          font-size: 10px;
        }

        .sun-time {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .footer {
          margin-top: 45px;
          padding-top: 20px;
          border-top: 1px solid rgba(134,175,213,.12);
          display: flex;
          justify-content: space-between;
          gap: 12px;
          color: #7188A2;
          font-size: 9px;
          letter-spacing: .5px;
        }

        .error {
          max-width: 650px;
          margin: 0 auto 25px;
          color: #FFB4B4;
          background: rgba(150,40,50,.15);
          border: 1px solid rgba(255,120,120,.3);
          border-radius: 12px;
          padding: 14px 18px;
          font-size: 12px;
        }

        .loading {
          min-height: 400px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 17px;
          color: #A6C3DF;
          font-size: 13px;
        }

        .loading svg { color: #72B9F5; }

        .empty-state {
          color: #91A9C3;
          text-align: center;
          padding: 35px;
          font-size: 12px;
        }

        @media(max-width:900px) {
          .highlight-grid { grid-template-columns: repeat(3,1fr); }
          .hourly-grid { grid-template-columns: repeat(4,1fr); }
        }

        @media(max-width:600px) {
          .app { padding: 23px 16px; }
          .header { margin-bottom: 30px; }
          .brand { font-size: 22px; }
          .live { font-size: 9px; }
          .main-weather {
            grid-template-columns: 1fr;
            padding: 27px 24px;
            gap: 22px;
          }
          .weather-visual { padding-bottom: 5px; }
          .temperature { font-size: 78px; }
          .highlight-grid { grid-template-columns: repeat(2,1fr); gap: 9px; }
          .highlight-card { padding: 16px 12px; }
          .highlight-value { font-size: 20px; }
          .hourly-grid { grid-template-columns: repeat(4,1fr); gap: 8px; }
          .daily-row {
            grid-template-columns: .8fr 1.3fr .6fr .8fr;
            padding: 14px 10px;
            gap: 5px;
            font-size: 9px;
          }
          .daily-rain { display: none; }
          .daily-temperatures { gap: 7px; }
          .daily-condition { gap: 4px; }
          .daily-condition svg { width: 20px; height: 20px; }
          .section-caption { display: none; }
          .footer { flex-direction: column; }
        }
      `}</style>

      <main className="app">
        <div className="container">

          <header className="header">
            <div>
              <div className="brand">SKY<span>CAST</span></div>
              <div className="brand-sub">WEATHER, REIMAGINED</div>
            </div>

            <div className="live">
              <span className="live-dot"></span>
              LIVE WEATHER
            </div>
          </header>

          <form
            className="search-area"
            onSubmit={event => {
              event.preventDefault();
              fetchWeather(cityInput);
            }}
          >
            <div className="search-box">
              <Search size={19} color="#83A7C9" />
              <input
                value={cityInput}
                onChange={event => setCityInput(event.target.value)}
                placeholder="Search for a city..."
                aria-label="Search city"
              />
              <button className="search-btn" type="submit" disabled={loading}>
                {loading
                  ? <LoaderCircle size={16} className="spin" />
                  : <Search size={16} />}
                Search
              </button>
            </div>
          </form>

          {error && <div className="error">{error}</div>}

          {loading && !weather ? (
            <div className="loading">
              <LoaderCircle size={42} className="spin" />
              <span>Gathering weather information...</span>
            </div>
          ) : weather && current && city ? (
            <>
              <section className="main-weather">
                <div>
                  <div className="location">
                    <MapPin size={17} color="#72B9F5" />
                    <h2>{city.name}</h2>
                  </div>

                  <div className="country">
                    {[city.admin1, city.country].filter(Boolean).join(', ')}
                  </div>

                  <div className="temperature">
                    {Math.round(current.temperature_2m)}
                    <sup>°C</sup>
                  </div>

                  <div className="condition">
                    {weatherTypes[current.weather_code]?.[0] || 'Weather information'}
                  </div>
                </div>

                <div className="weather-visual">
                  <WeatherIcon
                    code={current.weather_code}
                    isDay={current.is_day}
                    size={115}
                  />
                  <div className="today-date">
                    {new Date(`${current.time.slice(0, 10)}T12:00:00`).toLocaleDateString(
                      'en-US',
                      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
                    )}
                  </div>
                  <div className="high-low">
                    H: {Math.round(daily.temperature_2m_max[0])}°
                    {'  '} L: {Math.round(daily.temperature_2m_min[0])}°
                  </div>
                </div>
              </section>

              <section className="highlights">
                <div className="section-label">TODAY'S WEATHER HIGHLIGHTS</div>

                <div className="highlight-grid">
                  <div className="highlight-card">
                    <div className="highlight-top">
                      <Thermometer size={17} color="#F2AD79" />
                      FEELS LIKE
                    </div>
                    <div className="highlight-value">
                      {Math.round(current.apparent_temperature)}°
                    </div>
                    <div className="highlight-note">Perceived temperature</div>
                  </div>

                  <div className="highlight-card">
                    <div className="highlight-top">
                      <Droplets size={17} color="#72B9F5" />
                      HUMIDITY
                    </div>
                    <div className="highlight-value">
                      {current.relative_humidity_2m}%
                    </div>
                    <div className="highlight-note">Relative humidity</div>
                  </div>

                  <div className="highlight-card">
                    <div className="highlight-top">
                      <Wind size={17} color="#8CC9E8" />
                      WIND SPEED
                    </div>
                    <div className="highlight-value">
                      {Math.round(current.wind_speed_10m)}
                      <span className="highlight-unit">km/h</span>
                    </div>
                    <div className="highlight-note">Current wind speed</div>
                  </div>

                  <div className="highlight-card">
                    <div className="highlight-top">
                      <Eye size={17} color="#B8A3FF" />
                      VISIBILITY
                    </div>
                    <div className="highlight-value">
                      {visibility !== null ? (visibility / 1000).toFixed(1) : '--'}
                      <span className="highlight-unit">km</span>
                    </div>
                    <div className="highlight-note">Viewing distance</div>
                  </div>

                  <div className="highlight-card">
                    <div className="highlight-top">
                      <Sun size={17} color="#FFD477" />
                      UV INDEX
                    </div>
                    <div className="highlight-value">
                      {uvIndex !== undefined ? uvIndex.toFixed(1) : '--'}
                    </div>
                    <div className="highlight-note">Today's maximum</div>
                  </div>
                </div>
              </section>

              <section className="forecast-section">
                <div className="section-heading">
                  <div className="section-label">HOURLY FORECAST</div>
                  <div className="section-caption">Next available 8 hours</div>
                </div>

                <div className="hourly-grid">
                  {hourlyItems.map((item, index) => (
                    <div className="hour-card" key={item.time}>
                      <div className="hour-time">
                        {index === 0 ? 'Now' : formatHour(item.time)}
                      </div>

                      <WeatherIcon code={item.code} size={29} />

                      <div className="hour-temp">
                        {Math.round(item.temperature)}°
                      </div>

                      <div className="rain-chance">
                        <Droplets size={11} />
                        {item.rain ?? 0}%
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="forecast-section">
                <div className="section-heading">
                  <div className="section-label">7-DAY FORECAST</div>
                  <div className="section-caption">Your week at a glance</div>
                </div>

                <div className="daily-list">
                  {daily.time.map((date, index) => (
                    <div className="daily-row" key={date}>
                      <div className="daily-day">
                        {formatDay(date, index)}
                      </div>

                      <div className="daily-condition">
                        <WeatherIcon
                          code={daily.weather_code[index]}
                          size={25}
                        />
                        <span>
                          {weatherTypes[daily.weather_code[index]]?.[0] || 'Cloudy'}
                        </span>
                      </div>

                      <div className="daily-rain">
                        {daily.precipitation_probability_max[index] ?? 0}%
                      </div>

                      <div className="daily-temperatures">
                        <span className="daily-high">
                          {Math.round(daily.temperature_2m_max[index])}°
                        </span>
                        <span className="daily-low">
                          {Math.round(daily.temperature_2m_min[index])}°
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="sun-times">
                  <div className="sun-time">
                    <Sunrise size={18} color="#FFD477" />
                    Sunrise: {formatHour(daily.sunrise[0])}
                  </div>
                  <div className="sun-time">
                    <Sunset size={18} color="#F2A77C" />
                    Sunset: {formatHour(daily.sunset[0])}
                  </div>
                </div>
              </section>

              <footer className="footer">
                <span>SKYCAST © 2026 · WEATHER, REIMAGINED</span>
                <span>WEATHER DATA POWERED BY OPEN-METEO</span>
              </footer>
            </>
          ) : (
            <div className="empty-state">
              Search for a city to view its weather.
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default App;
