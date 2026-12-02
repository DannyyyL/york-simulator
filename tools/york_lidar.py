#!/usr/bin/env python3
"""
Fetch and process 2023 1 m Toronto Airborne LiDAR (NRCan CanElevation TRCA-GTA_2023-1m,
with 8_2-mosaic-1m fallback) for York University (Keele Campus).

Phase 1 (default, run BEFORE build_stanford.py):
  python tools/york_lidar.py
  Writes:
    data/lidar/raw/york_1m.npz
    data/lidar/dtm.bin + dtm.json
    data/lidar/dtm_outer.bin + dtm_outer.json
    data/stanford-dem.json

Phase 2 (run AFTER build_stanford.py):
  python tools/york_lidar.py --buildings-and-trees
  Reads:
    data/lidar/raw/york_1m.npz
    data/stanford.json
  Writes:
    data/lidar/buildings.json
    data/lidar/trees.json
    data/lidar/groves.json
"""
import json, math, os, sys
import numpy as np

os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
os.environ.setdefault('CPL_VSIL_CURL_ALLOWED_EXTENSIONS', '.tif')
os.environ.setdefault('AWS_NO_SIGN_REQUEST', 'YES')
os.environ.setdefault('GDAL_HTTP_MAX_RETRY', '5')
os.environ.setdefault('GDAL_HTTP_RETRY_DELAY', '2')

import rasterio
from rasterio.windows import from_bounds
from rasterio.features import rasterize
from pyproj import Transformer
from scipy.ndimage import distance_transform_edt, gaussian_filter, maximum_filter, map_coordinates
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
LIDAR = os.path.join(DATA, 'lidar')
RAW = os.path.join(LIDAR, 'raw')

# Harry W. Arthurs Common / Vari Hall Forecourt = world origin (0, 0)
LAT0, LON0 = 43.77345, -79.50190
KX = 111320 * math.cos(math.radians(LAT0))
KZ = 110574

CORE_XZ = (-1400.0, -1400.0, 1400.0, 1400.0)   # 2 m grid: 1401 x 1401
OUTER_LL = (43.745, -79.545, 43.802, -79.458)    # 10 m outer grid + coarse DEM

PRIMARY_DTM = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/TRCA-GTA_2023-1m-dtm.tif'
PRIMARY_DSM = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/TRCA-GTA_2023-1m-dsm.tif'
FALLBACK_DTM = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/8_2-mosaic-1m-dtm.tif'
FALLBACK_DSM = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/8_2-mosaic-1m-dsm.tif'


def ll_to_world(lat, lon):
    return (np.asarray(lon) - LON0) * KX, -(np.asarray(lat) - LAT0) * KZ


def world_to_ll(x, z):
    return LAT0 - np.asarray(z) / KZ, LON0 + np.asarray(x) / KX


def fill_nodata(arr):
    bad = ~np.isfinite(arr) | (arr < -500.0) | (arr > 2000.0)
    if not bad.any():
        return arr, 1.0
    frac = 1.0 - float(bad.mean())
    if frac <= 0.0:
        raise RuntimeError('Entire raster window is nodata!')
    idx = distance_transform_edt(bad, return_distances=False, return_indices=True)
    filled = arr.copy()
    filled[bad] = arr[tuple(idx)][bad]
    return filled, frac


def read_cog_window(url, bounds_4326):
    la0, lo0, la1, lo1 = bounds_4326
    with rasterio.open(url) as src:
        tr = Transformer.from_crs('EPSG:4326', src.crs, always_xy=True)
        xs, ys = tr.transform([lo0, lo1, lo0, lo1], [la0, la0, la1, la1])
        pad = 60.0
        win = from_bounds(min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad, src.transform)
        win = win.round_offsets().round_lengths()
        arr = src.read(1, window=win).astype(np.float32)
        wtf = src.window_transform(win)
        nd = src.nodata
        if nd is not None:
            arr[arr == nd] = np.nan
        return arr, wtf, str(src.crs)


