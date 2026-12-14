r"""Model and render Vera's three tactile controls, in Blender 4.3.
Usage from project root:
  blender --background --factory-startup --threads 4 --python-exit-code 1 \
    --python scripts/render-workshop.py -- public/images/objekte
Optional extra arguments after directory: control names, e.g. replies shares.
No external models, textures or fonts. MIT.
"""
import bpy
import sys
import os
from math import cos, sin, pi, radians
from pathlib import Path
from mathutils import Vector

# Each object is composed in a new, empty scene via stage().
# Never clear a designer's drawing if the script is opened interactively.
if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Run as a standalone background task with --factory-startup.")

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
folder = Path(args[0] if args else 'public/images/objekte')
folder.mkdir(exist_ok=True, parents=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(os.getenv('SAMPLES', '128'))
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.cycles.use_denoising = False
scene.cycles.sample_clamp_indirect = 4
scene.render.resolution_x = 720
scene.render.resolution_y = 480
scene.render.resolution_percentage = int(os.getenv('SIZE', '100'))
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.quality = 88
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = 0.25
scene.world = bpy.data.worlds.new('Studio sky')
scene.world.use_nodes = True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value = (.54,.56,.58,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value = .51

def material(name, color, rough=.42, metal=0, **extra):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    for k,v in extra.items():
        p.inputs[k].default_value = v
    return m

floor = material('Soft grey cyclorama',(.50,.515,.525),.84)
ceramic = material('Porcelain',(.91,.91,.89),.30,.025)
shell = material('Body',(.64,.66,.68),.38,.13)
aluminum = material('Bead blasted silver',(.58,.61,.65),.37,.78)
titanium = material('Titanium',(.24,.27,.29),.39,.6)
glass = material('Treated glass',(.55,.65,.705),.23,.05, **{'Transmission Weight':.70,'IOR':1.47})
etch = material('Etch',(.34,.36,.38),.43,.17)
ink = material('Graphite',(.018,.021,.023),.42,.19)
joint = material('Rubber',(.007,.009,.011),.61)
signal = material('Signal',(.92,.032,.006),.26,.08, **{'Emission Color':(1,.03,.004,1),'Emission Strength':.24})

def mesh(name, verts, faces, mat, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    data.materials.append(mat)
    if bevel:
        # Keep the large planes perfectly flat while the edge catches a softbox.
        b = ob.modifiers.new('Machined edge','BEVEL')
        b.width = bevel
        b.segments = 6
        b.harden_normals = True
        b.limit_method = 'ANGLE'
        b.angle_limit = radians(16)
        for f in data.polygons: f.use_smooth = True
        w = ob.modifiers.new('Planar normals','WEIGHTED_NORMAL')
        w.keep_sharp = True
    return ob

def solid(name, xy, z, h, mat, bevel=0, angle=0, x=0,y=0):
    n = len(xy)
    verts = [(u,v,w) for w in [0,h] for u,v in xy]
    faces = [tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces.extend((i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n))
    ob = mesh(name,verts,faces,mat,bevel)
    ob.location = (x,y,z)
    ob.rotation_euler.z = angle
    return ob

def tile(x,y,z,w,d,h,rad,mat,b=0,angle=0):
    r = min(rad,w/2-.0001,d/2-.0001)
    points = []
    steps = 18 if r>.1 else 8
    for j in range(4):
        ux = (w/2-r)*(1 if j in (0,3) else -1)
        uy = (d/2-r)*(1 if j<2 else -1)
        for i in range(steps+1):
            t = (j+i/steps)*pi/2
            points.append((ux+r*cos(t),uy+r*sin(t)))
    return solid('Plate',points,z,h,mat,b,angle,x,y)

def dot(x,y,z,r,h,mat,b=0):
    points = [(r*cos(i*pi/24),r*sin(i*pi/24)) for i in range(48)]
    return solid('Bore',points,z,h,mat,b,x=x,y=y)

def lamp(name, xyz, power, size, size_y, color):
    data = bpy.data.lights.new(name,'AREA')
    data.shape = 'RECTANGLE'
    data.size = size
    data.size_y = size_y
    data.energy = power
    data.color = color
    ob = bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    ob.location = xyz
    ob.rotation_euler = (-Vector(xyz)).to_track_quat('-Z','Y').to_euler()

def stage(scale, z, elevation=49, azimuth=29):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-.001))
    plane = bpy.context.object
    plane.data.materials.append(floor)
    lamp('Key',(-4.9,-4.1,8.9),1320,4.7,5.6,(1,.985,.965))
    lamp('Rim',(1.4,5.1,6),790,5.8,1.3,(.98,.986,1))
    lamp('Strip',(6.3,-1.7,3.8),245,1.2,5.8,(.975,.98,1))
    a,e=radians(azimuth),radians(elevation)
    ray=Vector((cos(e)*sin(a),-cos(e)*cos(a),sin(e)))
    bpy.ops.object.camera_add(location=ray*15+Vector((0,0,z)))
    cam = bpy.context.object
    scene.camera=cam
    cam.rotation_euler=(-ray).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=scale

def replies():
    """An oversized ceramic pause key, with a red status light."""
    stage(8,.50,52,26)
    tile(0,0,0,3.08,3.08,.085,.46,joint,.035)
    tile(0,0,.066,3.55,3.55,.25,.6,aluminum,.067)
    tile(0,0,.315,3.49,3.49,.045,.58,titanium,.009)
    tile(0,0,.36,3.55,3.55,.16,.60,shell,.043)
    tile(0,0,.499,3.26,3.26,.035,.525,ink,.012)
    tile(0,0,.53,3.125,3.125,.11,.46,titanium,.028)
    tile(0,0,.551,3.11,3.11,.58,.47,ceramic,.123)
    for x in (-.365,.365):
        tile(x,0,1.126,.396,1.385,.009,.084,etch,.003)
        tile(x,0,1.131,.37,1.355,.011,.07,ink,.004)
    tile(0,-1.163,1.13,.436,.098,.005,.049,titanium,.002)
    tile(0,-1.163,1.133,.405,.071,.011,.035,signal,.004)
    for i in range(10):
        tile(-1.268+.062*i,-1.775,.17,.028,.01,.065,.005,titanium)
    for i in range(3):
        dot(1.055+i*.065,1.17,1.13,.017,.004,etch)

def arcpart(name,x,y,z,inner,outer,start,end,h,mat,bevel=0):
    # Attached cylinders and radial notches follow each part as it separates.
    steps=max(8,int((end-start)*.77))
    ts = [radians(start+(end-start)*i/steps) for i in range(steps+1)]
    points=[(outer*cos(t),outer*sin(t)) for t in ts]
    points.extend((inner*cos(t),inner*sin(t)) for t in reversed(ts))
    return solid(name, points, z, h, mat, bevel, x=x,y=y)

def shares():
    """Three separate dial pieces. Angles include the visible gaps."""
    stage(8, .415, 50, -26)
    for start,end,upper,gap in [(66,242,ceramic,.16),(246,362,shell,.21),(366,422,ceramic,.29)]:
        t = radians((start+end)/2)
        x,y=gap*cos(t),gap*sin(t)
        arcpart('Base',x,y,0,.24,1.94,start,end,.085,joint,.029)
        arcpart('Ring',x,y,.081,.19,2,start,end,.2,aluminum,.026)
        arcpart('Seam',x,y,.28,.20,1.978,start,end,.027,titanium,.007)
        arcpart('Sector',x,y,.305,.19,2,start,end,.465,upper,.047)
        arcpart('Scribe',x,y,.769,.51,.532,start+5,end-5,.002,titanium)
        arcpart('Scribe',x,y,.769,1.539,1.56,start+2,end-2,.002,titanium)
        for i in range(0,(end-start)//3):
            a = radians(start+2+3*i)
            w = .186 if i%5==0 else .084
            width = .030 if i%5==0 else .018
            color = ink if i%5==0 else titanium
            if i==10 and start==366:
                w,width,color=.306,.091,signal
            r = 1.877-w/2
            tile(x+r*cos(a),y+r*sin(a),.769,w,width,.006,.003,color,angle=a)
        for r in [.74,.89,1.04]:
            dot(x+r*cos(t),y+r*sin(t),.769,.031,.003,etch)
            dot(x+r*cos(t),y+r*sin(t),.771,.020,.002,titanium)

def sources():
    """Exploded plate stack. A glass separator reveals the underlying document."""
    stage(8.15,.88,40,31)
    for i,mat in enumerate((aluminum,glass,ceramic)):
        x=(i-1)*.12
        y=(i-1)*.20
        z=.045+i*.78
        tile(x,y,z,3.54,3.54,.166,.34,mat,.05)
        if i==0:
            tile(x,y,0,3.24,3.24,.06,.27,titanium,.015)
        if i<2:
            tile(x,y,z+.158,3.18,3.18,.023,.24,shell if i==0 else glass,.009)
        for dy in (-1.47,1.47):
            for dx in (-1.47,1.47):
                dot(x+dx,y+dy,z+.165,.058,.004,aluminum,.001)
                dot(x+dx,y+dy,z+.168,.036,.004,titanium,.001)
        for j in range(3):
            tile(x-1.23+j*.096,y-1.77,z+.045,.045,.009,.08,.004,signal if i==j else titanium)
        for j in range(4):
            w=[2.09,2.4,1.94,1.35][j]
            tile(x-1.15+w/2,y+.285-j*.295,z+.175 if i<2 else z+.164,w,.079,.013,.035,titanium,.005)
    # Raised mark and identification bars belong only to the top plate.
    tile(x-.76,y+.92,z+.164,.79,.162,.014,.078,ink,.006)
    tile(x+1.054,y+.93,z+.164,.16,.449,.014,.04,signal,.006)
    for j in range(16):
        tile(x+.196+.062*j,y-1.198,z+.165,.014 if j%3 else .026,.183,.005,.006,titanium)
    tile(x-1.04,y-1.198,z+.165,.222,.223,.008,.036,aluminum,.002)
    tile(x-.754,y-1.198,z+.165,.222,.223,.008,.036,shell,.002)

if __name__ == '__main__':
    models = {'replies':replies, 'shares':shares, 'sources':sources}
    for model in args[1:] or models.keys():
        models[model]()
        scene.render.filepath=str((folder / (model+'.webp')).absolute())
        bpy.ops.render.render(write_still=True)
