#!/usr/bin/env bash
# One-time setup that lets GitHub Actions deploy this repo to Cloud Run without storing
# any Google key in GitHub (Workload Identity Federation).
#
# Creates:
#   - service account github-deployer, allowed only to deploy Cloud Run services from source
#   - workload identity pool "github" with a provider that trusts ONLY tokens GitHub issues
#     for the repo below
# Usage: ./ci/setup-gcp-ci.sh [project-id] [github-owner/repo]
set -euo pipefail

PROJECT_ID="${1:-citybites-130e8}"
REPO="${2:-RoneyThomas/Assignment2}"
PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
SA="github-deployer@${PROJECT_ID}.iam.gserviceaccount.com"

gcloud services enable iamcredentials.googleapis.com sts.googleapis.com --project "$PROJECT_ID"

gcloud iam service-accounts describe "$SA" --project "$PROJECT_ID" >/dev/null 2>&1 ||
  gcloud iam service-accounts create github-deployer --project "$PROJECT_ID" \
    --display-name "GitHub Actions deployer (myportfolio)"

for role in roles/run.sourceDeveloper roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" --member "serviceAccount:$SA" --role "$role" --condition=None >/dev/null
done

# Cloud Run services run as the default compute account, so the deployer must be allowed to use it
gcloud iam service-accounts add-iam-policy-binding "${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --project "$PROJECT_ID" --member "serviceAccount:$SA" --role roles/iam.serviceAccountUser >/dev/null

gcloud iam workload-identity-pools describe github --project "$PROJECT_ID" --location global >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create github --project "$PROJECT_ID" --location global \
    --display-name "GitHub Actions"

gcloud iam workload-identity-pools providers describe myportfolio-repo --project "$PROJECT_ID" \
  --location global --workload-identity-pool github >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools providers create-oidc myportfolio-repo --project "$PROJECT_ID" \
    --location global --workload-identity-pool github --display-name "$REPO" \
    --issuer-uri https://token.actions.githubusercontent.com \
    --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
    --attribute-condition "assertion.repository == '$REPO'"

# Only workflow runs from this repository can act as the deployer
gcloud iam service-accounts add-iam-policy-binding "$SA" --project "$PROJECT_ID" \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github/attribute.repository/${REPO}" >/dev/null

echo
echo "Done. Values used by .github/workflows/ci-cd.yml:"
echo "  workload_identity_provider: projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github/providers/myportfolio-repo"
echo "  service_account:            $SA"
