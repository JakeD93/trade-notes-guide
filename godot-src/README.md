# Candle Vault

Open project.godot in Godot 4.5.1. Press F5 to play. Move with arrows or WASD, collect every crystal and reach EXIT. Red traps cost a life. Press R to restart and Enter to continue.

## Export

Install the matching Godot export templates. Add the Web preset if needed and keep Use Threads off. Export to a folder as index.html. Run `node build_web.cjs path/to/export` to create the compressed runtime pieces for GitHub Pages. Publish the folder, omitting the original index.wasm. The runtime loader decompresses the pieces in the browser.

The sprites come from the original Blender Cycles atlas. The web banner was assembled and saved in Krita. Its layered source is in art/orbit-banner.kra.
