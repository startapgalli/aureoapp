import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Obtiene contexto geográfico (elevación, terreno) de una ubicación usando Open Elevation API",
  args: {
    lat: tool.schema.number({ description: "Latitud" }),
    lon: tool.schema.number({ description: "Longitud" }),
    radius_km: tool.schema.number({ description: "Radio de contexto en km", optional: true }),
  },
  async execute({ lat, lon, radius_km = 5 }) {
    const res = await fetch(
      `https://api.open-elevation.com/api/v1/lookup?locations=${lat},${lon}`
    )
    if (!res.ok) throw new Error(`Elevation API error: ${res.status}`)
    const data = await res.json()
    const elevation = data.results?.[0]?.elevation ?? 0
    const resolution = 0.01
    const points = []
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const dlat = (radius_km / 111.32) * Math.cos(angle)
      const dlon = (radius_km / (111.32 * Math.cos(lat * Math.PI / 180))) * Math.sin(angle)
      points.push({ lat: lat + dlat, lon: lon + dlon })
    }
    return {
      elevation_m: elevation,
      radius_km,
      terrain_profile: points,
      summary: `Elevación: ${elevation}m en (${lat}, ${lon}). Radio de contexto: ${radius_km}km.`,
    }
  },
})
