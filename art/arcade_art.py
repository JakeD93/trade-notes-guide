"""Original Bailey Arcade artwork. Run with Blender 4.5 in background mode.

blender --background --python arcade_art.py -- <output-directory> <scene-directory>
"""
import bpy, math, random, os, sys
from mathutils import Vector

args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
OUT = os.path.abspath(args[0] if args else ".")
SCENES = os.path.abspath(args[1]) if len(args)>1 else None
os.makedirs(OUT, exist_ok=True)
if SCENES: os.makedirs(SCENES, exist_ok=True)

def linear(v):
    v=v/255
    return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
def rgb(s):
    s=s.lstrip("#")
    return tuple(linear(int(s[i:i+2],16)) for i in (0,2,4))+(1,)
materials={}
def mat(name,col,metal=0,rough=.38,emit=0):
    if name in materials: return materials[name]
    m=bpy.data.materials.new(name);m.diffuse_color=rgb(col);m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=rgb(col)
    p.inputs["Metallic"].default_value=metal;p.inputs["Roughness"].default_value=rough
    if emit:
        p.inputs["Emission Color"].default_value=rgb(col);p.inputs["Emission Strength"].default_value=emit
    materials[name]=m
    return m
def assign(o,m):
    o.data.materials.clear();o.data.materials.append(m);return o
def bevel(o,amount=.08,segments=3):
    if amount:
        b=o.modifiers.new("Soft machined edges","BEVEL");b.width=amount;b.segments=segments
        o.modifiers.new("Corner normals","WEIGHTED_NORMAL")
    return o
def cube(loc,scale,m,b=.06):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object
    o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    assign(o,m);bevel(o,b);return o
def ball(loc,scale,m,smooth=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object
    o.scale=scale;assign(o,m)
    if smooth:
        for f in o.data.polygons:f.use_smooth=True
    return o
def cone(loc,r1,r2,depth,m,vertices=20):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r1,radius2=r2,depth=depth,location=loc)
    o=bpy.context.object;assign(o,m);bevel(o,.025,2);return o
def ring(loc,major,minor,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=32,minor_segments=10,location=loc,rotation=rot)
    o=bpy.context.object;assign(o,m)
    for f in o.data.polygons:f.use_smooth=True
    return o
def line(coords,m,r=.035):
    cu=bpy.data.curves.new("Inlaid detail","CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.bevel_resolution=3
    sp=cu.splines.new("POLY");sp.points.add(len(coords)-1)
    for p,co in zip(sp.points,coords):p.co=(*co,1)
    o=bpy.data.objects.new("Inlaid detail",cu);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def mesh(verts,faces,m):
    me=bpy.data.meshes.new("Sculpt");me.from_pydata(verts,[],faces);me.update()
    o=bpy.data.objects.new("Sculpt",me);bpy.context.collection.objects.link(o);assign(o,m);return o
def reset():
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials):
        if m.users==0:bpy.data.materials.remove(m)
    materials.clear()
    s=bpy.context.scene;s.render.engine="CYCLES";s.cycles.samples=16;s.cycles.use_denoising=True
    s.render.image_settings.file_format="PNG";s.render.image_settings.color_mode="RGBA"
    s.view_settings.view_transform="AgX"
    s.world.color=(.14,.14,.14)
    return s
def camera(loc,target,scale):
    bpy.ops.object.camera_add(location=loc);o=bpy.context.object
    o.rotation_euler=(Vector(target)-o.location).to_track_quat("-Z","Y").to_euler()
    o.data.type="ORTHO";o.data.ortho_scale=scale;bpy.context.scene.camera=o;return o
def light(loc,target,color,power,size):
    bpy.ops.object.light_add(type="AREA",location=loc);o=bpy.context.object
    o.rotation_euler=(Vector(target)-o.location).to_track_quat("-Z","Y").to_euler()
    o.data.color=rgb(color)[:3];o.data.energy=power;o.data.shape="DISK";o.data.size=size
def render(s,name,w,h,transparent=False):
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
    s.render.film_transparent=transparent
    if SCENES:
        s.render.filepath=os.path.join(OUT,name+".png")
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SCENES,name+".blend"))
    s.render.filepath=os.path.join(OUT,name+".png")
    bpy.ops.render.render(write_still=True)

