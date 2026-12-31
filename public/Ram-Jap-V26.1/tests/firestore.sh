set -e
java -jar "${FIRESTORE_JAR:?set FIRESTORE_JAR}" --host 127.0.0.1 --port 8787 --project_id demo-japprofiles --rules firestore.rules >/tmp/firelog 2>&1 &
pid=$!
trap 'kill $pid || true' EXIT
for t in {1..40};do curl -s http://127.0.0.1:8787/ >/dev/null && break; sleep .4;done
FIRESTORE_EMULATOR_HOST=127.0.0.1:8787 node test-profile.mjs
