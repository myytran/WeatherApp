// src/services/weatherService.js

// Your API configuration
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || '64b241373b8698297938e0ffaba6f34a';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Helper function to build URL with parameters
const buildUrl = (endpoint, params) => {
  const url = new URL(`${BASE_URL}${endpoint}`);
  
  // Add API key to all requests
  params.appid = API_KEY;
  
  // Add parameters to URL
  Object.keys(params).forEach(key => 
    url.searchParams.append(key, params[key])
  );
  
  return url;
};

// Service object with all weather-related API calls
const weatherService = {
  /**
   * Get current weather for a city
   * @param {string} city - City name (e.g., "London" or "London,UK")
   * @returns {Promise} Weather data
   */
  getCurrentWeather: async (city) => {
    try {
      const url = buildUrl('/weather', {
        q: city,
        units: 'metric' // Use metric units (Celsius)
      });

      const response = await fetch(url);
      
      // Check if response is ok
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Transform the data to a cleaner format
      return {
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        pressure: data.main.pressure,
        // Add more fields as needed
        raw: data // Keep raw data if needed
      };
    } catch (error) {
      console.error('Error fetching weather:', error);
      throw error;
    }
  },

  /**
   * Get 5-day forecast for a city
   * @param {string} city - City name
   * @returns {Promise} Forecast data
   */
  getForecast: async (city) => {
    try {
      const url = buildUrl('/forecast', {
        q: city,
        units: 'metric',
        cnt: 40 // Number of forecast items (5 days * 8 times per day)
      });

      const response = await fetch(url);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Group forecast by day
      const dailyForecast = {};
      
      data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        
        if (!dailyForecast[date]) {
          dailyForecast[date] = {
            date: date,
            temps: [],
            weather: item.weather[0],
            humidity: item.main.humidity
          };
        }
        
        dailyForecast[date].temps.push(item.main.temp);
      });
      
      // Calculate daily averages
      const forecast = Object.values(dailyForecast).map(day => ({
        ...day,
        avgTemp: Math.round(
          day.temps.reduce((a, b) => a + b, 0) / day.temps.length
        ),
        minTemp: Math.round(Math.min(...day.temps)),
        maxTemp: Math.round(Math.max(...day.temps))
      }));
      
      return {
        city: data.city.name,
        country: data.city.country,
        forecast: forecast.slice(0, 5), // Return 5 days
        raw: data
      };
    } catch (error) {
      console.error('Error fetching forecast:', error);
      throw error;
    }
  },

  /**
   * Get weather by coordinates
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @returns {Promise} Weather data
   */
  getWeatherByCoords: async (lat, lon) => {
    try {
      const url = buildUrl('/weather', {
        lat: lat,
        lon: lon,
        units: 'metric'
      });

      const response = await fetch(url);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      return {
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        coords: { lat, lon },
        raw: data
      };
    } catch (error) {
      console.error('Error fetching weather by coords:', error);
      throw error;
    }
  },

  /**
   * Search for cities
   * @param {string} query - Search query
   * @param {number} limit - Number of results (default: 5)
   * @returns {Promise} List of cities
   */
  searchCities: async (query, limit = 5) => {
    try {
      // Using the geocoding API
      const url = new URL('http://api.openweathermap.org/geo/1.0/direct');
      url.searchParams.append('q', query);
      url.searchParams.append('limit', limit);
      url.searchParams.append('appid', API_KEY);

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data.map(city => ({
        name: city.name,
        country: city.country,
        state: city.state,
        lat: city.lat,
        lon: city.lon,
        displayName: `${city.name}${city.state ? `, ${city.state}` : ''}, ${city.country}`
      }));
    } catch (error) {
      console.error('Error searching cities:', error);
      throw error;
    }
  }
};

// Export the service
export default weatherService;

// Also export individual functions if you prefer
export const { 
  getCurrentWeather, 
  getForecast, 
  getWeatherByCoords,
  searchCities 
} = weatherService;