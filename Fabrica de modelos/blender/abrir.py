"""Sesión de modelado con fuentes GLSL externas. Nunca guarda al abrir."""
from pathlib import Path
import sys
import bpy

carpeta = Path(sys.argv[sys.argv.index('--') + 1])
biblioteca = carpeta.parent.parent / 'lib' / 'shaders'
directorios = [carpeta / 'shaders', biblioteca]
if carpeta.name == 'orco-chaman':
    # El chamán importa ahí los materiales del guardián, el bastón y la fusión.
    directorios.append(carpeta.parent / 'guardian-espectral' / 'shaders')

# Respetar las ediciones de texto sin guardar de un .blend reabierto.
def abrir_texto(ruta):
    for bloque in bpy.data.texts:
        if bloque.filepath and Path(bpy.path.abspath(bloque.filepath)).resolve() == ruta.resolve():
            if not bloque.is_dirty and bloque.as_string() != ruta.read_text(encoding='utf-8'):
                # Mantener la versión externa accesible sin sobrescribir texto del usuario.
                return bpy.data.texts.load(str(ruta), internal=False)
            return bloque
    return bpy.data.texts.load(str(ruta), internal=False)


shaders = {}
for directorio in directorios:
    for ruta in sorted(directorio.glob('*.glsl')):
        if ruta.name not in shaders:
            shaders[ruta.name] = abrir_texto(ruta)

escena = bpy.context.scene
escena.render.engine = 'BLENDER_WORKBENCH'
escena.display.shading.color_type = 'VERTEX'
pantalla = bpy.context.screen
editor = next((a for a in pantalla.areas if a.type == 'TEXT_EDITOR'), None)
if not editor:
    editor = next((a for a in pantalla.areas if a.type == 'PROPERTIES'), None)
if editor and shaders:
    editor.type = 'TEXT_EDITOR'
    espacio = editor.spaces.active
    espacio.text = shaders.get('tinta.frag.glsl') or next(iter(shaders.values()))
    espacio.show_line_numbers = True
    espacio.show_word_wrap = True
for area in pantalla.areas:
    if area.type != 'VIEW_3D':
        continue
    vista = area.spaces.active
    vista.shading.type = 'SOLID'
    vista.shading.color_type = 'TEXTURE' if carpeta.name == 'orco-chaman' else 'VERTEX'
    vista.overlay.show_relationship_lines = False
    region = next((r for r in area.regions if r.type == 'WINDOW'), None)
    if region:
        with bpy.context.temp_override(area=area, region=region):
            bpy.ops.view3d.view_axis(type='BACK')
            bpy.ops.view3d.view_all(center=False)