def fetch_window_with_fallback(primary_url, fallback_url, bounds_4326, label):
    print(f'Reading {label} COG window from {primary_url}...', flush=True)
    arr, wtf, crs = read_cog_window(primary_url, bounds_4326)
    bad = ~np.isfinite(arr) | (arr < -500.0) | (arr > 2000.0)
    if bad.any():
        print(f'  {bad.mean()*100:.2f}% nodata in primary {label}; patching from fallback...', flush=True)
        arr2, wtf2, crs2 = read_cog_window(fallback_url, bounds_4326)
        # Reproject / sample fallback onto primary window grid if needed
        if arr2.shape == arr.shape and wtf2 == wtf:
            arr[bad] = arr2[bad]
        else:
            tr = Transformer.from_crs(crs, crs2, always_xy=True)
            rows, cols = np.where(bad)
            px, py = rasterio.transform.xy(wtf, rows, cols)
            fx, fy = tr.transform(px, py)
            inv2 = ~wtf2
            fc, fr = inv2 * (fx, fy)
            arr[bad] = map_coordinates(np.nan_to_num(arr2, nan=-9999.0), [fr, fc], order=1, mode='nearest')
    arr, frac = fill_nodata(arr)
    print(f'  {label} shape={arr.shape}, measured={frac*100:.2f}%, range=[{arr.min():.2f}, {arr.max():.2f}] m', flush=True)
    return arr, wtf, crs, frac


def sample_world_grid(arr, wtf, crs, x0, z0, d, nx, nz):
    tr = Transformer.from_crs('EPSG:4326', crs, always_xy=True)
    xs = x0 + np.arange(nx, dtype=np.float64) * d
    zs = z0 + np.arange(nz, dtype=np.float64) * d
    X, Z = np.meshgrid(xs, zs)  # shape (nz, nx), row-major along +z
    LAT, LON = world_to_ll(X, Z)
    tx, ty = tr.transform(LON, LAT)
    inv = ~wtf
    cols, rows = inv * (tx, ty)
    sampled = map_coordinates(arr, [rows, cols], order=1, mode='nearest').astype(np.float32)
    return sampled


