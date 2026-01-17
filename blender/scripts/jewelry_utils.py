"""
Jewelry Design Utility Scripts for Blender MCP

These scripts can be executed through Claude Code using the execute_blender_code tool.
All measurements are in millimeters (assuming Unit Scale is set to 0.001).

Usage: Copy the relevant function and ask Claude to execute it with your parameters.
"""

import bpy
import math
from mathutils import Vector


# =============================================================================
# MEASUREMENT & SCALING
# =============================================================================

def get_object_dimensions_mm(obj_name=None):
    """
    Get the dimensions of an object in millimeters.
    If no name provided, uses the active object.
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    # Dimensions are in Blender units (meters if unit scale is 1)
    # With unit scale 0.001, dimensions are already in mm
    dims = obj.dimensions
    return {
        "width": round(dims.x, 3),
        "depth": round(dims.y, 3),
        "height": round(dims.z, 3),
        "diameter": round(max(dims.x, dims.y), 3)  # Approximate diameter
    }


def scale_to_diameter(target_diameter_mm, obj_name=None):
    """
    Scale an object uniformly so its largest XY dimension equals the target diameter.

    Args:
        target_diameter_mm: Desired diameter in millimeters
        obj_name: Name of object (uses active object if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    current_diameter = max(obj.dimensions.x, obj.dimensions.y)
    if current_diameter == 0:
        return "Object has zero size"

    scale_factor = target_diameter_mm / current_diameter
    obj.scale *= scale_factor

    # Apply scale to make it permanent
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    return f"Scaled to {target_diameter_mm}mm diameter"


def scale_to_exact_size(width_mm, depth_mm, height_mm, obj_name=None):
    """
    Scale an object to exact dimensions (non-uniform scaling).

    Args:
        width_mm, depth_mm, height_mm: Target dimensions in millimeters
        obj_name: Name of object (uses active object if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    current = obj.dimensions

    obj.scale.x *= width_mm / current.x if current.x > 0 else 1
    obj.scale.y *= depth_mm / current.y if current.y > 0 else 1
    obj.scale.z *= height_mm / current.z if current.z > 0 else 1

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    return f"Scaled to {width_mm}x{depth_mm}x{height_mm}mm"


# =============================================================================
# PRONG CREATION
# =============================================================================

def create_prongs(
    num_prongs=4,
    prong_diameter_mm=0.5,
    prong_height_mm=2.0,
    ring_radius_mm=2.0,
    center_location=(0, 0, 0),
    prong_taper=0.8  # Top diameter as ratio of bottom
):
    """
    Create evenly-spaced prongs around a center point for holding a gemstone.

    Args:
        num_prongs: Number of prongs to create
        prong_diameter_mm: Diameter of each prong at base
        prong_height_mm: Height of each prong
        ring_radius_mm: Distance from center to prong center
        center_location: (x, y, z) center point
        prong_taper: Ratio of top to bottom diameter (0.8 = 80% of base width at top)

    Returns:
        List of created prong object names
    """
    prong_names = []
    cx, cy, cz = center_location

    for i in range(num_prongs):
        angle = (2 * math.pi * i) / num_prongs
        x = cx + ring_radius_mm * math.cos(angle)
        y = cy + ring_radius_mm * math.sin(angle)
        z = cz + prong_height_mm / 2

        # Create tapered cylinder (cone)
        bpy.ops.mesh.primitive_cone_add(
            vertices=16,
            radius1=prong_diameter_mm / 2,
            radius2=(prong_diameter_mm / 2) * prong_taper,
            depth=prong_height_mm,
            location=(x, y, z)
        )

        prong = bpy.context.active_object
        prong.name = f"Prong_{i+1:02d}"
        prong_names.append(prong.name)

    return prong_names


def create_bezel_setting(
    inner_diameter_mm=3.0,
    outer_diameter_mm=4.0,
    height_mm=2.0,
    center_location=(0, 0, 0)
):
    """
    Create a bezel setting (ring) for holding a gemstone.

    Args:
        inner_diameter_mm: Inner diameter (gemstone size)
        outer_diameter_mm: Outer diameter of the bezel
        height_mm: Height of the bezel
        center_location: (x, y, z) center point
    """
    cx, cy, cz = center_location

    # Create outer cylinder
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=64,
        radius=outer_diameter_mm / 2,
        depth=height_mm,
        location=(cx, cy, cz + height_mm / 2)
    )
    outer = bpy.context.active_object
    outer.name = "Bezel_Outer"

    # Create inner cylinder for boolean
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=64,
        radius=inner_diameter_mm / 2,
        depth=height_mm + 1,  # Extend beyond for clean boolean
        location=(cx, cy, cz + height_mm / 2)
    )
    inner = bpy.context.active_object
    inner.name = "Bezel_Inner_Cut"

    # Apply boolean difference
    bool_mod = outer.modifiers.new(name="Boolean", type='BOOLEAN')
    bool_mod.operation = 'DIFFERENCE'
    bool_mod.object = inner

    bpy.context.view_layer.objects.active = outer
    bpy.ops.object.modifier_apply(modifier="Boolean")

    # Delete the cutter
    bpy.data.objects.remove(inner)

    outer.name = "Bezel_Setting"
    return "Bezel_Setting"


# =============================================================================
# HOLE CREATION
# =============================================================================

def create_center_hole(
    diameter_mm=4.0,
    depth_mm=None,
    target_obj_name=None,
    center_location=None
):
    """
    Create a circular hole through an object.

    Args:
        diameter_mm: Diameter of the hole
        depth_mm: Depth of hole (None = through entire object)
        target_obj_name: Object to cut hole in (uses active if None)
        center_location: (x, y, z) or None to use object center
    """
    target = bpy.data.objects.get(target_obj_name) if target_obj_name else bpy.context.active_object
    if not target:
        return "No target object found"

    # Determine center and depth
    if center_location is None:
        cx, cy, cz = target.location
    else:
        cx, cy, cz = center_location

    if depth_mm is None:
        depth_mm = target.dimensions.z + 2  # Extend beyond object

    # Create cutter cylinder
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=64,
        radius=diameter_mm / 2,
        depth=depth_mm,
        location=(cx, cy, cz)
    )
    cutter = bpy.context.active_object
    cutter.name = "Hole_Cutter_Temp"

    # Apply boolean
    bool_mod = target.modifiers.new(name="Hole", type='BOOLEAN')
    bool_mod.operation = 'DIFFERENCE'
    bool_mod.object = cutter

    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier="Hole")

    # Delete cutter
    bpy.data.objects.remove(cutter)

    return f"Created {diameter_mm}mm hole in {target.name}"


# =============================================================================
# MESH CLEANUP & ENHANCEMENT
# =============================================================================

def remesh_cleanup(voxel_size_mm=0.1, obj_name=None):
    """
    Apply voxel remesh to clean up mesh topology.
    Good for fixing messy meshes from AI 3D generators.

    Args:
        voxel_size_mm: Size of voxels (smaller = more detail, larger file)
        obj_name: Object name (uses active if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    # Add remesh modifier
    remesh = obj.modifiers.new(name="Remesh_Cleanup", type='REMESH')
    remesh.mode = 'VOXEL'
    remesh.voxel_size = voxel_size_mm
    remesh.adaptivity = 0

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier="Remesh_Cleanup")

    return f"Remeshed with {voxel_size_mm}mm voxels"


def smooth_mesh(iterations=2, factor=0.5, obj_name=None):
    """
    Smooth a mesh to clean up rough surfaces.

    Args:
        iterations: Number of smoothing passes
        factor: Smoothing strength (0-1)
        obj_name: Object name (uses active if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    # Add smooth modifier
    smooth = obj.modifiers.new(name="Smooth", type='SMOOTH')
    smooth.iterations = iterations
    smooth.factor = factor

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier="Smooth")

    return f"Smoothed with {iterations} iterations"


def decimate_mesh(ratio=0.5, obj_name=None):
    """
    Reduce polygon count while preserving shape.

    Args:
        ratio: Target ratio (0.5 = reduce to 50% of original polys)
        obj_name: Object name (uses active if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    decimate = obj.modifiers.new(name="Decimate", type='DECIMATE')
    decimate.ratio = ratio

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier="Decimate")

    return f"Decimated to {ratio*100}% of original"


# =============================================================================
# GROOVE & PATTERN ENHANCEMENT
# =============================================================================

def extrude_selected_faces(distance_mm, direction='NORMAL'):
    """
    Extrude selected faces inward or outward.
    Use negative distance to extrude inward (deepen grooves).

    Args:
        distance_mm: Distance to extrude (negative = inward)
        direction: 'NORMAL' for face normals, or 'Z' for Z-axis
    """
    obj = bpy.context.active_object
    if not obj or obj.mode != 'EDIT':
        # Enter edit mode if not already
        if obj:
            bpy.ops.object.mode_set(mode='EDIT')

    if direction == 'NORMAL':
        bpy.ops.mesh.extrude_region_shrink_fatten(
            TRANSFORM_OT_shrink_fatten={"value": distance_mm}
        )
    else:
        bpy.ops.mesh.extrude_region_move(
            TRANSFORM_OT_translate={"value": (0, 0, distance_mm)}
        )

    bpy.ops.object.mode_set(mode='OBJECT')
    return f"Extruded by {distance_mm}mm"


def add_displacement_texture(strength_mm=0.1, scale=5.0, obj_name=None):
    """
    Add a displacement modifier with procedural texture for surface detail.

    Args:
        strength_mm: Displacement strength in mm
        scale: Texture scale (larger = bigger pattern)
        obj_name: Object name (uses active if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    # Create texture
    tex = bpy.data.textures.new("Displacement_Tex", type='CLOUDS')
    tex.noise_scale = scale

    # Add displacement modifier
    disp = obj.modifiers.new(name="Displacement", type='DISPLACE')
    disp.texture = tex
    disp.strength = strength_mm
    disp.mid_level = 0.5

    return f"Added displacement with {strength_mm}mm strength"


# =============================================================================
# EXPORT FUNCTIONS
# =============================================================================

def export_stl(filepath, obj_name=None, scale_factor=1.0):
    """
    Export object as STL for 3D printing.

    Args:
        filepath: Output file path (e.g., "/path/to/pendant.stl")
        obj_name: Object to export (uses active if None)
        scale_factor: Scale multiplier (1.0 = no change)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    # Select only target object
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_mesh.stl(
        filepath=filepath,
        use_selection=True,
        global_scale=scale_factor,
        use_mesh_modifiers=True
    )

    return f"Exported to {filepath}"


def export_glb(filepath, obj_name=None):
    """
    Export object as GLB (binary glTF) for web/AR viewing.

    Args:
        filepath: Output file path (e.g., "/path/to/pendant.glb")
        obj_name: Object to export (uses active if None)
    """
    obj = bpy.data.objects.get(obj_name) if obj_name else bpy.context.active_object
    if not obj:
        return "No object found"

    # Select only target object
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=True,
        export_apply=True
    )

    return f"Exported to {filepath}"


# =============================================================================
# QUICK SETUP
# =============================================================================

def setup_jewelry_scene():
    """
    Set up Blender scene for jewelry work:
    - Metric units in millimeters
    - Appropriate grid scale
    - Clean starting scene
    """
    scene = bpy.context.scene

    # Set units to millimeters
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 0.001
    scene.unit_settings.length_unit = 'MILLIMETERS'

    # Delete default cube if present
    if "Cube" in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects["Cube"])

    # Set viewport clip distances for small objects
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            for space in area.spaces:
                if space.type == 'VIEW_3D':
                    space.clip_start = 0.01
                    space.clip_end = 1000

    return "Jewelry scene setup complete"
