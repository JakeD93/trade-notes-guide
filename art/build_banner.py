"""Assemble the Cycles portrait and Krita-rendered SVGs into layered OpenRaster.

Usage: python build_banner.py background.png portrait.png lettering.png banner.ora
Open the result in Krita and save as KRA or export as PNG.
"""
import sys, zipfile, xml.etree.ElementTree as ET

bg, portrait, lettering, dest = sys.argv[1:]
root=ET.Element("image",{"w":"960","h":"300","name":"Bailey Orbit banner","version":"0.0.3"})
stack=ET.SubElement(root,"stack")
layers=[("Lettering",lettering,0,0),("Cycles robot",portrait,550,-105),("Arena background",bg,0,0)]
with zipfile.ZipFile(dest,"w") as z:
    z.writestr("mimetype","image/openraster",compress_type=zipfile.ZIP_STORED)
    for i,(name,path,x,y) in enumerate(layers):
        src="data/layer%d.png"%i
        ET.SubElement(stack,"layer",{"name":name,"src":src,"x":str(x),"y":str(y),
            "opacity":"1.0","visibility":"visible","composite-op":"svg:src-over"})
        z.write(path,src,compress_type=zipfile.ZIP_DEFLATED)
    z.writestr("stack.xml",ET.tostring(root,encoding="utf-8",xml_declaration=True))
