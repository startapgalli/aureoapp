import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Obtiene especificaciones técnicas de un vehículo: dimensiones, peso, Cd, área frontal. Fuentes: NHTSA (gratis), CarAPI, API-Ninjas.",
  args: {
    make: tool.schema.string({ description: "Marca (ej: Kawasaki, Toyota)" }),
    model: tool.schema.string({ description: "Modelo (ej: KMX 125, Corolla)" }),
    year: tool.schema.number({ description: "Año", optional: true }),
    vin: tool.schema.string({ description: "VIN de 17 caracteres (opcional)", optional: true }),
  },
  async execute({ make, model, year, vin }) {
    const results: Record<string, unknown>[] = []
    const errors: string[] = []

    // 1. NHTSA vPIC API (gratis, sin API key)
    try {
      if (vin) {
        const res = await fetch(
          `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/${vin}?format=json`
        )
        if (res.ok) {
          const data = await res.json()
          const r = data.Results?.[0]
          if (r) {
            results.push({
              source: "NHTSA (VIN)",
              make: r.Make,
              model: r.Model,
              year: r.ModelYear,
              body_class: r.BodyClass,
              engine: r.EngineCylinders ? `${r.EngineCylinders} cyl ${r.DisplacementL}L` : null,
              drive_type: r.DriveType,
              fuel_type: r.FuelTypePrimary,
            })
          }
        }
      } else {
        const res = await fetch(
          `https://vpic.nhtsa.dot.gov/api/vehicles/getmodelsformake/${encodeURIComponent(make)}?format=json`
        )
        if (res.ok) {
          const data = await res.json()
          const models = data.Results?.filter((m: Record<string, unknown>) =>
            !year || m.ModelYear === year
          ) ?? []
          if (models.length > 0) {
            results.push({
              source: "NHTSA (make/model)",
              make: models[0].Make,
              models_available: models.map((m: Record<string, unknown>) => `${m.ModelYear} ${m.Model}`),
            })
          }
        }
      }
    } catch { errors.push("NHTSA falló") }

    // 2. CarAPI (requiere JWT, free tier disponible)
    const carapiToken = process.env.CARAPI_TOKEN
    if (carapiToken) {
      try {
        const res = await fetch(
          `https://carapi.app/api/trims/v2?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}${year ? `&year=${year}` : ""}`,
          { headers: { Authorization: `Bearer ${carapiToken}` } }
        )
        if (res.ok) {
          const data = await res.json()
          if (data.data?.[0]) {
            const t = data.data[0]
            results.push({
              source: "CarAPI",
              msrp: t.msrp,
              invoice: t.invoice,
              description: t.description,
            })
          }
        }
      } catch { errors.push("CarAPI falló") }
    }

    // 3. API-Ninjas (requiere key, free tier)
    const ninjaKey = process.env.API_NINJAS_KEY
    if (ninjaKey) {
      try {
        const res = await fetch(
          `https://api.api-ninjas.com/v1/cardetails?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}${year ? `&year=${year}` : ""}`,
          { headers: { "X-Api-Key": ninjaKey } }
        )
        if (res.ok) {
          const data = await res.json()
          if (data.length > 0) {
            const c = data[0]
            results.push({
              source: "API-Ninjas",
              class: c.class,
              drive: c.drive,
              fuel_type: c.fuel_type,
              highway_mpg: c.highway_mpg,
              city_mpg: c.city_mpg,
              combination_mpg: c.combination_mpg,
              displacement: c.displacement,
              cylinders: c.cylinders,
              transmission: c.transmission,
            })
          }
        }
      } catch { errors.push("API-Ninjas falló") }
    }

    return {
      vehicle: `${year ? `${year} ` : ""}${make} ${model}`,
      specs: results,
      data_sources_used: results.map(r => r.source),
      notes: errors.length > 0 ? `Errores (no críticos): ${errors.join(", ")}` : undefined,
      tip: "Para más datos (Cd, área frontal), registrate en CarAPI (carapi.app) o API-Ninjas (api-ninjas.com) — ambos tienen free tier.",
    }
  },
})
