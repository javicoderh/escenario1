"""Añadir las tomas al archivo de trabajo recién creado, sin modificar la superficie exportada."""
import bpy, json, sys
from pathlib import Path

base=Path(__file__).resolve().parents[1]
args=sys.argv[sys.argv.index('--')+1:]
actualizar=args[:1]==['--actualizar']
for name in args[int(actualizar):]:
    file=base/'modelos'/name/'modelo.blend'
    takes=json.loads((base.parent/'.preview'/(name+'-claves.json')).read_text(encoding='utf-8'))
    bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
    if len(scene.timeline_markers) or len(bpy.data.actions):
        marcas={m.name:m.frame for m in scene.timeline_markers}
        previas={}
        inicio=1
        for accion,cuadros in takes.items():
            if inicio>scene.frame_end:break
            previas[accion]=inicio
            inicio+=len(cuadros)
        if not actualizar or not marcas or marcas!=previas or inicio!=scene.frame_end+1:
            raise RuntimeError('Hay claves previas en '+name)
        for marcador in list(scene.timeline_markers):
            scene.timeline_markers.remove(marcador)
        # Las tomas existentes conservan las curvas de los mismos pivotes.
        # keyframe_insert reemplaza solo las claves en los cuadros generados.
    frame=1
    for action,frames in takes.items():
        scene.timeline_markers.new(action,frame=frame)
        for poses in frames:
            for key,(x,y,z,i,j,k,w,sx,sy,sz) in poses.items():
                o=scene.objects[key]
                o.rotation_mode='QUATERNION'
                o.location=(x,-z,y)
                o.rotation_quaternion=(w,i,-k,j)
                o.scale=(sx,sz,sy)
                for prop in ('location','rotation_quaternion','scale'):
                    o.keyframe_insert(data_path=prop,frame=frame,group=key)
            frame+=1
    scene.frame_end=frame-1
    scene.frame_set(1)
    bpy.context.preferences.filepaths.save_version=0
    print(name,[(m.name,m.frame)for m in scene.timeline_markers],scene.frame_end)
    bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
