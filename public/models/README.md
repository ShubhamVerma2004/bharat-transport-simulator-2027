# Blender / GLB 3D Asset Pipeline

Drop your optimized `.glb` / `.gltf` models exported from **Blender** (or downloaded CC0/CC-BY packs from Kenney, Poly Pizza, Sketchfab, or CGTrader) directly into this folder:

```text
public/models/
├── aurelia.glb
├── imperial.glb
├── horizon-suv.glb
└── ...
```

### Blender Export Settings (Recommended for Three.js / R3F)
- Format: **glTF Binary (`.glb`)**
- Orientation: **+Y Up**, car nose facing **`-Z`**
- Separate rotating wheels named: **`Wheel_FL`**, **`Wheel_FR`**, **`Wheel_RL`**, **`Wheel_RR`**
- Apply scale (`Ctrl + A → Scale`), keep mobile cars under **10k–40k triangles**
- Enable **Draco Compression** for fast web loading

Inside the running game, open **3D Garage → Load GLB** to preview and drive any `.glb` file immediately with live PBR metallic paint, reflections, rotating wheels, and shadows!
