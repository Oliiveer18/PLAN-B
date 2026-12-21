#!/usr/bin/env python3
"""Deterministic production atlas builder. Requires Pillow and NumPy, not OpenCV.

Run: python tools/ia/conv.py SHEET.png CONFIG.json ATLAS.png [--js atlas.js]
The original converter remains in conv_legacy.py to reproduce the approved vitrines.
"""
import argparse
import json
from pathlib import Path
from collections import defaultdict

import numpy as np
from PIL import Image


def key_image(img, mode, tolerance=48, despill=False):
    """Key only pixels near the nominated chroma, not every green/magenta pixel.
    Retain legitimate colors in the art. Existing alpha can be used as-is."""
    rgba = np.array(img.convert("RGBA"), dtype=np.uint8)
    if mode == "auto":
        mode = "alpha" if np.any(rgba[..., 3] < 255) else "green"
    if mode == "alpha":
        if not np.any(rgba[..., 3] < 255):
            raise ValueError("Alpha source expected but image is fully opaque")
        return Image.fromarray(rgba, "RGBA")
    colors = {"green": [0, 255, 0], "magenta": [255, 0, 255]}
    if mode not in colors:
        raise ValueError(f"Unknown chroma mode: {mode}")
    # Generated backgrounds are rarely RGB-exact. Sample perimeter, but constrain
    # the inferred key to a neighborhood of the intended color to reject bad inputs.
    rgb = rgba[..., :3].astype(np.int16)
    expected = np.array(colors[mode], dtype=np.int16)
    edge = np.concatenate((rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]))
    close = np.max(np.abs(edge - expected), axis=1) <= 64
    if np.mean(close) < .75:
        raise ValueError(f"Expected clean {mode} background around the sheet")
    actual = np.median(edge[close], axis=0).astype(np.int16)
    match = np.max(np.abs(rgb - actual), axis=2) <= tolerance
    if despill and mode == "green":
        # Explicit opt-in for materials with no intentional green (vitrina).
        # Chroma halos on glass and dark outline edges must not survive.
        r, g, b = rgb.transpose(2, 0, 1)
        match |= (g > r + 50) & (g > b + 50) & (g > 120)
        rgba[..., 1] = np.minimum(g, np.maximum(r, b) + 10).astype(np.uint8)
    rgba[match] = 0
    return Image.fromarray(rgba, "RGBA")


