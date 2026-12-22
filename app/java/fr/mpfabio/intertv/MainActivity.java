package fr.mpfabio.intertv;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Affiche l'interface (dossier assets) et lui prête le réseau, limité aux sources ci-dessous. */
public class MainActivity extends Activity {
    private static final String HOTE = "appassets.androidplatform.net";
    private static final int TAILLE_MAX = 4_000_000;
    private static final Set<String> SOURCES = new HashSet<>(Arrays.asList(
        "site.api.espn.com", "raw.githubusercontent.com", "api.github.com",
        "www.fcinternews.it", "www.fcinter1908.it", "www.internews24.com", "www.spaziointer.it",
        "www.passioneinter.com", "www.linterista.it", "www.tuttosport.com", "www.corrieredellosport.it"));

    private final ExecutorService reseau = Executors.newFixedThreadPool(6);
    private WebView vue;

    @Override protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        vue = new WebView(this);
        vue.setBackgroundColor(0xff05070d);
        WebSettings r = vue.getSettings();
        r.setJavaScriptEnabled(true);
        r.setDomStorageEnabled(true);
        r.setAllowFileAccess(false);
        r.setAllowContentAccess(false);
        r.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        vue.addJavascriptInterface(new Pont(), "Pont");
        vue.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl();
                return HOTE.equals(u.getHost()) ? fichier(u.getPath()) : null;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl();
                if (HOTE.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* pas de navigateur */ }
                }
                return true;
            }
        });
        setContentView(vue);
        vue.loadUrl("https://" + HOTE + "/index.html");
    }

    private WebResourceResponse fichier(String chemin) {
        String type = chemin.endsWith(".html") ? "text/html" : chemin.endsWith(".js") ? "text/javascript"
            : chemin.endsWith(".css") ? "text/css" : chemin.endsWith(".json") ? "application/json" : "font/woff2";
        try {
            return new WebResourceResponse(type, type.startsWith("font") ? null : "utf-8", getAssets().open(chemin.substring(1)));
        } catch (IOException e) {
            WebResourceResponse rien = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            rien.setStatusCodeAndReasonPhrase(404, "Absent");
            return rien;
        }
    }

    private final class Pont {
        @JavascriptInterface public void lire(final int id, final String adresse) {
            reseau.execute(() -> {
                String corps = null;
                try { corps = telecharger(adresse); } catch (Exception e) { /* source injoignable : l'interface l'indique */ }
                final String js = "__recu(" + id + "," + (corps == null ? "null" : JSONObject.quote(corps)) + ")";
                runOnUiThread(() -> { if (vue != null) vue.evaluateJavascript(js, null); });
            });
        }
        @JavascriptInterface public int version() {
            try { return (int) getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode(); }
            catch (Exception | NoSuchMethodError e) { return 0; }
        }
    }

    private static String telecharger(String adresse) throws IOException {
        URL u = new URL(adresse);
        if (!"https".equals(u.getProtocol()) || !SOURCES.contains(u.getHost())) throw new IOException("source non prévue");
        HttpURLConnection c = (HttpURLConnection) u.openConnection();
        try {
            c.setConnectTimeout(12000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            c.setRequestProperty("User-Agent", "inter-tv/1.0 (usage personnel)");
            if (c.getResponseCode() != 200) throw new IOException("code " + c.getResponseCode());
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            try (InputStream e = c.getInputStream()) {
                byte[] t = new byte[16384];
                for (int n; (n = e.read(t)) > 0; ) {
                    b.write(t, 0, n);
                    if (b.size() > TAILLE_MAX) throw new IOException("réponse trop lourde");
                }
            }
            return new String(b.toByteArray(), StandardCharsets.UTF_8);
        } finally { c.disconnect(); }
    }

    @Override public void onBackPressed() {
        vue.evaluateJavascript("window.retour&&retour()", r -> { if (!"true".equals(r)) finish(); });
    }
    @Override protected void onPause() { super.onPause(); vue.onPause(); }
    @Override protected void onResume() { super.onResume(); vue.onResume(); }
    @Override protected void onDestroy() { reseau.shutdownNow(); vue.destroy(); vue = null; super.onDestroy(); }
}
