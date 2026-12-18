"""Build the original Orbit robot, its GLB and its Cycles portrait."""
import bpy, sys, os, importlib.util
from mathutils import Vector

here=os.path.dirname(os.path.abspath(__file__))
spec=importlib.util.spec_from_file_location("arcade_art",os.path.join(here,"arcade_art.py"))
art=importlib.util.module_from_spec(spec);spec.loader.exec_module(art)
out=os.path.abspath(sys.argv[sys.argv.index("--")+1])
os.makedirs(out,exist_ok=True)
s=art.reset()
green=art.mat("Orbit jade","69d59e",.3,.25)
dark=art.mat("Orbit graphite","19394b",.38,.3)
gold=art.mat("Orbit brass","e7ad54",.65,.24)
light=art.mat("Orbit visor light","a6ffd1",.1,.25,1.2)
coral=art.mat("Orbit signal","f27963",.2,.3,.25)
def box(p,d,m,b=.08): return art.cube(p,d,m,b)
def ball(p,d,m): return art.ball(p,d,m)
box((0,0,0),(.92,.65,.9),green,.19)
box((0,-.35,.08),(.7,.14,.42),dark,.11)
for x in (-.17,.17):
    ball((x,-.43,.1),(.08,.04,.1),light)
box((0,0,.48),(.62,.52,.22),green,.1)
box((0,0,.66),(.055,.055,.24),gold,.02)
ball((0,0,.8),(.12,.12,.12),coral)
for side in (-1,1):
    box((side*.57,0,-.12),(.2,.36,.5),green,.09)
    box((side*.24,0,-.58),(.27,.47,.3),dark,.08)
    box((side*.24,-.12,-.75),(.32,.64,.16),gold,.06)
ball((0,0,-.84),(.65,.43,.06),dark)
bpy.ops.object.select_all(action="DESELECT")
for o in s.objects:
    if o.type=="MESH": o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(out,"orbit-robot.glb"),export_format="GLB",use_selection=True)
bpy.ops.object.select_all(action="DESELECT")
art.camera((3,-6,3),(0,0,0),3.0)
art.light((-3,-4,6),(0,0,0),"fff0cf",850,4)
art.light((4,0,3),(0,0,0),"89dfff",600,3)
art.light((0,4,5),(0,0,0),"ffc487",750,3)
s.cycles.samples=32
art.render(s,"orbit-portrait",512,512,True)
