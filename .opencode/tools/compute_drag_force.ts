import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Calcula la fuerza de arrastre aerodinámico (F_d = 0.5 * ρ * v² * Cd * A)",
  args: {
    air_density: tool.schema.number({ description: "Densidad del aire en kg/m³" }),
    velocity_ms: tool.schema.number({ description: "Velocidad relativa en m/s" }),
    drag_coefficient: tool.schema.number({ description: "Coeficiente de arrastre Cd (adimensional)" }),
    frontal_area_m2: tool.schema.number({ description: "Área frontal en m²" }),
  },
  execute({ air_density, velocity_ms, drag_coefficient, frontal_area_m2 }) {
    const drag_force_N = 0.5 * air_density * velocity_ms ** 2 * drag_coefficient * frontal_area_m2
    const drag_power_W = drag_force_N * velocity_ms
    return {
      drag_force_N: parseFloat(drag_force_N.toFixed(2)),
      drag_power_W: parseFloat(drag_power_W.toFixed(2)),
      drag_power_hp: parseFloat((drag_power_W / 745.7).toFixed(4)),
      formula: "Fd = 0.5 · ρ · v² · Cd · A",
    }
  },
})
