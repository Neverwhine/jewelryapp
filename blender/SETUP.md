# Blender MCP Setup Guide for Jewelry Design

This guide will help you set up Blender MCP to control Blender through Claude Code for precise jewelry modeling.

## Prerequisites

- **Blender 3.6+** installed on your machine
- **Python 3.10+** (usually comes with Blender)
- **UV package manager** (for running the MCP server)

## Step 1: Install UV Package Manager

### Windows (PowerShell)
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

### macOS/Linux
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

After installation, restart your terminal/command prompt.

## Step 2: Install Blender MCP Addon

1. **Download the addon:**
   - Go to: https://github.com/ahujasid/blender-mcp
   - Download `addon.py` from the repository (click on the file, then "Raw", then save)
   - Or use this direct link: https://raw.githubusercontent.com/ahujasid/blender-mcp/main/addon.py

2. **Install in Blender:**
   - Open Blender
   - Go to **Edit → Preferences → Add-ons**
   - Click **Install...** button (top right)
   - Navigate to and select the downloaded `addon.py`
   - Enable the addon by checking the box next to **"Interface: Blender MCP"**

3. **Verify installation:**
   - In the 3D Viewport, press `N` to open the sidebar
   - You should see a **"BlenderMCP"** tab
   - Click on it to see the MCP panel

## Step 3: Configure Blender for Jewelry (Millimeters)

For jewelry work, you need precise millimeter measurements:

1. In Blender, go to **Scene Properties** (the cone/cylinder icon in Properties panel)
2. Expand **Units** section
3. Set:
   - **Unit System:** Metric
   - **Unit Scale:** 0.001 (this makes 1 Blender unit = 1mm)
   - **Length:** Millimeters

## Step 4: Start the MCP Connection

1. **In Blender:**
   - Open the BlenderMCP panel (press `N` in 3D view, click "BlenderMCP" tab)
   - Click **"Start MCP Server"**
   - You should see "Server running on localhost:9876" (or similar)

2. **In Claude Code (Web):**
   - Open your project in Claude Code
   - The `.mcp.json` file in this project will automatically configure the Blender MCP
   - Ask Claude to "List available Blender tools" to verify the connection

## Step 5: Verify Connection

Ask Claude Code:
```
Can you connect to Blender and tell me what's in the current scene?
```

If successful, Claude will use the `get_scene_info` tool and describe your Blender scene.

---

## Available MCP Tools

Once connected, Claude can use these tools:

| Tool | Description |
|------|-------------|
| `get_scene_info` | Get information about the current Blender scene |
| `create_object` | Create primitive objects (cube, sphere, cylinder, etc.) |
| `modify_object` | Move, rotate, scale objects |
| `delete_object` | Remove objects from scene |
| `set_material` | Apply materials and colors |
| `execute_blender_code` | Run arbitrary Python/bpy scripts |
| `get_polyhaven_categories` | Browse Polyhaven assets |
| `download_polyhaven_asset` | Download HDRIs, textures, models |

---

## Jewelry Design Workflow

### Importing AI-Generated Models

1. Export your Tripo3D/Meshy model as `.glb`, `.obj`, or `.fbx`
2. In Blender: **File → Import → [format]**
3. Select your model file

### Common Commands for Claude

Once your model is imported, you can ask Claude:

**Sizing:**
```
Scale the selected object so its diameter is exactly 24mm
```

**Creating prongs:**
```
Create 6 prong cylinders around the center, each 0.5mm diameter and 2mm tall,
positioned at 8mm radius from center
```

**Deepening grooves:**
```
Select faces in the groove pattern and extrude them inward by 0.3mm
```

**Cleaning up mesh:**
```
Apply a remesh modifier with voxel size 0.05mm to clean up the mesh topology
```

**Boolean operations:**
```
Create a 4mm diameter cylinder and use it to cut a hole through the center of the pendant
```

---

## Troubleshooting

### MCP Server won't start
- Make sure no other application is using port 9876
- Try restarting Blender
- Check Blender's console (Window → Toggle System Console on Windows)

### Claude can't connect
- Verify the MCP server is running in Blender (check the panel status)
- Make sure `uvx` is installed and in your PATH
- Try running `uvx blender-mcp` manually in terminal to check for errors

### Commands not working as expected
- Be specific about object names (check names in Blender's Outliner)
- Specify exact measurements in millimeters
- For complex operations, break them into smaller steps

---

## Tips for Best Results

1. **Name your objects clearly** in Blender's Outliner - Claude uses these names
2. **Select objects** before asking Claude to modify them
3. **Be specific** about measurements (e.g., "24mm" not "larger")
4. **Use metric units** consistently
5. **Save frequently** - some operations can't be undone easily
6. **Check the Python console** in Blender for error messages

---

## Example Session

```
You: Import the pendant model from /path/to/pendant.glb

Claude: [Uses execute_blender_code to import the file]

You: Scale the pendant so the outer diameter is exactly 24mm

Claude: [Measures current size, calculates scale factor, applies transformation]

You: Create a 4mm diameter hole in the center for the gemstone

Claude: [Creates cylinder, positions it, uses boolean difference]

You: Add 6 prongs around the hole, each 0.4mm wide and 1.5mm tall

Claude: [Creates prong geometry, positions around the hole]

You: Export the final model as STL for 3D printing

Claude: [Exports to specified path]
```
