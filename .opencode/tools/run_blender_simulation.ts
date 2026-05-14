import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Simulación de viento en Blender headless. Usa scripts/generate_test_blend.py si no tenés .blend.",
  args: {
    blend_file: tool.schema.string({ description: "Ruta al archivo .blend", optional: true }),
    wind_speed_ms: tool.schema.number({ description: "Velocidad del viento en m/s" }),
    wind_direction_deg: tool.schema.number({ description: "Dirección del viento en grados (0=N, 90=E)" }),
    air_density: tool.schema.number({ description: "Densidad del aire en kg/m³", optional: true }),
    output_dir: tool.schema.string({ description: "Directorio de salida para frames", optional: true }),
    frame_end: tool.schema.number({ description: "Frame final", optional: true }),
    generate_test: tool.schema.boolean({ description: "Generar modelo de prueba si no hay .blend", optional: true }),
  },
  async execute({ blend_file, wind_speed_ms, wind_direction_deg, air_density = 1.225, output_dir = "output", frame_end = 250, generate_test = false }) {
    const fs = await import("fs")
    const path = await import("path")
    const angle_rad = (wind_direction_deg - 90) * Math.PI / 180
    const vx = wind_speed_ms * Math.cos(angle_rad)
    const vy = wind_speed_ms * Math.sin(angle_rad)

    const scriptsDir = path.resolve(process.cwd(), "scripts")
    const hasScripts = fs.existsSync(path.join(scriptsDir, "simulate_wind.py"))

    if (!blend_file && generate_test) {
      blend_file = path.join(output_dir, "test_model.blend")
    }

    const script = hasScripts
      ? ``
      : `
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
print("Simulación: v=${wind_speed_ms}m/s dir=${wind_direction_deg}° ρ=${air_density}kg/m³")
`

    fs.mkdirSync(output_dir, { recursive: true })

    if (generate_test) {
      const generateCmd = `blender --background --python scripts/create_test_blend.py`
      return {
        message: `Usá el comando de generación y después la simulación:`,
        steps: [
          `1. ${generateCmd}  → genera output/test_model.blend`,
          `2. blender -b "${blend_file || "output/test_model.blend"}" -P scripts/simulate_wind.py`,
        ],
        commands: [
          `WIND_SPEED=${wind_speed_ms} WIND_DIRECTION=${wind_direction_deg} AIR_DENSITY=${air_density} ${generateCmd}`,
          `blender -b "${blend_file || "output/test_model.blend"}" -P scripts/simulate_wind.py`,
        ],
        wind_vector: { x: vx.toFixed(2), y: vy.toFixed(2) },
      }
    }

    const scriptPath = path.join(output_dir, "_simulate_wind.py")
    fs.writeFileSync(scriptPath, script)
    return {
      message: `Script listo en ${scriptPath}. Ejecutar:`,
      blender_command: hasScripts
        ? `WIND_SPEED=${wind_speed_ms} WIND_DIRECTION=${wind_direction_deg} AIR_DENSITY=${air_density} blender -b "${blend_file}" -P scripts/simulate_wind.py`
        : `blender -b "${blend_file}" -P "${scriptPath}"`,
      wind_vector: { x: vx.toFixed(2), y: vy.toFixed(2) },
      air_density_kgm3: air_density,
      force_strength: (wind_speed_ms * 0.1).toFixed(2),
    }
  },
})
