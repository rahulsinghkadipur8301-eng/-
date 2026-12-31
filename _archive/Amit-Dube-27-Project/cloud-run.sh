#!/usr/bin/env bash
set -euo pipefail
: "${PROJECT:?Set a dedicated Google Cloud project ID}"
: "${INSTANCE:?Set instance connection name PROJECT:REGION:INSTANCE}"
: "${RUNTIME_SA:?Set least privilege service account email}"
: "${PGUSER:?Set application database user}"
: "${PGDATABASE:?Set dedicated database name}"
REGION="${REGION:-asia-south1}"
SERVICE="${SERVICE:-jai-om-web}"
[[ "$INSTANCE" == "$PROJECT:$REGION:"* ]] || { echo "Confirm matching project and region"; exit 1; }
gcloud projects describe "$PROJECT" --format='value(projectId)'
gcloud sql instances describe "${INSTANCE##*:}" --project="$PROJECT" --format='value(state,connectionName)'
for secret in jai-om-pg-password jai-om-firebase-web; do
  gcloud secrets describe "$secret" --project="$PROJECT" --format='value(name)'
done
gcloud run deploy "$SERVICE" --source=. --project="$PROJECT" --region="$REGION" --execution-environment=gen2 \
 --service-account="$RUNTIME_SA" --port=8080 --concurrency=40 --cpu=1 --memory=1Gi --min-instances=0 --max-instances=5 \
 --set-cloudsql-instances="$INSTANCE" --set-env-vars="PGHOST=/cloudsql/$INSTANCE,PGUSER=$PGUSER,PGDATABASE=$PGDATABASE,POOL_SIZE=6" \
 --set-secrets="PGPASSWORD=jai-om-pg-password:latest,FIREBASE_WEB_CONFIG=jai-om-firebase-web:latest" --no-allow-unauthenticated
