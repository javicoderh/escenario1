"""Forma continua sobre tres superficies del taller con los mismos índices."""
import bpy
import json
import sys
from pathlib import Path
from math import pi

scene = bpy.context.scene
bpy.context.preferences.filepaths.save_version = 0
if 'Corolas' in bpy.data.objects:
    # Reapply matching vertex coordinates without replacing the working scene.
    path = Path(sys.argv[sys.argv.index('--') + 1])
    data = json.loads(path.read_text(encoding='utf8'))
    petals = bpy.data.objects['Corolas']
    keys = petals.data.shape_keys.key_blocks
    for piece in data['piezas']:
        name = piece['nombre']
        if name not in ('Capullo', 'Intermedio', 'Abierto'):
            continue
        attrs = piece['atributos']
        coords = attrs['position']
        key = keys['Cerrado' if name == 'Capullo' else name]
        if len(coords) != len(key.data)*3:
            raise ValueError('Topología de los pétalos incompatible')
        for i, vertex in enumerate(key.data):
            x, y, z = coords[i*3:i*3+3]
            vertex.co = (x, -z, y)
            if name == 'Capullo':
                petals.data.vertices[i].co = vertex.co
            if name == 'Abierto':
                petals.data.color_attributes.active_color.data[i].color = (*attrs['color'][i*3:i*3+3],1.)
    petals.data.update()
else:
    petals = bpy.data.objects['Capullo']
    petals.name = 'Corolas'
    petals.shape_key_add(name='Cerrado')
    for name, weights in [('Intermedio', (0,1,0)), ('Abierto', (0,0,1))]:
        obj = bpy.data.objects[name]
        key = petals.shape_key_add(name=name, from_mix=False)
        for i, vertex in enumerate(obj.data.vertices):
            key.data[i].co = vertex.co
        for frame, weight in zip((1,31,61),weights):
            key.value = weight
            key.keyframe_insert('value', frame=frame)
        bpy.data.objects.remove(obj, do_unlink=True)

# Keep the seed head within the bud. The colors can be inspected in Workbench.
disk = bpy.data.objects['Receptáculo de oro']
for frame, scale in [(1,.51),(31,.71),(61,1)]:
    disk.scale=(scale,)*3
    disk.keyframe_insert('scale', frame=frame)
for frame, name in [(1,'Capullo'),(31,'Copa intermedia'),(61,'Marfil y oro')]:
    if not scene.timeline_markers.get(name):
        scene.timeline_markers.new(name,frame=frame)
ref = bpy.data.objects.get('Lámina de trabajo')
if ref:
    ref.location=(0,4,6.8)
    ref.empty_display_size=11
    ref.rotation_euler.x=pi/2
scene.frame_end=61
scene.frame_set(61)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_location=(0,0,2.1)
        area.spaces.active.region_3d.view_distance=11
        area.spaces.active.shading.color_type='VERTEX'
bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath,compress=True)
