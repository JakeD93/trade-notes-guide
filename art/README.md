# Bailey Arcade artwork

The artwork is original and made with Blender 4.5 and its built-in Cycles renderer. The game uses the rendered PNGs in a browser canvas.

## Edit the scenes

Open any .blend file in Blender. Select an object and use the Material Properties panel to change its colours. Use G to move, R to rotate and S to scale. Press F12 to render the active camera. The editable scene files are included in the downloadable art pack.

The sprites scene contains four robot poses and twelve objects. The final atlas has four columns and four rows, with 256 by 256 pixels per tile. Keep the grid and transparent background when replacing it.

## Rebuild the artwork

Run the following commands from the folder containing arcade_art.py. Change the Blender path to match your installation.

```powershell
& "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" --background --python .\arcade_art.py -- .\renders .\scenes sprites
& "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" --background --python .\arcade_art.py -- .\renders .\scenes backgrounds
```

The script builds new scenes from its original geometry and saves the renders. To keep changes made directly in a .blend file, render and export those scenes manually. Replace the matching PNG files in the site's art folder, then publish the updated files. Rendering can take several minutes on a CPU.

## Other free tools

- Krita is useful for painting over renders and making frame-by-frame animation. Open a PNG, add a paint layer, and export as PNG.
- Three.js can display interactive 3D models in a future browser game. Export a GLB from Blender and load it with Three.js GLTFLoader. The current games use canvas and PNGs.
- Godot is a free game engine for larger games. Import art into a project and use its web export to publish a browser build.

Aseprite is another pixel-art editor. Its official prebuilt releases are paid, so it was not used for this free site.
