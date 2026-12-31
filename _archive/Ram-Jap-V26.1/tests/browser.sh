set -eu
repo=$PWD
dir=$(mktemp -d)
cp -r public "$dir/"
cp server.mjs profile.mjs data.mjs domain.mjs schema.sql "$dir/"
ln -s "$PWD/node_modules" "$dir/node_modules"
echo "module.exports=()=>({projectId:'demo-japprofiles',firestoreDatabaseId:'(default)',apiKey:'demo-key',appId:'demo-app',authDomain:'localhost'})" >"$dir/web-config.cjs"
sed -i 's/gen-lang-client-0902016057/demo-japprofiles/g;s/ai-studio-b0448c73-0ffa-421e-baaf-f24d3b06a5c9/(default)/g' "$dir/public/client.js"
sed -e "1i import {connectAuthEmulator} from 'firebase/auth';import {connectFirestoreEmulator} from 'firebase/firestore';" -e "/if (language) auth.languageCode/i\  connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8787)" auth.js >"$dir/emutest.js"
node_modules/.bin/esbuild "$dir/emutest.js" --bundle --format=esm --outfile="$dir/public/jap-auth.js" --minify
java -jar "${FIRESTORE_JAR:?set FIRESTORE_JAR}" --host 127.0.0.1 --port 8787 --project_id demo-japprofiles --rules firestore.rules >"$dir"/fire.log 2>&1 &
jp=$!
node -e 'require("./node_modules/firebase-tools/lib/emulator/auth/server.js").createApp("demo-japprofiles").then(a=>a.listen(9099,"127.0.0.1"))' >"$dir"/auth.log 2>&1 &
ap=$!
cd "$dir"
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 FIRESTORE_EMULATOR_HOST=127.0.0.1:8787 node --input-type=module -e "import {serve} from './server.mjs';serve().listen(8181,'127.0.0.1')" >"$dir"/web.log 2>&1 &
sp=$!
trap 'kill $sp $ap $jp || true' EXIT
for t in {1..40};do curl -s http://127.0.0.1:9099/ >/dev/null && curl -s http://127.0.0.1:8787/ >/dev/null && break; sleep .5;done
python3 -u "$repo/tests/browser.py"
