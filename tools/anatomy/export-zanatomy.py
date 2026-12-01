"""
Run inside Blender. Reads the Z-Anatomy file and writes chosen meshes as OBJ
files (triangles, millimetres). Nothing is saved back to the .blend file.

  blender --background --factory-startup --disable-autoexec Startup.blend \
    --python tools/anatomy/export-zanatomy.py -- names.json <output folder>

Keep --disable-autoexec: it stops scripts stored in the .blend from running.
names.json comes from: node tools/anatomy/build-muscles.mjs --names names.json
"""
import json
import os
import re
import sys

import bpy

names_file, out = sys.argv[sys.argv.index('--') + 1:]
names = json.load(open(names_file, encoding='utf-8'))
os.makedirs(out, exist_ok=True)
graph = bpy.context.evaluated_depsgraph_get()
missing = []
count = 0
for base in names:
    found = [n for n in (base + '.r', base + '.l', base) if n in bpy.data.objects and bpy.data.objects[n].type == 'MESH']
    if not found:
        missing.append(base)
    for name in found:
        obj = bpy.data.objects[name]
        ev = obj.evaluated_get(graph)
        mesh = ev.to_mesh()
        if not mesh or not mesh.polygons:
            continue
        mesh.calc_loop_triangles()
        mw = obj.matrix_world
        flip = mw.determinant() < 0
        with open(os.path.join(out, re.sub(r'[^A-Za-z0-9]+', '_', name) + '.obj'), 'w', newline='\n') as f:
            f.write('# %s (Z-Anatomy, CC BY-SA 4.0)\n' % name)
            for v in mesh.vertices:
                p = mw @ v.co * 1000
                f.write('v %.4f %.4f %.4f\n' % (p.x, p.y, p.z))
            for t in mesh.loop_triangles:
                i = [k + 1 for k in t.vertices]
                if flip:
                    i.reverse()
                f.write('f %d %d %d\n' % tuple(i))
        ev.to_mesh_clear()
        count += 1
print('EXPORTED', count, 'MISSING', missing)
