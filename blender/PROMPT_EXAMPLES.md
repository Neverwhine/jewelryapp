# Blender MCP Prompt Examples for Jewelry Design

Quick reference for common jewelry design operations with Claude Code.

## Setup & Scene

```
Set up the Blender scene for jewelry work in millimeters
```

```
Delete everything in the scene and start fresh
```

```
Import the 3D model from C:/Users/Me/Downloads/pendant.glb
```

---

## Measuring & Sizing

```
What are the current dimensions of the selected object in millimeters?
```

```
Scale the pendant so its diameter is exactly 24mm
```

```
Make the pendant 24mm wide, 24mm deep, and 3mm thick
```

```
Scale the entire model down by 50%
```

---

## Creating Holes

```
Create a 4mm diameter hole through the center of the pendant for the gemstone
```

```
Create a 1.5mm bail hole at the top of the pendant, 2mm from the edge
```

```
Cut a 3mm circular opening at position (5, 0, 0)
```

---

## Prongs & Settings

```
Create 6 prongs around the center hole for a 3mm diamond.
Each prong should be 0.5mm diameter and 2mm tall
```

```
Create a bezel setting with 4mm inner diameter and 5mm outer diameter
```

```
Add 4 evenly-spaced prongs at 1.5mm radius from center,
each 0.4mm wide and 1.8mm tall with a slight taper
```

---

## Pattern & Texture Enhancement

```
Deepen the grooves in the pattern by 0.3mm
```

```
Make the raised pattern stick out more - extrude the high areas by 0.5mm
```

```
Add subtle surface texture with 0.05mm displacement
```

```
Sharpen the edges of the pattern
```

---

## Mesh Cleanup

```
Clean up the mesh topology using voxel remesh at 0.08mm resolution
```

```
Smooth the surface slightly to remove bumps - 2 iterations at 0.3 factor
```

```
Reduce the polygon count to 50% while keeping the shape
```

```
Make the lines and edges cleaner and more defined
```

---

## Boolean Operations

```
Create a heart-shaped cutout in the center of the pendant
```

```
Subtract a 2mm sphere from the front surface to create an indent for a stone
```

```
Union/combine these two objects into one mesh
```

---

## Ring-Specific Operations

```
Create a ring band with 17mm inner diameter and 2mm thickness
```

```
Add a 5mm wide flat section at the top of the ring for a setting
```

```
Make the ring shank taper from 3mm at bottom to 5mm at top
```

---

## Export

```
Export the pendant as STL file to C:/Users/Me/Documents/pendant_final.stl
```

```
Export as GLB for viewing in AR
```

```
Export with scale factor of 1000 for slicers that expect meters
```

---

## Complex Operations

### Full Pendant Setup
```
I have a pendant model imported. Please:
1. Scale it to exactly 24mm diameter
2. Create a 4mm center hole for the gemstone
3. Add 6 prongs around the hole (0.5mm wide, 2mm tall, at 2.5mm radius)
4. Create a 1.5mm bail hole at the top
5. Export as STL
```

### Mesh Cleanup Pipeline
```
This mesh from Tripo3D is messy. Please:
1. Apply voxel remesh at 0.1mm to fix topology
2. Smooth slightly to remove artifacts
3. Decimate to 50% to reduce file size
4. Report final dimensions and polygon count
```

### Pattern Enhancement
```
The pattern on this pendant is too shallow. Please:
1. Select the recessed areas
2. Extrude them inward by 0.4mm to deepen the grooves
3. Slightly sharpen the edges where patterns meet the flat surface
```

---

## Tips for Best Prompts

1. **Always specify units**: "24mm" not "24" or "larger"
2. **Name objects clearly**: Reference objects by their Blender name
3. **Be specific about positions**: Use coordinates when needed
4. **Break complex tasks into steps**: List numbered steps for multi-part operations
5. **Describe the desired outcome**: "for holding a 3mm diamond" helps Claude understand context
