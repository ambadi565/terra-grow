// Vercel serverless function for OpenWeatherMap
// Place your OpenWeatherMap API key in Vercel environment variables as WEATHER_API_KEY

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { city, lat, lon } = req.body;
  const apiKey = process.env.WEATHER_API_KEY;
  const BASE_URL = "https://api.openweathermap.org/data/2.5";

  let url;
  if (city) {
    url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  } else if (lat && lon) {
    url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  } else {
    return res.status(400).json({ error: "Missing city or coordinates" });
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Weather data fetch failed");
    }
    const data = await response.json();
    res.status(200).json({
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      city: data.name,
      country: data.sys.country,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      feelsLike: Math.round(data.main.feels_like)
    });
  } catch (error) {
    res.status(500).json({ error: "Error fetching weather", details: error.message });
  }
}
