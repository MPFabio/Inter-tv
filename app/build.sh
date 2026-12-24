#!/bin/sh
# Construit une app par dossier de clubs/, avec les seuls outils du SDK Android. Usage : sh app/build.sh NUMERO_DE_VERSION
set -eu
cd "$(dirname "$0")"
N="${1:-1}"
OUTILS="$(ls -d "$ANDROID_HOME"/build-tools/36.* | sort -V | tail -1)"
JAR="$ANDROID_HOME/platforms/android-36/android.jar"
rm -rf sortie && mkdir -p sortie/classes
javac --release 17 -encoding UTF-8 -classpath "$JAR" -d sortie/classes $(find java -name '*.java')
"$OUTILS/d8" --release --min-api 26 --lib "$JAR" --output sortie $(find sortie/classes -name '*.class')
DEPOT="${GITHUB_REPOSITORY:-MPFabio/tutto-calcio}"
mkdir -p sortie/res && cp -r res/. sortie/res/ && sed -i "s#MPFabio/tutto-calcio#$DEPOT#" sortie/res/values/testi.xml
for CLUB in inter lazio milan; do
  T="sortie/$CLUB"; mkdir -p "$T"
  cp -r assets "$T/assets"; cp "clubs/$CLUB/club.js" "clubs/$CLUB/theme.css" "clubs/$CLUB/medaglia.webp" "clubs/$CLUB/domande.json" ../habituels.json ../filtri.txt "$T/assets/"
  echo "const NOM_DEPOT='$DEPOT';" > "$T/assets/depot.js"
  sed "s/PAQUET/fr.mpfabio.${CLUB}tv/" AndroidManifest.xml > "$T/AndroidManifest.xml"
  "$OUTILS/aapt2" compile --dir sortie/res -o "$T/commun.zip"
  "$OUTILS/aapt2" compile --dir "clubs/$CLUB/res" -o "$T/club.zip"
  "$OUTILS/aapt2" link -o "$T/base.apk" -I "$JAR" --manifest "$T/AndroidManifest.xml" -A "$T/assets" --version-code "$N" --version-name "1.$N" "$T/commun.zip" "$T/club.zip"
  (cd sortie && zip -q "$CLUB/base.apk" classes.dex)
  "$OUTILS/zipalign" -f 4 "$T/base.apk" "$T/aligne.apk"
  APK="sortie/Tutto-$(echo "$CLUB" | cut -c1 | tr a-z A-Z)$(echo "$CLUB" | cut -c2-).apk"
  # Nouvelle clé, chiffrée par le secret CHIAVE_APP. `passaggio` prouve à Android qu'elle remplace l'ancienne :
  # l'app se met à jour sans désinstaller, puis refuse tout ce qui n'est signé que par l'ancienne (Android 9 et plus).
  if [ -f chiave.p12 ]; then
    : "${CHIAVE_APP:?Le secret CHIAVE_APP manque : sans lui, les apps installées refuseraient la mise à jour.}"
    "$OUTILS/apksigner" sign --ks signature.keystore --ks-pass pass:inter-tv --next-signer --ks chiave.p12 --ks-type PKCS12 --ks-key-alias tutto --ks-pass env:CHIAVE_APP \
      --lineage passaggio --rotation-min-sdk-version 28 --out "$APK" "$T/aligne.apk"
  else "$OUTILS/apksigner" sign --ks signature.keystore --ks-pass pass:inter-tv --out "$APK" "$T/aligne.apk"; fi
  "$OUTILS/apksigner" verify --verbose "$APK" | head -1
  "$OUTILS/aapt2" dump badging "$APK" | head -1
  # Les pages seules, pour les renouveler sans réinstaller l'app.
  NOM="$(basename "$APK" .apk | sed 's/Tutto-//')"
  (cd "$T/assets" && zip -qX "../../Pagine-$NOM.zip" $(ls | grep -v filtri.txt))
  IMPRONTE="${IMPRONTE:+$IMPRONTE,}\"$NOM\":\"$(sha256sum "sortie/Pagine-$NOM.zip" | cut -d' ' -f1)\""
done
LIVELLO="$(sed -n 's/.*int LIVELLO = \([0-9]*\);.*/\1/p' java/fr/mpfabio/intertv/Interfaccia.java)"
echo "{\"version\":$N,\"livello\":$LIVELLO,\"impronte\":{$IMPRONTE}}" > sortie/version.json
