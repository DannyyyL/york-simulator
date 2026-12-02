#!/usr/bin/env python3
"""
Fetch OpenStreetMap data for York University (Keele Campus) via Overpass API.
Writes:
  data/stanford-osm.json   (buildings, roads, paths, landuse, natural, leisure, trees)
  data/osm-paved.json      (surface parking lots)
  data/osm-furniture.json  (street furniture: benches, lamps, bike racks, stops, signs, etc.)
"""
import json, os, sys, time
import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')

# Keele Campus + surrounding context (~3.4 km x 3.5 km around Harry W. Arthurs Common)
S, W, N, E = 43.758, -79.523, 43.789, -79.480

ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
]

QUERIES = {
    'stanford-osm.json': f"""[out:json][timeout:180];
(
  way["building"]({S},{W},{N},{E});
  relation["building"]({S},{W},{N},{E});
  way["highway"]({S},{W},{N},{E});
  way["leisure"]({S},{W},{N},{E});
  relation["leisure"]({S},{W},{N},{E});
  way["landuse"]({S},{W},{N},{E});
  relation["landuse"]({S},{W},{N},{E});
  way["natural"]({S},{W},{N},{E});
  relation["natural"]({S},{W},{N},{E});
  node["natural"="tree"]({S},{W},{N},{E});
  way["amenity"]({S},{W},{N},{E});
  relation["amenity"]({S},{W},{N},{E});
);
(._;>;);
out body;""",

    'osm-paved.json': f"""[out:json][timeout:90];
(
  way["amenity"="parking"]({S},{W},{N},{E});
  relation["amenity"="parking"]({S},{W},{N},{E});
);
(._;>;);
out body;""",

    'osm-furniture.json': f"""[out:json][timeout:90];
(
  node["highway"~"^(stop|give_way|traffic_signals|street_lamp|bus_stop)$"]({S},{W},{N},{E});
  node["traffic_sign"]({S},{W},{N},{E});
  node["amenity"~"^(bench|bicycle_parking|waste_basket|recycling|drinking_water|post_box|fountain)$"]({S},{W},{N},{E});
  way["amenity"="bench"]({S},{W},{N},{E});
  node["leisure"="picnic_table"]({S},{W},{N},{E});
  node["barrier"="bollard"]({S},{W},{N},{E});
  node["emergency"~"^(fire_hydrant|phone)$"]({S},{W},{N},{E});
  node["tourism"~"^(information|artwork)$"]({S},{W},{N},{E});
);
(._;>;);
out body;""",
}


def fetch_query(name, query):
    out_path = os.path.join(DATA, name)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1024:
        print(f'Skipping {name} (already exists, {os.path.getsize(out_path)/1e6:.2f} MB)', flush=True)
        return
    for attempt in range(len(ENDPOINTS) * 2):
        url = ENDPOINTS[attempt % len(ENDPOINTS)]
        try:
            print(f'Fetching {name} from {url} (attempt {attempt + 1})...', flush=True)
            r = requests.post(url, data={'data': query}, timeout=90,
                              headers={
                                  'User-Agent': 'YorkSimulatorKeeleMapper/1.0 (https://yorku.ca; local dev build)',
                                  'Accept': 'application/json',
                              })
            if r.status_code == 200:
                data = r.json()
                if 'elements' in data and len(data['elements']) > 0:
                    with open(out_path, 'w', encoding='utf-8') as f:
                        json.dump(data, f, separators=(',', ':'))
                    print(f'  -> wrote {out_path} ({len(data["elements"])} elements, {os.path.getsize(out_path)/1e6:.2f} MB)', flush=True)
                    return
                print(f'  empty elements from {url}: {list(data.keys())}')
            else:
                print(f'  HTTP {r.status_code}: {r.text[:200]}')
        except Exception as exc:
            print(f'  error from {url}: {exc}')
        time.sleep(3)
    raise RuntimeError(f'Failed to fetch {name} from all Overpass mirrors')


def main():
    os.makedirs(DATA, exist_ok=True)
    for name, q in QUERIES.items():
        fetch_query(name, q)


if __name__ == '__main__':
    main()