def phase1():
    os.makedirs(RAW, exist_ok=True)
    os.makedirs(LIDAR, exist_ok=True)
    npz_path = os.path.join(RAW, 'york_1m.npz')

    dtm, wtf, crs, frac_dtm = fetch_window_with_fallback(PRIMARY_DTM, FALLBACK_DTM, OUTER_LL, 'DTM')
    dsm, _, _, frac_dsm = fetch_window_with_fallback(PRIMARY_DSM, FALLBACK_DSM, OUTER_LL, 'DSM')

    np.savez_compressed(
        npz_path,
        dtm=dtm,
        dsm=dsm,
        wtf=np.array(list(wtf)[:6], dtype=np.float64),
        crs=np.array([crs]),
        frac_dtm=np.array([frac_dtm]),
    )
    print(f'Cached {npz_path} ({os.path.getsize(npz_path)/1e6:.1f} MB)', flush=True)

    # Origin ground at (0, 0)
    origin_grid = sample_world_grid(dtm, wtf, crs, 0.0, 0.0, 1.0, 1, 1)
    origin_ground = round(float(origin_grid[0, 0]), 2)
    print(f'Origin ground at Harry W. Arthurs Common (0, 0): {origin_ground:.2f} m CGVD2013', flush=True)

    # Core 2 m DTM: -1400..1400 (1401 x 1401)
    cx0, cz0, cx1, cz1 = CORE_XZ
    cd = 2.0
    cnx = int(round((cx1 - cx0) / cd)) + 1
    cnz = int(round((cz1 - cz0) / cd)) + 1
    core_dtm = sample_world_grid(dtm, wtf, crs, cx0, cz0, cd, cnx, cnz)
    core_dtm.astype('<f4').tofile(os.path.join(LIDAR, 'dtm.bin'))
    with open(os.path.join(LIDAR, 'dtm.json'), 'w') as f:
        json.dump({
            'x0': cx0, 'z0': cz0, 'd': cd, 'nx': cnx, 'nz': cnz,
            'format': 'float32 little-endian, row-major, rows along +z; value[j*nx+i] at (x0+i*d, z0+j*d)',
            'min': round(float(core_dtm.min()), 2),
            'max': round(float(core_dtm.max()), 2),
            'measured_frac': round(frac_dtm, 3),
            'datum': 'CGVD2013 orthometric elevation (m) from NRCan HRDEM TRCA-GTA_2023-1m.',
            'origin_ground': origin_ground,
        }, f, indent=1)
    print(f'Wrote dtm.bin ({cnx}x{cnz}), range [{core_dtm.min():.2f}, {core_dtm.max():.2f}] m', flush=True)

    # Outer 10 m DTM over OUTER_LL
    la0, lo0, la1, lo1 = OUTER_LL
    ox0, oz1 = ll_to_world(la0, lo0)
    ox1, oz0 = ll_to_world(la1, lo1)
    od = 10.0
    ox0 = math.floor(ox0 / od) * od
    oz0 = math.floor(oz0 / od) * od
    onx = int(math.ceil((ox1 - ox0) / od)) + 1
    onz = int(math.ceil((oz1 - oz0) / od)) + 1
    outer_dtm = sample_world_grid(dtm, wtf, crs, ox0, oz0, od, onx, onz)
    outer_dtm.astype('<f4').tofile(os.path.join(LIDAR, 'dtm_outer.bin'))
    with open(os.path.join(LIDAR, 'dtm_outer.json'), 'w') as f:
        json.dump({
            'x0': ox0, 'z0': oz0, 'd': od, 'nx': onx, 'nz': onz,
            'format': 'float32 little-endian, row-major, rows along +z; value[j*nx+i] at (x0+i*d, z0+j*d)',
            'min': round(float(outer_dtm.min()), 2),
            'max': round(float(outer_dtm.max()), 2),
            'measured_frac': round(frac_dtm, 3),
            'datum': 'CGVD2013 orthometric elevation (m) from NRCan HRDEM TRCA-GTA_2023-1m.',
            'origin_ground': origin_ground,
        }, f, indent=1)
    print(f'Wrote dtm_outer.bin ({onx}x{onz})', flush=True)

    # Coarse ~60 m DEM for tools/build_stanford.py
    tr = Transformer.from_crs('EPSG:4326', crs, always_xy=True)
    dnx, dny = 90, 90
    lats = np.linspace(la0, la1, dny)
    lons = np.linspace(lo0, lo1, dnx)
    LON, LAT = np.meshgrid(lons, lats)
    tx, ty = tr.transform(LON, LAT)
    inv = ~wtf
    cols, rows = inv * (tx, ty)
    dem_elev = map_coordinates(dtm, [rows, cols], order=1, mode='nearest')
    with open(os.path.join(DATA, 'stanford-dem.json'), 'w') as f:
        json.dump({
            'lat': [la0, la1], 'lon': [lo0, lo1], 'nx': dnx, 'ny': dny,
            'elev': [round(float(v), 2) for v in dem_elev.ravel()]
        }, f, separators=(',', ':'))
    print(f'Wrote data/stanford-dem.json ({dnx}x{dny})', flush=True)


