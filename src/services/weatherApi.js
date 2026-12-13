// OpenWeatherMap API Integration
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Mock weather data for demo when API key is not configured
const mockWeatherData = {
    temperature: 24,
    humidity: 65,
    description: 'Partly Cloudy',
    icon: '02d',
    city: 'Your City',
    country: 'Country',
    windSpeed: 12,
    uvIndex: 5,
    feelsLike: 26
};

export async function getCurrentWeather(city = null, lat = null, lon = null) {
    // If no API key configured, return mock data
    if (!API_KEY) {
        return mockWeatherData;
    }

    try {
        let url;
        if (city) {
            url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        } else if (lat != null && lon != null) {
            url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        } else {
            // Try to get user's location
            const position = await getCurrentPosition();
            url = `${BASE_URL}/weather?lat=${position.lat}&lon=${position.lon}&appid=${API_KEY}&units=metric`;
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Weather data fetch failed');
        }

        const data = await response.json();
        return {
            temperature: Math.round(data.main.temp),
            humidity: data.main.humidity,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            city: data.name,
            country: data.sys.country,
            windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
            feelsLike: Math.round(data.main.feels_like)
        };
    } catch (error) {
        console.error('Error fetching weather:', error);
        return mockWeatherData;
    }
}

function getCurrentPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation not supported'));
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
                reject(error);
            },
            { timeout: 10000 }
        );
    });
}

// Estimate indoor conditions based on user inputs and outdoor weather
export function estimateIndoorConditions(outdoorWeather, userProfile) {
    const baseTemp = outdoorWeather.temperature;
    const baseHumidity = outdoorWeather.humidity;

    // Estimate indoor temperature (typically controlled)
    let indoorTemp = baseTemp;
    if (baseTemp < 18) indoorTemp = 20; // Heating
    if (baseTemp > 28) indoorTemp = 24; // Cooling

    // Estimate indoor humidity
    let indoorHumidity = baseHumidity;
    if (userProfile.roomType === 'bathroom') {
        indoorHumidity = Math.min(85, baseHumidity + 20);
    } else if (userProfile.roomType === 'kitchen') {
        indoorHumidity = Math.min(70, baseHumidity + 10);
    } else {
        indoorHumidity = Math.max(30, Math.min(60, baseHumidity - 10));
    }

    // Estimate light levels based on window direction and count
    let lightLevel = 'medium';
    if (userProfile.sunlightHours >= 6 && userProfile.directSunlight) {
        lightLevel = 'high';
    } else if (userProfile.sunlightHours <= 2 || userProfile.hasObstructions) {
        lightLevel = 'low';
    }

    return {
        temperature: indoorTemp,
        humidity: indoorHumidity,
        lightLevel,
        airQuality: estimateAirQuality(userProfile)
    };
}

function estimateAirQuality(userProfile) {
    // Simple air quality estimation based on windows and plants
    let score = 50;

    if (userProfile.windowCount >= 2) score += 15;
    if (userProfile.sunlightHours >= 4) score += 10;
    if (userProfile.spaceSize === 'large') score -= 10;
    if (userProfile.spaceSize === 'small') score += 10;

    if (score >= 70) return 'good';
    if (score >= 50) return 'moderate';
    return 'poor';
}

export function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': '☀️', '01n': '🌙',
        '02d': '⛅', '02n': '☁️',
        '03d': '☁️', '03n': '☁️',
        '04d': '☁️', '04n': '☁️',
        '09d': '🌧️', '09n': '🌧️',
        '10d': '🌦️', '10n': '🌧️',
        '11d': '⛈️', '11n': '⛈️',
        '13d': '❄️', '13n': '❄️',
        '50d': '🌫️', '50n': '🌫️'
    };
    return iconMap[iconCode] || '🌡️';
}