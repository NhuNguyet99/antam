# python3 -I todir.py OUT_DIR collection=file.txt ...  : chuyển kết quả db_list/db_query (as_file) thành OUT_DIR/<collection>/<id>.json, in version
import json, sys, os
out = sys.argv[1]; ver = {}
for a in sys.argv[2:]:
    col, f = a.split('=', 1)
    for line in open(f, encoding='utf-8'):
        i = line.find('{')
        if i < 0: continue
        try: o = json.loads(line[i:])
        except Exception: continue
        if 'data' not in o or 'id' not in o: continue
        d = os.path.join(out, col); os.makedirs(d, exist_ok=True)
        json.dump(o['data'], open(os.path.join(d, o['id'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        ver[col + '/' + o['id']] = o.get('version')
json.dump(ver, open(os.path.join(out, '..', 'versions.json'), 'w'), indent=0)
print(len(ver), 'docs')