def phase2():
    npz = np.load(os.path.join(RAW, 'york_1m.npz'))
    dtm_raw = npz['dtm']
    dsm_raw = npz['dsm']
    wtf = rasterio.Affine(*npz['wtf'])
    crs = str(npz['crs'][0])

    with open(os.path.join(DATA, 'stanford.json')) as f:
        world = json.load(f)

    # Sample 1 m world grids centered on half-metres: x = -1400 + 0.5 + i, z = -1400 + 0.5 + j
    cx0, cz0, cx1, cz1 = CORE_XZ
    N = int(round(cx1 - cx0))  # 2800
    print(f'Sampling {N}x{N} 1m world DTM/DSM grids...', flush=True)
    w_dtm = sample_world_grid(dtm_raw, wtf, crs, cx0 + 0.5, cz0 + 0.5, 1.0, N, N)
    w_dsm = sample_world_grid(dsm_raw, wtf, crs, cx0 + 0.5, cz0 + 0.5, 1.0, N, N)
    w_chm = np.maximum(0.0, w_dsm - w_dtm)

    # World-to-pixel affine: col = x - cx0, row = z - cz0
    grid_tf = rasterio.Affine(1.0, 0.0, cx0, 0.0, 1.0, cz0)

    # 1) Building heights & roofs
    print('Computing building heights & roof classes from 2023 LiDAR...', flush=True)
    buildings_out = {}
    counts = {'flat': 0, 'pitched': 0, 'complex': 0, 'none': 0}

    for b in world['buildings']:
        bid = b['id']
        rings = [np.array(r, dtype=np.float64).reshape(-1, 2) / 10.0 for r in b['r']]
        outer = rings[0]
        holes = rings[1:]
        pg = Polygon(outer, holes)
        if not pg.is_valid:
            pg = pg.buffer(0)
        if pg.is_empty:
            continue

        # Perimeter ground elevation
        ext_pts = np.asarray(outer)
        ci = np.clip(np.floor(ext_pts[:, 0] - cx0).astype(int), 0, N - 1)
        cj = np.clip(np.floor(ext_pts[:, 1] - cz0).astype(int), 0, N - 1)
        ground = round(float(np.median(w_dtm[cj, ci])), 2)

        minx, minz, maxx, maxz = pg.bounds
        i0 = max(0, int(math.floor(minx - cx0)) - 1)
        i1 = min(N, int(math.ceil(maxx - cx0)) + 1)
        j0 = max(0, int(math.floor(minz - cz0)) - 1)
        j1 = min(N, int(math.ceil(maxz - cz0)) + 1)
        pw, ph = i1 - i0, j1 - j0
        if pw <= 0 or ph <= 0:
            buildings_out[bid] = {
                'ground': ground, 'h_eave': None, 'h_max': None, 'h_median': None,
                'roof': None, 'ridge_deg': None, 'pitch_deg': None, 'n_pts': 0, 'cover': 0.0, 'src': 'none'
            }
            counts['none'] += 1
            continue

        sub_tf = rasterio.Affine(1.0, 0.0, cx0 + i0, 0.0, 1.0, cz0 + j0)
        eroded = pg.buffer(-0.6) if pg.area > 60 else pg
        if eroded.is_empty:
            eroded = pg
        mask = rasterize([(eroded, 1)], out_shape=(ph, pw), transform=sub_tf, fill=0, dtype=np.uint8).astype(bool)

        chm_patch = w_chm[j0:j1, i0:i1]
        dsm_patch = w_dsm[j0:j1, i0:i1]
        valid = mask & (chm_patch > 2.0) & (chm_patch < 120.0)
        n_pts = int(valid.sum())
        cover = round(float(n_pts / max(pg.area, 1.0)), 2)

        if n_pts < 6:
            buildings_out[bid] = {
                'ground': ground, 'h_eave': None, 'h_max': None, 'h_median': None,
                'roof': None, 'ridge_deg': None, 'pitch_deg': None, 'n_pts': n_pts, 'cover': cover, 'src': 'none'
            }
            counts['none'] += 1
            continue

        vals = chm_patch[valid]
        h_eave = round(float(np.percentile(vals, 25)), 2)
        h_median = round(float(np.percentile(vals, 50)), 2)
        h_max = round(float(np.percentile(vals, 95)), 2)

        # Roof slope classification
        if ph >= 3 and pw >= 3:
            dz_dz, dz_dx = np.gradient(dsm_patch)
            slope_deg = np.degrees(np.arctan(np.hypot(dz_dx, dz_dz)))
            s_vals = slope_deg[valid]
            flat_frac = float((s_vals < 12.0).mean())
            pitch_mask = (s_vals >= 12.0) & (s_vals <= 60.0)
            pitch_frac = float(pitch_mask.mean())
            if flat_frac >= 0.65:
                roof, ridge_deg, pitch_deg = 'flat', None, None
            elif pitch_frac >= 0.40:
                roof = 'pitched'
                pitch_deg = round(float(np.median(s_vals[pitch_mask])), 1)
                gx = dz_dx[valid][pitch_mask]
                gz = dz_dz[valid][pitch_mask]
                # Azimuth of slope normal; ridge is 90 deg perpendicular in [0, 180)
                ang = np.degrees(np.arctan2(gx, -gz)) % 180.0
                hist, edges = np.histogram(ang, bins=18, range=(0.0, 180.0))
                bmax = int(np.argmax(hist))
                slope_az = 0.5 * (edges[bmax] + edges[bmax + 1])
                ridge_deg = round(float((slope_az + 90.0) % 180.0), 1)
            else:
                roof, ridge_deg, pitch_deg = 'complex', None, None
        else:
            roof, ridge_deg, pitch_deg = 'flat', None, None

        counts[roof] += 1
        buildings_out[bid] = {
            'ground': ground, 'h_eave': h_eave, 'h_max': h_max, 'h_median': h_median,
            'roof': roof, 'ridge_deg': ridge_deg, 'pitch_deg': pitch_deg,
            'n_pts': n_pts, 'cover': cover, 'src': 'class6'
        }

    with open(os.path.join(LIDAR, 'buildings.json'), 'w') as f:
        json.dump(buildings_out, f, separators=(',', ':'))
    print(f'Wrote buildings.json ({len(buildings_out)} buildings): {counts}', flush=True)

    # 2) Trees from CHM with strict building/road/water exclusion mask
    print('Extracting trees from 2023 LiDAR CHM...', flush=True)
    excl_shapes = []

    for b in world['buildings']:
        rings = [np.array(r, dtype=np.float64).reshape(-1, 2) / 10.0 for r in b['r']]
        pg = Polygon(rings[0], rings[1:])
        if not pg.is_valid:
            pg = pg.buffer(0)
        if not pg.is_empty:
            excl_shapes.append((pg.buffer(2.2), 1))

    for rd in world['roads']:
        w = float(rd[0])
        pts = np.array(rd[2:], dtype=np.float64).reshape(-1, 2) / 10.0
        if len(pts) >= 2:
            ls = LineString(pts)
            excl_shapes.append((ls.buffer(w * 0.5 + 1.0), 1))

    for r in world.get('paved', []):
        pts = np.array(r, dtype=np.float64).reshape(-1, 2) / 10.0
        if len(pts) >= 3:
            excl_shapes.append((Polygon(pts).buffer(0.5), 1))

    for r in world.get('lots', []):
        pts = np.array(r, dtype=np.float64).reshape(-1, 2) / 10.0
        if len(pts) >= 3:
            excl_shapes.append((Polygon(pts).buffer(0.5), 1))

    for cls in ('water', 'pitch', 'stadium'):
        for a in world.get('areas', {}).get(cls, []):
            rings = [np.array(r, dtype=np.float64).reshape(-1, 2) / 10.0 for r in a['r']]
            if len(rings[0]) >= 3:
                pg = Polygon(rings[0], rings[1:])
                if not pg.is_valid:
                    pg = pg.buffer(0)
                if not pg.is_empty:
                    excl_shapes.append((pg.buffer(1.0), 1))

    excl_mask = rasterize(excl_shapes, out_shape=(N, N), transform=grid_tf, fill=0, dtype=np.uint8).astype(bool)

    chm_smooth = gaussian_filter(w_chm, sigma=0.9)
    # Zero out excluded areas BEFORE peak detection
    chm_trees = np.where(excl_mask, 0.0, chm_smooth)
    local_max = (chm_trees == maximum_filter(chm_trees, size=5)) & (chm_trees >= 4.0) & (chm_trees <= 34.0)
    rj, ri = np.where(local_max)

    trees = []
    for j, i in zip(rj, ri):
        h = float(w_chm[j, i])
        if h < 4.0 or h > 36.0:
            continue
        # Estimate crown radius from local 9x9 CHM footprint > 0.55*h
        j0, j1 = max(0, j - 5), min(N, j + 6)
        i0, i1 = max(0, i - 5), min(N, i + 6)
        patch = chm_trees[j0:j1, i0:i1]
        area_px = float((patch >= 0.5 * h).sum())
        crown = max(1.8, min(8.5, math.sqrt(area_px / math.pi)))
        x_val = round(float(cx0 + i + 0.5), 1)
        z_val = round(float(cz0 + j + 0.5), 1)
        trees.append([x_val, z_val, round(h, 1), round(crown, 1)])

    with open(os.path.join(LIDAR, 'trees.json'), 'w') as f:
        json.dump(trees, f, separators=(',', ':'))
    with open(os.path.join(LIDAR, 'groves.json'), 'w') as f:
        json.dump([], f)
    print(f'Wrote trees.json ({len(trees)} trees)', flush=True)


def main():
    if '--buildings-and-trees' in sys.argv:
        phase2()
    else:
        phase1()


if __name__ == '__main__':
    main()
