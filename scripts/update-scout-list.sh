#!/usr/bin/env bash
# Refreshes extension/src/scoutList.js from the proxy scout's hashed list.
#   scripts/update-scout-list.sh path/to/proxies-hashed.json
# Only SHA-256 hashes go into this public repo, never the addresses.
set -euo pipefail
python3 - "${1:?path to proxies-hashed.json}" "$(dirname "$0")/../extension/src/scoutList.js" <<'PY'
import json, re, sys
d = json.load(open(sys.argv[1]))
h = sorted({x for x in d["sha256"] if re.fullmatch(r"[0-9a-f]{64}", x)})
with open(sys.argv[2], "w") as f:
    f.write("// Proxy sites found by the proxy scout, as SHA-256 of their site key (siteKey in\n// bypass.js). Written by scripts/update-scout-list.sh; shipped with each release,\n// never fetched.\n")
    f.write("export const SCOUT = new Set([\n" + "".join(f'  "{x}",\n' for x in h) + "]);\n")
print(len(h), "sites")
PY