def panel(img, pos, grid):
    x, y = pos
    nx, ny = grid
    if not (0 <= x < nx and 0 <= y < ny):
        raise ValueError(f"Cell outside grid: {pos}")
    w, h = img.size
    return img.crop((x*w//nx, y*h//ny, (x+1)*w//nx, (y+1)*h//ny))


def resize_pixel(img, size, alpha_threshold=128):
    # Pillow resizes RGBA with premultiplied alpha; hard alpha keeps silhouettes
    # crisp in a nearest-neighbor pixel renderer. No forced palette reduction.
    out = np.array(img.resize(size, Image.Resampling.LANCZOS))
    solid = out[..., 3] >= alpha_threshold
    out[~solid] = 0
    out[solid, 3] = 255
    return Image.fromarray(out, "RGBA")


def make_atlas(src, conf):
    grid = tuple(conf['grid'])
    if len(grid) != 2 or any(not isinstance(n, int) or n < 1 for n in grid):
        raise ValueError("grid must be [columns, rows] with positive integers")
    keyed = key_image(src, conf.get('chroma', 'auto'), conf.get('tolerance', 48), conf.get('despill', False))
    groups = defaultdict(list)
    ids, cells = set(), set()
    for spec in conf['assets']:
        name = spec['id']
        cell = tuple(spec['cell'])
        if name in ids or cell in cells:
            raise ValueError(f"Duplicate asset or cell: {name}")
        ids.add(name); cells.add(cell)
        im = panel(keyed, cell, grid)
        bbox = im.getchannel('A').getbbox()
        if bbox is None:
            raise ValueError(f"No visible pixels in {name}")
        if bbox[0] == 0 or bbox[1] == 0 or bbox[2] == im.width or bbox[3] == im.height:
            raise ValueError(f"{name} touches its cell edge; check the grid or key")
        # A manually supplied body box can define the anchor independently of
        # detached particles. It is relative to the source cell.
        body = tuple(spec.get('body_box', bbox))
        if not (0 <= body[0] < body[2] <= im.width and 0 <= body[1] < body[3] <= im.height):
            raise ValueError(f"Invalid body_box for {name}")
        target = tuple(spec['target'])
        if len(target) != 2 or any(not isinstance(n, int) or n < 1 for n in target):
            raise ValueError(f"Invalid target size for {name}")
        groups[spec.get('group', name)].append((spec, im, bbox, body, target))
    if not groups:
        raise ValueError("At least one asset is required")
    frames = {}
    for group, items in groups.items():
        targets = {v[4] for v in items}
        if len(targets) != 1:
            raise ValueError(f"State group {group} must share target size")
        tw, th = items[0][4]
        bw = max(v[3][2] - v[3][0] for v in items)
        bh = max(v[3][3] - v[3][1] for v in items)
        scale = min(tw / bw, th / bh)
        rendered = []
        for spec, im, bbox, body, _ in items:
            crop = im.crop(bbox)
            w, h = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
            raster = resize_pixel(crop, (w, h), conf.get('alpha_threshold', 128))
            x = round(((body[0]+body[2])/2 - bbox[0])*scale)
            y = round((body[3] - bbox[1])*scale)
            rendered.append((spec, raster, x, y, bbox))
        # One shared canvas and pivot for every state in the group. Effects
        # extending beyond the body add transparent margin, never crop.
        left = max(v[2] for v in rendered)
        top = max(v[3] for v in rendered)
        right = max(v[1].width-v[2] for v in rendered)
        bottom = max(v[1].height-v[3] for v in rendered)
        for spec, raster, px, py, bbox in rendered:
            frame = Image.new("RGBA", (left+right, top+bottom))
            frame.alpha_composite(raster, (left-px, top-py))
            frames[spec['id']] = (frame, [left, top], list(bbox), group)
    # Pack into a single horizontal strip with transparent gutters. The A1 atlas
    # is tiny; multiple sheets can be built independently for future levels.
    pad = int(conf.get('padding', 2))
    if not 0 <= pad <= 16:
        raise ValueError("padding out of range")
    width = pad + sum(frames[a['id']][0].width + pad for a in conf['assets'])
    height = max(v[0].height for v in frames.values()) + 2*pad
    atlas = Image.new('RGBA', (width, height))
    entries = {}
    x = pad
    for spec in conf['assets']:
        name = spec['id']
        frame, pivot, bbox, group = frames[name]
        atlas.alpha_composite(frame, (x, pad))
        entries[name] = dict(rect=[x, pad, frame.width, frame.height], pivot=pivot,
                             source_bbox=bbox, group=group)
        x += frame.width + pad
    return atlas, dict(version=1, art_scale=conf.get('art_scale', 1), size=[width, height], sprites=entries)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('config', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--js', type=Path, help='Generate browser atlas metadata')
    parser.add_argument('--symbol', choices=['PROP_ATLAS','VIT_HD_ATLAS','DISPLAY_ATLAS'], default='PROP_ATLAS')
    args = parser.parse_args()
    conf = json.loads(args.config.read_text())
    atlas, metadata = make_atlas(Image.open(args.source), conf)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(args.output, optimize=True)
    metadata['image'] = args.output.name
    args.output.with_suffix('.json').write_text(json.dumps(metadata, indent=2) + '\n')
    if args.js:
        args.js.write_text('/* Generated by tools/ia/conv.py; do not edit. */\n'
                           f'globalThis.G=globalThis.G||{{}};G.{args.symbol}='
                           + json.dumps(metadata, separators=(',', ':')) + ';\n')
    print(f"{len(metadata['sprites'])} sprites, atlas {atlas.width}x{atlas.height}")


if __name__ == '__main__':
    main()
