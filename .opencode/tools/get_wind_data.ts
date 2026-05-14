import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Obtiene datos de viento real desde OpenWeather para simulación aerodinámica",
  args: {
    lat: tool.schema.number({ description: "Latitud de la ubicación" }),
    lon: tool.schema.number({ description: "Longitud de la ubicación" }),
  },
  async execute({ lat, lon }) {
    const apiKey = process.env.OPENWEATHER_API_KEY || "TU_API_KEY"
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    )
    if (!res.ok) throw new Error(`OpenWeather error: ${res.status}`)
    const data = await res.json()
    return {
      location: data.name,
      country: data.sys?.country,
      wind_speed_ms: data.wind.speed,
      wind_speed_kmh: (data.wind.speed * 3.6).toFixed(1),
      wind_direction_deg: data.wind.deg,
      wind_gust_ms: data.wind.gust ?? null,
      temperature_c: data.main.temp,
      pressure_hpa: data.main.pressure,
      humidity_pct: data.main.humidity,
      description: data.weather?.[0]?.description,
      timestamp: new Date().toISOString(),
    }
  },
})