def atlas():
    s=reset();s.cycles.samples=24
    cam=camera((0,-15,10),(0,0,0),11.2)
    up=cam.rotation_euler.to_quaternion() @ Vector((0,1,0))
    light((-4,-7,9),(0,0,0),"fff0cf",1800,7)
    light((5,-2,5),(0,0,0),"8ee8ff",1250,5)
    light((0,5,7),(0,0,0),"ffc487",1600,5)
    green=mat("Jade enamel","72d7a1",.27,.27);dark=mat("Deep teal","173a43",.32,.29)
    mint=mat("Mint light","bcffb0",.08,.3,.8);gold=mat("Gold","e6aa4e",.65,.23)
    ivory=mat("Porcelain","e9e9d8",.12,.3);blue=mat("Sky blue","57b8da",.25,.3)
    coral=mat("Coral","ed826e",.2,.31);purple=mat("Amethyst","aa8beb",.3,.29)
    for index in range(16):
        col=index%4;row=index//4
        origin=Vector(((col-1.5)*2.8,0,0))+up*((1.5-row)*2.8)
        def pos(x,y,z):return origin+Vector((x,y,z))
        def C(x,y,z,a,b,c,m,bev=.07):return cube(pos(x,y,z),(a,b,c),m,bev)
        def B(x,y,z,a,b,c,m):return ball(pos(x,y,z),(a,b,c),m)
        if index<4:
            pose=index
            B(0,0,-.83,.62,.42,.06,dark)
            C(0,0,-.12,.82,.55,.83,green,.2)
            C(0,-.29,.08,.63,.12,.37,dark,.12)
            B(-.16,-.365,.11,.075,.035,.09,mint);B(.16,-.365,.11,.075,.035,.09,mint)
            C(0,0,.37,.55,.47,.22,green,.1)
            C(0,0,.56,.055,.055,.19,gold,.02);B(0,0,.69,.12,.12,.12,coral)
            for side in (-1,1):
                swing=(.2*side if pose in (1,2) else 0)*(1 if pose==1 else -1)
                if pose==3:swing=.22
                arm=C(side*.52,0,-.13+swing,.19,.35,.48,green,.09)
                arm.rotation_euler.y=side*(.4 if pose==3 else .12)
                C(side*.24,0,-.62+(-swing if pose!=3 else .2),.28,.5,.26,dark,.09)
                C(side*.24,-.11,-.73+(-swing if pose!=3 else .2),.32,.61,.15,gold,.06)
        elif index==4:
            B(0,0,0,.51,.51,.51,gold)
            for j in range(10):
                a=2*math.pi*j/10
                B(.7*math.cos(a),0,.7*math.sin(a),.12,.11,.12,gold)
        elif index==5:
            B(0,0,0,.67,.48,.72,purple)
            B(.28,-.32,.19,.43,.28,.52,dark)
            B(.45,-.1,.63,.07,.07,.07,ivory)
        elif index==6:
            o=B(0,0,0,.4,.19,.83,green);o.rotation_euler.y=.65
            line([pos(-.42,-.2,-.6),pos(0,-.25,0),pos(.4,-.18,.6)],gold,.025)
        elif index==7:
            cone(pos(0,0,-.05),.43,.53,.93,coral,32)
            cone(pos(0,0,.43),.43,.43,.025,dark,32)
            ring(pos(.55,0,0),.3,.09,coral,(math.pi/2,0,0))
            cone(pos(0,0,-.56),.61,.61,.08,ivory,32)
        elif index==8:
            B(-.1,0,0,.65,.34,.4,blue)
            mesh([pos(.37,0,0),pos(.83,0,.48),pos(.83,0,-.48),pos(.45,.12,0)],[(0,1,2),(0,3,1),(0,2,3),(1,3,2)],coral)
            B(-.48,-.28,.12,.095,.065,.095,ivory);B(-.51,-.335,.12,.045,.035,.055,dark)
        elif index==9:
            cone(pos(-.25,0,-.13),.61,.02,1.27,blue,5)
            cone(pos(-.25,0,.37),.24,.01,.5,ivory,5)
            cone(pos(.4,.14,-.33),.48,.01,.87,green,5)
        elif index==10:
            C(0,0,-.18,1.02,.77,.85,ivory,.06)
            mesh([pos(-.68,-.5,.23),pos(.68,-.5,.23),pos(0,-.5,.83),pos(-.68,.5,.23),pos(.68,.5,.23),pos(0,.5,.83)],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)],coral)
            C(0,-.405,-.39,.24,.06,.44,dark,.025);C(.32,-.42,-.08,.2,.05,.23,blue,.025)
        elif index==11:
            for x,z in [(-.35,-.34),(.32,-.08)]:
                B(x,0,z,.27,.19,.18,purple);C(x+.17,0,z+.37,.13,.19,.77,purple,.05)
            C(.08,0,.57,.8,.2,.17,purple,.05).rotation_euler.y=-.28
        elif index==12:
            cone(pos(0,0,0),.62,.62,.18,blue,6).rotation_euler.x=math.pi/2
            B(0,-.16,.04,.27,.09,.36,mint)
        elif index==13:
            cone(pos(0,0,0),.61,.61,.18,gold,32).rotation_euler.x=math.pi/2
            cone(pos(0,-.13,0),.49,.49,.03,ivory,32).rotation_euler.x=math.pi/2
            line([pos(0,-.17,.35),pos(0,-.17,0),pos(.29,-.17,-.12)],dark,.045)
        elif index==14:
            line([pos(.35*math.cos(t*.25),.35*math.sin(t*.25),-.65+t*.012) for t in range(100)],gold,.085)
        else:
            cone(pos(0,0,0),.65,.65,.2,gold,32).rotation_euler.x=math.pi/2
            ring(pos(0,-.12,0),.48,.045,ivory,(math.pi/2,0,0))
            B(0,-.16,0,.15,.05,.3,coral)
    render(s,"sprites",1024,1024,True)

