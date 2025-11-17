import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

interface WeatherData {
  cityName: string;
  temperature: number;
  windSpeed: number;
  humidity: number;
  apparentTemperature: number;
  weatherCode: number;
  precipitation: number;
}

interface SearchHistory {
  city: string;
  timestamp: Date;
}

export default function WeatherScreen() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const colorScheme = useColorScheme();

  const getWeatherDescription = (code: number): { icon: string; text: string } => {
    const weatherCodes: Record<number, { icon: string; text: string }> = {
      0: { icon: '☀️', text: 'Trời quang đãng' },
      1: { icon: '🌤️', text: 'Trời ít mây' },
      2: { icon: '⛅', text: 'Trời có mây' },
      3: { icon: '☁️', text: 'Trời nhiều mây' },
      45: { icon: '🌫️', text: 'Có sương mù' },
      48: { icon: '🌫️', text: 'Sương mù dày đặc' },
      51: { icon: '🌧️', text: 'Mưa phùn nhẹ' },
      53: { icon: '🌧️', text: 'Mưa phùn vừa' },
      55: { icon: '🌧️', text: 'Mưa phùn nặng hạt' },
      61: { icon: '🌦️', text: 'Mưa nhẹ' },
      63: { icon: '🌧️', text: 'Mưa vừa' },
      65: { icon: '🌧️', text: 'Mưa to' },
      71: { icon: '🌨️', text: 'Tuyết rơi nhẹ' },
      73: { icon: '🌨️', text: 'Tuyết rơi vừa' },
      75: { icon: '❄️', text: 'Tuyết rơi dày' },
      77: { icon: '❄️', text: 'Mưa đá' },
      80: { icon: '🌦️', text: 'Mưa rào nhẹ' },
      81: { icon: '🌧️', text: 'Mưa rào vừa' },
      82: { icon: '⛈️', text: 'Mưa rào nặng hạt' },
      85: { icon: '🌨️', text: 'Tuyết rơi nhẹ' },
      86: { icon: '❄️', text: 'Tuyết rơi nặng' },
      95: { icon: '⛈️', text: 'Giông bão' },
      96: { icon: '⛈️', text: 'Giông bão có mưa đá nhẹ' },
      99: { icon: '⛈️', text: 'Giông bão có mưa đá nặng' },
    };
    return weatherCodes[code] || { icon: '🌡️', text: 'Không xác định' };
  };

  const fetchWeather = async () => {
    if (!city.trim()) {
      setError('Vui lòng nhập tên thành phố');
      return;
    }

    setLoading(true);
    setError('');
    setWeather(null);

    try {
      // First, get coordinates for the city using geocoding API
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=vi&format=json`
      );
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError('Không tìm thấy thành phố');
        setLoading(false);
        return;
      }

      const { latitude, longitude, name } = geoData.results[0];

      // Get weather data using the coordinates with more parameters
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`
      );
      const weatherData = await weatherResponse.json();

      const newWeatherData: WeatherData = {
        cityName: name || city,
        temperature: Math.round(weatherData.current.temperature_2m),
        windSpeed: Math.round(weatherData.current.wind_speed_10m),
        humidity: weatherData.current.relative_humidity_2m,
        apparentTemperature: Math.round(weatherData.current.apparent_temperature),
        weatherCode: weatherData.current.weather_code,
        precipitation: weatherData.current.precipitation,
      };

      setWeather(newWeatherData);
      
      // Add to search history
      setSearchHistory(prev => {
        const newHistory: SearchHistory = {
          city: name || city,
          timestamp: new Date(),
        };
        // Keep only last 5 searches, avoid duplicates
        const filtered = prev.filter(h => h.city.toLowerCase() !== newHistory.city.toLowerCase());
        return [newHistory, ...filtered].slice(0, 5);
      });
    } catch {
      setError('Lỗi khi lấy dữ liệu thời tiết');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          🌤️ Thời Tiết
        </ThemedText>

      <ThemedView style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colorScheme === 'dark' ? '#333' : '#f5f5f5',
              color: colorScheme === 'dark' ? '#fff' : '#000',
              borderColor: colorScheme === 'dark' ? '#555' : '#ddd',
            },
          ]}
          placeholder="Nhập tên thành phố (ví dụ: Hanoi, Ho Chi Minh)"
          placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
          value={city}
          onChangeText={(text) => {
            setCity(text);
            setError('');
          }}
        />

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: colorScheme === 'dark' ? '#4a90e2' : '#007AFF' },
          ]}
          onPress={fetchWeather}
          disabled={loading}
          activeOpacity={0.7}
        >
          <ThemedText style={styles.buttonText}>Xem thời tiết</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {error ? (
        <ThemedView style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>⚠️ {error}</ThemedText>
        </ThemedView>
      ) : null}

      {loading ? (
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colorScheme === 'dark' ? '#4a90e2' : '#007AFF'} />
          <ThemedText style={styles.loadingText}>Đang tải…</ThemedText>
        </ThemedView>
      ) : null}

      {weather && !loading ? (
        <ThemedView style={styles.weatherContainer}>
          {/* City and Weather Code */}
          <ThemedView style={[
            styles.mainWeatherCard,
            { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#ffffff' }
          ]}>
            <ThemedText type="title" style={styles.cityName}>
              📍 {weather.cityName}
            </ThemedText>
            <ThemedText style={styles.weatherCondition}>
              {getWeatherDescription(weather.weatherCode).icon} {getWeatherDescription(weather.weatherCode).text}
            </ThemedText>
            <ThemedText style={styles.mainTemp}>{weather.temperature}°C</ThemedText>
            <ThemedText style={styles.feelsLike}>Cảm giác như {weather.apparentTemperature}°C</ThemedText>
          </ThemedView>

          {/* Weather Details Grid */}
          <ThemedView style={styles.detailsGrid}>
            <ThemedView style={[styles.detailCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.detailIcon}>💨</ThemedText>
              <ThemedText style={styles.detailLabel}>Tốc độ gió</ThemedText>
              <ThemedText style={styles.detailValue}>{weather.windSpeed} km/h</ThemedText>
            </ThemedView>

            <ThemedView style={[styles.detailCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.detailIcon}>💧</ThemedText>
              <ThemedText style={styles.detailLabel}>Độ ẩm</ThemedText>
              <ThemedText style={styles.detailValue}>{weather.humidity}%</ThemedText>
            </ThemedView>

            <ThemedView style={[styles.detailCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.detailIcon}>🌧️</ThemedText>
              <ThemedText style={styles.detailLabel}>Lượng mưa</ThemedText>
              <ThemedText style={styles.detailValue}>{weather.precipitation} mm</ThemedText>
            </ThemedView>

            <ThemedView style={[styles.detailCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.detailIcon}>🌡️</ThemedText>
              <ThemedText style={styles.detailLabel}>Nhiệt độ cảm nhận</ThemedText>
              <ThemedText style={styles.detailValue}>{weather.apparentTemperature}°C</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      ) : null}

      {/* Search History */}
      {searchHistory.length > 0 && !loading && (
        <ThemedView style={styles.historySection}>
          <ThemedText type="subtitle" style={styles.historyTitle}>
            🕒 Lịch sử tìm kiếm:
          </ThemedText>
          <ThemedView style={styles.historyList}>
            {searchHistory.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.historyItem,
                  { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }
                ]}
                onPress={() => {
                  setCity(item.city);
                  fetchWeather();
                }}
                activeOpacity={0.7}
              >
                <ThemedText style={styles.historyCity}>📍 {item.city}</ThemedText>
                <ThemedText style={styles.historyTime}>
                  {item.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ThemedView>
        </ThemedView>
      )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  title: {
    marginBottom: 25,
    textAlign: 'center',
  },
  inputContainer: {
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorContainer: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 16,
    textAlign: 'center',
  },
  loadingContainer: {
    marginTop: 40,
    alignItems: 'center',
    gap: 15,
  },
  loadingText: {
    fontSize: 16,
  },
  weatherContainer: {
    marginTop: 25,
    gap: 15,
  },
  mainWeatherCard: {
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cityName: {
    marginBottom: 10,
    textAlign: 'center',
  },
  weatherCondition: {
    fontSize: 18,
    marginBottom: 15,
    opacity: 0.8,
  },
  mainTemp: {
    fontSize: 64,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  feelsLike: {
    fontSize: 16,
    opacity: 0.6,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailCard: {
    flex: 1,
    minWidth: 150,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 8,
    textAlign: 'center',
  },
  detailValue: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  historySection: {
    marginTop: 25,
  },
  historyTitle: {
    marginBottom: 15,
    fontSize: 18,
  },
  historyList: {
    gap: 10,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
  },
  historyCity: {
    fontSize: 16,
    fontWeight: '600',
  },
  historyTime: {
    fontSize: 14,
    opacity: 0.6,
  },
  weatherTitle: {
    textAlign: 'center',
    marginBottom: 10,
  },
  weatherItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    padding: 15,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  weatherIcon: {
    fontSize: 36,
  },
  weatherLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 5,
  },
  weatherValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
