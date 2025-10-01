// src/App.jsx
import React, { useState } from 'react';
import { useCurrentWeather, useForecast, useCitySearch } from './hooks/useWeather';
import './App.css';

function App() {
  const [selectedCity, setSelectedCity] = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Use React Query hooks
  const { 
    data: searchResults,
    isLoading: isSearching 
  } = useCitySearch(searchInput);

  const { 
    data: currentWeather,
    isLoading: isWeatherLoading,
    error: weatherError,
    isFetching: isWeatherFetching,
    refetch: refetchWeather
  } = useCurrentWeather(selectedCity);

  const {
    data: forecastData,
    isLoading: isForecastLoading,
    error: forecastError
  } = useForecast(selectedCity);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmedInput = searchInput.trim();
    
    if (trimmedInput) {
      setSelectedCity(trimmedInput);
      setSearchInput('');
    }
  };

  const handleCitySelect = (cityName) => {
    setSelectedCity(cityName);
    setSearchInput('');
  };

  const handleInputChange = (e) => {
    setSearchInput(e.target.value);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <h1>⛅ Weather App</h1>
        <p>Built with React Query + Vite</p>
      </header>

      <main className="app-main">
        {/* Search Form */}
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={searchInput}
            onChange={handleInputChange}
            placeholder="Enter city name (e.g., London, New York)..."
            className="search-input"
          />
          <button 
            type="submit" 
            className="search-button"
            disabled={!searchInput.trim()}
          >
            Search
          </button>
        </form>

        {/* City Search Suggestions */}
        {searchInput.length >= 2 && searchResults && searchResults.length > 0 && (
          <div className="search-suggestions">
            <p className="suggestions-label">Did you mean:</p>
            <div className="suggestions-list">
              {searchResults.map((result, index) => (
                <button
                  key={index}
                  onClick={() => handleCitySelect(result.displayName || result.name)}
                  className="suggestion-item"
                >
                  {result.displayName || `${result.name}, ${result.country}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading State for Search */}
        {isSearching && (
          <div className="search-loading">
            <span>Searching cities...</span>
          </div>
        )}

        {/* Weather Display */}
        {selectedCity && (
          <div className="weather-container">
            <h2 className="selected-city">Weather for: {selectedCity}</h2>
            
            {/* Loading States */}
            {(isWeatherLoading || isForecastLoading) && (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading weather data...</p>
              </div>
            )}

            {/* Error States */}
            {(weatherError || forecastError) && (
              <div className="error-container">
                <p className="error-message">
                  ⚠️ {weatherError?.message || forecastError?.message || 'Failed to load weather data'}
                </p>
                <button 
                  onClick={() => refetchWeather()}
                  className="retry-button"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Current Weather */}
            {currentWeather && !isWeatherLoading && (
              <div className="current-weather">
                {/* Fetching Indicator */}
                {isWeatherFetching && (
                  <div className="fetching-badge">Updating...</div>
                )}
                
                <div className="weather-main">
                  <div className="temperature-section">
                    <span className="temperature">{currentWeather.temperature}°C</span>
                    <span className="feels-like">Feels like {currentWeather.feelsLike}°C</span>
                  </div>
                  
                  <div className="weather-icon-section">
                    <img 
                      src={`https://openweathermap.org/img/wn/${currentWeather.icon}@2x.png`}
                      alt={currentWeather.description}
                      className="weather-icon"
                    />
                    <p className="weather-description">{currentWeather.description}</p>
                  </div>
                </div>

                <div className="weather-details">
                  <div className="detail">
                    <span className="detail-label">💧 Humidity</span>
                    <span className="detail-value">{currentWeather.humidity}%</span>
                  </div>
                  <div className="detail">
                    <span className="detail-label">💨 Wind</span>
                    <span className="detail-value">{currentWeather.windSpeed} m/s</span>
                  </div>
                  <div className="detail">
                    <span className="detail-label">🔽 Pressure</span>
                    <span className="detail-value">{currentWeather.pressure} hPa</span>
                  </div>
                </div>

                <button 
                  onClick={() => refetchWeather()}
                  className="refresh-button"
                  disabled={isWeatherFetching}
                >
                  🔄 Refresh Weather
                </button>
              </div>
            )}

            {/* Forecast */}
            {forecastData && !isForecastLoading && (
              <div className="forecast-section">
                <h3 className="forecast-title">5-Day Forecast</h3>
                <div className="forecast-grid">
                  {forecastData.forecast.map((day, index) => (
                    <div key={index} className="forecast-day">
                      <p className="forecast-date">{day.date}</p>
                      <img 
                        src={`https://openweathermap.org/img/wn/${day.weather.icon}@2x.png`}
                        alt={day.weather.description}
                        className="forecast-icon"
                      />
                      <div className="forecast-temps">
                        <span className="temp-max">{day.maxTemp}°</span>
                        <span className="temp-min">{day.minTemp}°</span>
                      </div>
                      <p className="forecast-description">{day.weather.main}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Helper Text */}
        {!selectedCity && (
          <div className="empty-state">
            <p>Enter a city name above to get started</p>
            <p className="hint">Try searching for "London", "Paris", or "Tokyo"</p>
          </div>
        )}

        {/* React Query Status Info (Development) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="dev-info">
            <h4>React Query Status (Dev Only):</h4>
            <p>
              Weather Cache: {currentWeather ? 'Hit ✅' : 'Miss ❌'} | 
              Forecast Cache: {forecastData ? 'Hit ✅' : 'Miss ❌'}
            </p>
            <p className="dev-hint">
              Open React Query DevTools (bottom right) to see cache details
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;