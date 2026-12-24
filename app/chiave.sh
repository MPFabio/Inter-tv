#!/bin/sh
# Crée une fois pour toutes la clé qui signe les apps, chiffrée par CHIAVE_APP, et l'acte de passage depuis l'ancienne.
set -eu
cd "$(dirname "$0")"
[ ! -f chiave.p12 ] || { echo "La clé existe déjà."; exit 1; }
[ "$(printf %s "${CHIAVE_APP:-}" | wc -c)" -ge 24 ] || { echo "Le secret CHIAVE_APP manque ou fait moins de 24 caractères."; exit 1; }
OUTILS="$(ls -d "$ANDROID_HOME"/build-tools/36.* | sort -V | tail -1)"
export CHIAVE_APP
keytool -genkeypair -keystore chiave.p12 -storetype PKCS12 -storepass:env CHIAVE_APP -alias tutto -keyalg RSA -keysize 4096 -validity 20000 -dname "CN=Tutto Calcio" \
  -J-Dkeystore.pkcs12.keyPbeIterationCount=600000 -J-Dkeystore.pkcs12.certPbeIterationCount=600000
"$OUTILS/apksigner" rotate --out passaggio --old-signer --ks signature.keystore --ks-pass pass:inter-tv --new-signer --ks chiave.p12 --ks-type PKCS12 --ks-key-alias tutto --ks-pass env:CHIAVE_APP
"$OUTILS/apksigner" lineage --in passaggio --print-certs | grep -iE "signer|SHA-256|rollback"