def backdrop(kind):
    s=reset();s.cycles.samples=16
    r=random.Random({"city":43,"canyon":84,"concert":12}[kind])
    palettes={
      "city":("253d68","df8d79","f4c78c"),
      "canyon":("352d61","b66d95","efaf89"),
      "concert":("171b3d","44336d","6d5793")}
    top,mid,low=palettes[kind]
    bg=bpy.data.materials.new("Painted sky gradient");bg.use_nodes=True
    n=bg.node_tree.nodes;n.clear();links=bg.node_tree.links
    out=n.new("ShaderNodeOutputMaterial");em=n.new("ShaderNodeEmission");em.inputs["Strength"].default_value=1
    geo=n.new("ShaderNodeNewGeometry");sep=n.new("ShaderNodeSeparateXYZ");links.new(geo.outputs["Position"],sep.inputs[0])
    ramp=n.new("ShaderNodeValToRGB");mapping=n.new("ShaderNodeMapRange")
    mapping.inputs["From Min"].default_value=-6;mapping.inputs["From Max"].default_value=1.5
    links.new(sep.outputs["Z"],mapping.inputs["Value"]);links.new(mapping.outputs["Result"],ramp.inputs["Fac"])
    cr=ramp.color_ramp;cr.elements[0].position=0;cr.elements[0].color=rgb(low)
    cr.elements[1].position=1;cr.elements[1].color=rgb(top);cr.elements.new(.48).color=rgb(mid)
    links.new(ramp.outputs["Color"],em.inputs["Color"]);links.new(em.outputs[0],out.inputs["Surface"])
    cube((0,18,0),(70,.12,45),bg,0)
    camera((0,-26,6),(0,0,0),20)
    light((-8,-10,12),(0,0,0),"ffe0bb",4200,10)
    light((6,-4,7),(0,1,0),"91caff",2200,9)
    if kind!="concert":
        sun=mat(kind+" sun","ffd294" if kind=="city" else "f7a7d4",0,.3,2)
        ball((-5.8 if kind=="city" else 6.2,12,1.6),(1.35,.2,1.35),sun)
        distant=mat(kind+" distant hills","9b7894" if kind=="city" else "785886",.1,.75)
        for i in range(13):
            x=-16+i*2.7
            o=cone((x,9+r.random()*1.5,-3.6),1.7+r.random()*.7,.04,2+r.random()*2.8,distant,5)
            o.scale.x=1.7;o.rotation_euler.z=r.random()*2
        ground=mat(kind+" ground","62506e" if kind=="canyon" else "425f70",.15,.68)
        cube((0,1,-4.38),(48,30,.25),ground,.05)
        if kind=="city":
            buildings=[mat("City blue","345479",.18,.45),mat("City rose","79556d",.12,.48),mat("City teal","32667a",.2,.4)]
            trim=mat("City trim","83a3ae",.45,.3)
            window=[mat("Warm windows","f3b975",0,.35,1.8),mat("Cool windows","83d6d8",0,.35,1.3)]
            x=-14
            while x<14:
                w=r.uniform(.85,1.65);h=r.uniform(1.6,4.3);y=r.uniform(1.6,4.2);z=-4.1+h/2
                cube((x+w/2,y,z),(w,1.15,h),r.choice(buildings),.08)
                cube((x+w/2,y,-4.1+h),(w+.07,1.22,.1),trim,.03)
                if r.random()<.45:
                    cube((x+w/2,y,-3.9+h),(w*.42,.65,.35),r.choice(buildings),.05)
                for col in range(2 if w<1.25 else 3):
                    for row in range(max(2,int(h/.36)-1)):
                        if r.random()<.70:
                            wx=x+.20+col*(w-.40)/(1 if w<1.25 else 2)
                            wz=-3.85+row*.36
                            cube((wx,y-.586,wz),(.13,.026,.18),r.choice(window),.018)
                x+=w+r.uniform(.12,.32)
        else:
            rocks=[mat("Canyon plum","654778",.1,.7),mat("Canyon coral","a66383",.1,.7),mat("Canyon violet","544575",.1,.7)]
            strata=mat("Canyon strata","ba7888",.08,.7)
            for layer in range(2):
                for i in range(15):
                    x=-15+i*2.2+r.uniform(-.4,.4);y=5-layer*3+r.random()
                    h=r.uniform(1.8,4.1)*(1 if layer else 1.15)
                    radius=r.uniform(.9,1.5);nside=7;phase=r.random()*2
                    profile=[(0,1),(.29,.88),(.32,.86),(.66,.69),(.69,.67),(1,.38)]
                    verts=[]
                    for z,rad in profile:
                        for j in range(nside):
                            a=phase+2*math.pi*j/nside
                            verts.append((x+math.cos(a)*radius*rad+z*.28,y+math.sin(a)*radius*rad*.68,-4.18+z*h))
                    faces=[]
                    for k in range(len(profile)-1):
                        for j in range(nside):
                            faces.append((k*nside+j,k*nside+(j+1)%nside,(k+1)*nside+(j+1)%nside,(k+1)*nside+j))
                    faces.append(tuple(range((len(profile)-1)*nside,len(profile)*nside)))
                    o=mesh(verts,faces,r.choice(rocks));o.data.materials.append(strata)
                    for f in o.data.polygons:
                        if f.index//nside in (1,3):f.material_index=1
                    bevel(o,.035,2)
        for i in range(8):
            x=-12+i*3.4+r.random()
            ball((x,11,2.6+r.random()*2),(.8+r.random()*.8,.08,.07),mat(kind+" cloud","e5a9a5",0,.6,.25))
    else:
        gold=mat("Concert brass","cf9b63",.55,.3,.16);violet=mat("Concert velvet","493766",.18,.55)
        dark=mat("Concert dark","252444",.15,.55);glow=mat("Concert light","b18df4",.1,.35,2.4)
        for i in range(4):
            ring((0,10-i*1.8,-2.5),5.2+i*.6,.075,gold,(math.pi/2,0,0))
        for x in [-9,-7.8,7.8,9]:
            cube((x,2,-.6),(.36,.7,7.2),violet,.1)
            cube((x,1.58,-.4),(.08,.06,6.2),glow,.03)
            ball((x,1.8,2.9),(.25,.25,.25),gold)
        for i in range(30):
            x=r.uniform(-11,11);z=r.uniform(-3,5)
            ball((x,12,z),(.025,.025,.025),glow)
        cube((0,3,-4),(28,7,.38),dark,.08)
        for i in range(36):
            x=-13+i*.75
            cube((x,1.6,-3.72),(.70,2.7,.10),mat("Ivory keys","d9d5cc",.15,.38),.035)
            if i%7 in (0,1,3,4,5):
                cube((x+.36,2.1,-3.60),(.34,1.55,.14),dark,.03)
    render(s,kind,960,540,False)

if len(args)>2:
    if args[2]=="sprites": atlas()
    elif args[2]=="backgrounds":
        for kind in ("city","canyon","concert"):backdrop(kind)
