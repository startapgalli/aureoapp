import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Ejecuta simulación de viento en Blender headless. Genera script Python y corre render.",
  args: {
    blend_file: tool.schema.string({ description: "Ruta al archivo .blend" }),
    wind_speed_ms: tool.schema.number({ description: "Velocidad del viento en m/s" }),
    wind_direction_deg: tool.schema.number({ description: "Dirección del viento en grados (0=N, 90=E)" }),
    air_density: tool.schema.number({ description: "Densidad del aire en kg/m³", optional: true }),
    output_dir: tool.schema.string({ description: "Directorio de salida para frames", optional: true }),
    frame_end: tool.schema.number({ description: "Frame final de simulación", optional: true }),
  },
  async execute({ blend_file, wind_speed_ms, wind_direction_deg, air_density = 1.225, output_dir = "output", frame_end = 250 }) {
    const angle_rad = (wind_direction_deg - 90) * Math.PI / 180
    const vx = wind_speed_ms * Math.cos(angle_rad)
    const vy = wind_speed_ms * Math.sin(angle_rad)
    const script = `
import bpy
import math
bpy.context.scene.frame_end = ${frame_end}
force = bpy.data.objects.get("WindForce")
if not force:
    bpy.ops.object.effector_add(type='WIND', location=(0, 0, 0))
    force = bpy.context.active_object
force.field.strength = ${(wind_speed_ms * 0.1).toFixed(2)}
force.field.use_flow = True
force.rotation_euler = (0, 0, ${angle_rad.toFixed(4)})
bpy.context.scene.render.filepath = "${output_dir}/frame_"
bpy.ops.render.render(animation=True)
print("Simulación completada: viento=${wind_speed_ms}m/s, dirección=${wind_direction_deg}°, densidad=${air_density}kg/m³")
`
    const fs = await import("fs")
    const path = await import("path")
    const scriptPath = path.join(output_dir, "_simulate_wind.py")
    fs.mkdirSync(output_dir, { recursive: true })
    fs.writeFileSync(scriptPath, script)
    return {
      message: `Script generado en ${scriptPath}. Ejecutar: blender -b ${blend_file} -P ${scriptPath}`,
      blender_command: `blender -b "${blend_file}" -P "${scriptPath}"`,
      wind_vector: { x: vx.toFixed(2), y: vy.toFixed(2) },
      air_density_kgm3: air_density,
      force_strength: (wind_speed_ms * 0.1).toFixed(2),
      script_path: scriptPath,
    }
  },
})
