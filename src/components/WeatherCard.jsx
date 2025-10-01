import React from 'react';
import { useCurrentWeather } from '../hooks/useWeather';

function WeatherCard({ city }) {



  const { 
    data,           // The weather data
    isLoading,      // True while fetching for the first time
    isFetching,     // True while fetching (including background refetches)
    isError,        // True if the query failed
    error,          // The error object if query failed
    refetch,        // Function to manually refetch
    isSuccess,      // True if query succeeded
    dataUpdatedAt   // Timestamp of when data was last updated
  } = useCurrentWeather(city);

  if (isLoading) {
    return (
      <div className="weather-card loading">
        <div className="spinner"></div>
        <p>Loading weather for {city}...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="weather-card error">
        <h3>⚠️ Error Loading Weather</h3>
        <p>{error?.message || 'Failed to load weather data'}</p>
        <button onClick={() => refetch()}>
          Try Again
        </button>
      </div>
    );
  }

  // Handle no data state (shouldn't happen if enabled is set correctly)
  if (!data) {
    return (
      <div className="weather-card empty">
        <p>No weather data available</p>
      </div>
    );
  }

  // Format the last updated time
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Main render with weather data
  return (
    <div className="weather-card">
      {isFetching && (
        <div className="fetching-indicator">
          <span>Updating...</span>
        </div>
      )}

      <div className="weather-main">
        <div className="temperature">
          <span className="temp-value">{data.temperature}°C</span>
          <span className="feels-like">Feels like {data.feelsLike}°C</span>
        </div>
        
        <div className="weather-icon">
          <img 
            src={`https://openweathermap.org/img/wn/${data.icon}@2x.png`}
            alt={data.description}
          />
          <p className="description">{data.description}</p>
        </div>
      </div>

      <div className="weather-details">
        <div className="detail-item">
          <span className="label">💧 Humidity</span>
          <span className="value">{data.humidity}%</span>
        </div>
        <div className="detail-item">
          <span className="label">💨 Wind</span>
          <span className="value">{data.windSpeed} m/s</span>
        </div>
        <div className="detail-item">
          <span className="label">🔽 Pressure</span>
          <span className="value">{data.pressure} hPa</span>
        </div>
      </div>

      <div className="weather-footer">
        <small>
          Last updated: {formatTime(dataUpdatedAt)}
        </small>
      </div>
    </div>
  );
}

export default WeatherCard;

// CSS you can add to your styles
const styles = `
.weather-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  position: relative;
  max-width: 400px;
  margin: 20px auto;
}

.weather-card.loading,
.weather-card.error,
.weather-card.empty {
  text-align: center;
  padding: 40px 20px;
}

.fetching-indicator {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #007bff;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.weather-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.weather-header h2 {
  margin: 0;
  color: #333;
}

.refresh-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.refresh-btn:hover {
  background: #0056b3;
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.weather-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.temperature {
  display: flex;
  flex-direction: column;
}

.temp-value {
  font-size: 48px;
  font-weight: bold;
  color: #333;
}

.feels-like {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.weather-icon {
  text-align: center;
}

.weather-icon img {
  width: 80px;
  height: 80px;
}

.description {
  text-transform: capitalize;
  color: #666;
  margin: 0;
}

.weather-details {
  display: flex;
  justify-content: space-between;
  padding: 15px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  margin-bottom: 15px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.detail-item .label {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.detail-item .value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.weather-footer {
  text-align: center;
  color: #999;
}

.spinner {
  border: 3px solid #f3f3f3;
  border-top: 3px solid #007bff;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;