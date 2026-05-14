"""
Test .blend generator — crea un modelo simple tipo vehículo + dominio de viento.
Uso: blender --background --python scripts/create_test_blend.py
Salida: output/test_model.blend
"""

import bpy
import os

output_dir = os.path.join(os.path.dirname(bpy.data.filepath) or ".", "output")
os.makedirs(output_dir, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

body = bpy.ops.mesh.primitive_cube_add(
    size=2, location=(0, 0, 0.5), scale=(2, 0.8, 0.4)
)
body_obj = bpy.context.active_object
body_obj.name = "VehicleBody"
bpy.ops.object.modifier_add(type="SUBSURF")
bpy.context.object.modifiers["Subdivision"].levels = 2
bpy.ops.object.shade_smooth()

bpy.ops.mesh.primitive_cube_add(
    size=1, location=(0.7, 0, 0.7), scale=(0.3, 0.3, 0.3)
)
cabin_obj = bpy.context.active_object
cabin_obj.name = "Cabin"
bpy.ops.object.modifier_add(type="SUBSURF")
bpy.context.object.modifiers["Subdivision"].levels = 1
bpy.ops.object.shade_smooth()

bpy.ops.mesh.primitive_uv_sphere_add(location=(-1.2, 0.6, 0.1), radius=0.25)
wheel1 = bpy.context.active_object
wheel1.name = "Wheel_FL"
bpy.ops.mesh.primitive_uv_sphere_add(location=(-1.2, -0.6, 0.1), radius=0.25)
wheel2 = bpy.context.active_object
wheel2.name = "Wheel_FR"
bpy.ops.mesh.primitive_uv_sphere_add(location=(1.2, 0.6, 0.1), radius=0.25)
wheel3 = bpy.context.active_object
wheel3.name = "Wheel_RL"
bpy.ops.mesh.primitive_uv_sphere_add(location=(1.2, -0.6, 0.1), radius=0.25)
wheel4 = bpy.context.active_object
wheel4.name = "Wheel_RR"

bpy.ops.object.effector_add(type="WIND", location=(0, 0, 0))
wind = bpy.context.active_object
wind.name = "WindForce"
wind.field.strength = 5.0
wind.field.use_flow = True
wind.rotation_euler = (0, 0, 0)

bpy.ops.object.light_add(type="SUN", location=(5, -5, 8))
sun = bpy.context.active_object
sun.name = "Sun"
sun.data.energy = 5

bpy.ops.mesh.primitive_grid_add(
    size=20, location=(0, 0, -0.3), x_subdivisions=40, y_subdivisions=40
)
ground = bpy.context.active_object
ground.name = "Ground"

camera_data = bpy.data.cameras.new("Camera")
camera_obj = bpy.data.objects.new("Camera", camera_data)
bpy.context.collection.objects.link(camera_obj)
camera_obj.location = (4, -4, 3)
camera_obj.rotation_euler = (1.1, 0, 0.8)
bpy.context.scene.camera = camera_obj

bpy.context.scene.render.engine = "CYCLES"
bpy.context.scene.render.filepath = os.path.join(output_dir, "frame_")
bpy.context.scene.frame_end = 250

blend_path = os.path.join(output_dir, "test_model.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path)
print(f"\nModelo guardado: {blend_path}")
