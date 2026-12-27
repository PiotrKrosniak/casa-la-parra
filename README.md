# Casa La Parra

Interactive 3D design study in Tous, Valencia. The eleven views range from the farmhouse joinery to the entire estate. Building heights, finishes, levels and siting are provisional.

## Preview and build

Serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local tour](http://127.0.0.1:8000). The site includes its runtime assets and works without a CDN. WebGL 2 is required for the interactive view. The poster and model download remain available without WebGL.

Edit `src/viewer.js`, then use `npm ci` and `npm run build` to regenerate `assets/viewer.js`. The decoder files are from the Three.js package under `examples/jsm/libs/draco/gltf`. GitHub Pages serves the root of main.

The model is a Draco-compressed GLB with embedded material maps. The local Blender export script excludes drawing references, planning overlays, labels, hidden geometry, cameras and object metadata. The downloadable file is intended for viewing. The editable source and architectural drawings stay in the local project.

## Credits

[Three.js](https://threejs.org/) and [Draco](https://google.github.io/draco/) licences are included in assets.

CC0 materials from Poly Haven include [Stone Wall](https://polyhaven.com/a/stone_wall), [Wood Cabinet Worn Long](https://polyhaven.com/a/wood_cabinet_worn_long), [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks), [Plastered Wall 04](https://polyhaven.com/a/plastered_wall_04), [Stone Tiles 02](https://polyhaven.com/a/stone_tiles_02) and [Grass Path 2](https://polyhaven.com/a/grass_path_2).
