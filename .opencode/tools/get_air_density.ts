import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Calcula la densidad del aire a partir de temperatura, presión y humedad. Crítico para fuerza de arrastre.",
  args: {
    temperature_c: tool.schema.number({ description: "Temperatura en °C" }),
    pressure_hpa: tool.schema.number({ description: "Presión atmosférica en hPa" }),
    humidity_pct: tool.schema.number({ description: "Humedad relativa en % (0-100)" }),
  },
  execute({ temperature_c, pressure_hpa, humidity_pct }) {
    const T = temperature_c + 273.15
    const P = pressure_hpa * 100
    const R = 287.058
    const P_vap = humidity_pct / 100 * 6.112 * Math.exp((17.67 * temperature_c) / (temperature_c + 243.5))
    const rho = (P - P_vap * 0.378) / (R * T)
    return {
      air_density_kgm3: parseFloat(rho.toFixed(4)),
      dynamic_viscosity_Pas: 1.458e-6 * (T ** 1.5) / (T + 110.4),
      kinematic_viscosity_m2s: null,
      formula: "ρ = (P - 0.378·Pv) / (R·T)",
    }
  },
})
