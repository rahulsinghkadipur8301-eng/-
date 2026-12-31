set -e
mkdir -p lab
cp current/*.{mjs,cjs,js,json} lab/
cp -r current/public lab/
ln -sfn "$PWD/current/node_modules" lab/node_modules
cd lab
python - <<'PY'
import json
from pathlib import Path
cfg=Path('firebase-applet-config.json')
old=json.loads(cfg.read_text())
for f in map(Path,['web-config.cjs','public/client.js']):
 f.write_text(f.read_text().replace(old['projectId'],'demo-jap').replace(old['firestoreDatabaseId'],'(default)'))
cfg.write_text(json.dumps(dict(apiKey='demo-local',projectId='demo-jap',authDomain='localhost',appId='demo',firestoreDatabaseId='(default)')))
f=Path('auth.js')
f.write_text("import {connectAuthEmulator} from 'firebase/auth'\nimport {connectFirestoreEmulator} from 'firebase/firestore'\n"+f.read_text().replace('  if (language)',"""  connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})
  connectFirestoreEmulator(db,'127.0.0.1',8712)
  if (language)"""))
PY
node_modules/.bin/esbuild auth.js --bundle --format=esm --minify --outfile=public/auth.js
node package-assets.cjs
cd ..
export NODE_OPTIONS="--require=$PWD/localonly.cjs"
java -jar /tmp/fs.jar --host 127.0.0.1 --port 8712 --rules current/firestore.rules --project_id demo-jap >emlog 2>&1 & j=$!
(cd authlab;exec node -e "require('./node_modules/firebase-tools/lib/emulator/auth/server.js').createApp('demo-jap',true).then(app=>app.listen(9099,'127.0.0.1'))" >/dev/null 2>../localerr) & a=$!
(cd lab;export FIRESTORE_EMULATOR_HOST=127.0.0.1:8712 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099;exec node --input-type=module -e "import {serve} from './server.mjs';serve().listen(9100,'127.0.0.1')" >../labserver 2>&1) & w=$!
trap 'kill $a $w $j || true' EXIT
for i in {1..35}; do curl -s --noproxy '*' http://127.0.0.1:9099/ >/dev/null && break;sleep 1;done
curl -s --noproxy '*' http://127.0.0.1:9099/ >/dev/null
python -u lab.py
