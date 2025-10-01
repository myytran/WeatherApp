// src/hooks/useWeather.js

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import weatherService from '../services/weatherService';

/**
 * Custom hook to fetch current weather data
 * @param {string} city - City name to fetch weather for
 * @param {Object} options - Additional React Query options
 */
export const useCurrentWeather = (city, options = {}) => {
  return useQuery({
    // Unique key for this query - React Query uses this for caching
    queryKey: ['weather', 'current', city],
    
    // Function that fetches the data
    queryFn: () => weatherService.getCurrentWeather(city),
    
    // Only run query if city is provided
    enabled: !!city,
    
    // How long the data is considered fresh (5 minutes)
    staleTime: 5 * 60 * 1000,
    
    // How long to keep data in cache (10 minutes)
    cacheTime: 10 * 60 * 1000,
    
    // Retry failed requests once
    retry: 1,
    
    // Don't refetch on window focus
    refetchOnWindowFocus: false,
    
    // Spread any additional options
    ...options
  });
};

/**
 * Custom hook to fetch weather forecast
 * @param {string} city - City name
 * @param {Object} options - Additional options
 */
export const useForecast = (city, options = {}) => {
  return useQuery({
    queryKey: ['weather', 'forecast', city],
    queryFn: () => weatherService.getForecast(city),
    enabled: !!city,
    staleTime: 10 * 60 * 1000, // Forecast data can be cached longer
    cacheTime: 30 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
    ...options
  });
};

/**
 * Custom hook to fetch weather by coordinates
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {Object} options - Additional options
 */
export const useWeatherByCoords = (lat, lon, options = {}) => {
  return useQuery({
    queryKey: ['weather', 'coords', lat, lon],
    queryFn: () => weatherService.getWeatherByCoords(lat, lon),
    enabled: !!(lat && lon),
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
    retry: 1,
    ...options
  });
};

/**
 * Custom hook to search for cities
 * @param {string} query - Search query
 * @param {Object} options - Additional options
 */
export const useCitySearch = (query, options = {}) => {
  return useQuery({
    queryKey: ['cities', 'search', query],
    queryFn: () => weatherService.searchCities(query),
    enabled: () => query.length > 0,
    staleTime: 60 * 60 * 1000, // City data doesn't change often
    cacheTime: 60 * 60 * 1000,
    retry: false, // Don't retry search queries
    ...options
  });
};

/**
 * Custom hook to get weather for user's current location
 */
export const useCurrentLocationWeather = () => {
  // First, get user's location
  const { 
    data: location, 
    isLoading: locationLoading,
    error: locationError 
  } = useQuery({
    queryKey: ['location', 'current'],
    queryFn: () => {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation is not supported'));
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lon: position.coords.longitude
            });
          },
          (error) => {
            reject(new Error(`Location error: ${error.message}`));
          },
          {
            timeout: 10000,
            enableHighAccuracy: true
          }
        );
      });
    },
    staleTime: 10 * 60 * 1000, // Cache location for 10 minutes
    cacheTime: 30 * 60 * 1000,
    retry: false
  });

  // Then, get weather for that location
  const weatherQuery = useWeatherByCoords(
    location?.lat,
    location?.lon,
    {
      enabled: !!location
    }
  );

  return {
    ...weatherQuery,
    isLoading: locationLoading || weatherQuery.isLoading,
    error: locationError || weatherQuery.error,
    location
  };
};

/**
 * Custom hook to prefetch weather data
 * Useful for improving perceived performance
 */
export const usePrefetchWeather = () => {
  const queryClient = useQueryClient();

  const prefetchWeather = async (city) => {
    // Prefetch both current weather and forecast
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: ['weather', 'current', city],
        queryFn: () => weatherService.getCurrentWeather(city),
        staleTime: 5 * 60 * 1000,
      }),
      queryClient.prefetchQuery({
        queryKey: ['weather', 'forecast', city],
        queryFn: () => weatherService.getForecast(city),
        staleTime: 10 * 60 * 1000,
      })
    ]);
  };

  return { prefetchWeather };
};

/**
 * Custom hook to manage favorite cities
 * This demonstrates how to use mutations with React Query
 */
export const useFavoriteCities = () => {
  const queryClient = useQueryClient();

  // Get favorites from localStorage (in a real app, this might be an API call)
  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => {
      const stored = localStorage.getItem('weatherFavorites');
      return stored ? JSON.parse(stored) : [];
    },
    staleTime: Infinity, // Never becomes stale
  });

  // Mutation to add a favorite
  const addFavorite = useMutation({
    mutationFn: async (city) => {
      const newFavorites = [...favorites, city];
      localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites));
      return newFavorites;
    },
    onSuccess: (newFavorites) => {
      // Update the cache
      queryClient.setQueryData(['favorites'], newFavorites);
    }
  });

  // Mutation to remove a favorite
  const removeFavorite = useMutation({
    mutationFn: async (city) => {
      const newFavorites = favorites.filter(f => f !== city);
      localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites));
      return newFavorites;
    },
    onSuccess: (newFavorites) => {
      queryClient.setQueryData(['favorites'], newFavorites);
    }
  });

  return {
    favorites,
    addFavorite: addFavorite.mutate,
    removeFavorite: removeFavorite.mutate,
    isAddingFavorite: addFavorite.isLoading,
    isRemovingFavorite: removeFavorite.isLoading
  };
};

/**
 * Custom hook to invalidate weather data
 * Useful for manual refresh functionality
 */
export const useRefreshWeather = () => {
  const queryClient = useQueryClient();

  const refreshWeather = (city) => {
    // Invalidate both current and forecast data
    queryClient.invalidateQueries(['weather', 'current', city]);
    queryClient.invalidateQueries(['weather', 'forecast', city]);
  };

  const refreshAllWeather = () => {
    // Invalidate all weather queries
    queryClient.invalidateQueries(['weather']);
  };

  return { refreshWeather, refreshAllWeather };
};