#!/bin/sh
# Construit Inter-tv.apk avec les seuls outils du SDK Android. Usage : sh app/build.sh NUMERO_DE_VERSION
set -eu
cd "$(dirname "$0")"
N="${1:-1}"
OUTILS="$(ls -d "$ANDROID_HOME"/build-tools/36.* | sort -V | tail -1)"
JAR="$ANDROID_HOME/platforms/android-36/android.jar"
rm -rf sortie && mkdir -p sortie/classes
cp ../habituels.json assets/habituels.json
"$OUTILS/aapt2" compile --dir res -o sortie/res.zip
"$OUTILS/aapt2" link -o sortie/base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets --version-code "$N" --version-name "1.$N" sortie/res.zip
javac --release 17 -encoding UTF-8 -classpath "$JAR" -d sortie/classes $(find java -name '*.java')
"$OUTILS/d8" --release --min-api 26 --lib "$JAR" --output sortie $(find sortie/classes -name '*.class')
(cd sortie && zip -q base.apk classes.dex)
"$OUTILS/zipalign" -f 4 sortie/base.apk sortie/aligne.apk
"$OUTILS/apksigner" sign --ks signature.keystore --ks-pass pass:inter-tv --out sortie/Inter-tv.apk sortie/aligne.apk
"$OUTILS/apksigner" verify --verbose sortie/Inter-tv.apk | head -4
"$OUTILS/aapt2" dump badging sortie/Inter-tv.apk | head -3
