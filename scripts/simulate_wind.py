"""
Simulación de viento en Blender — generado por el agente OpenCode.
Uso: blender -b output/test_model.blend -P scripts/simulate_wind.py
Variables de entorno: WIND_SPEED, WIND_DIRECTION, AIR_DENSITY
"""

import bpy
import os
import math

wind_speed = float(os.environ.get("WIND_SPEED", "5.0"))
wind_direction = float(os.environ.get("WIND_DIRECTION", "0"))
air_density = float(os.environ.get("AIR_DENSITY", "1.225"))

angle_rad = (wind_direction - 90) * math.pi / 180
vx = wind_speed * math.cos(angle_rad)
vy = wind_speed * math.sin(angle_rad)

force = bpy.data.objects.get("WindForce")
if force:
    force.field.strength = wind_speed * 0.1
    force.field.use_flow = True
    force.rotation_euler = (0, 0, angle_rad)
    print(f"WindForce: {wind_speed}m/s, dir={wind_direction}° ({vx:.2f}, {vy:.2f})")
else:
    print("ADVERTENCIA: no se encontro WindForce en la escena")

bpy.context.scene.frame_end = 250
bpy.context.scene.render.filepath = "output/frame_"
bpy.ops.render.render(animation=True)

print(f"Simulacion completada: {wind_speed}m/s | {wind_direction}° | ρ={air_density}kg/m³")
