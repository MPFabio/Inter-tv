package fr.mpfabio.intertv;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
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
        "www.fcinternews.it", "www.fcinter1908.it", "www.internews24.com", "www.gazzetta.it", "www.linterista.it", "www.tuttosport.com", "www.corrieredellosport.it"));

    private final ExecutorService reseau = Executors.newFixedThreadPool(6);
    private FrameLayout fond;
    private WebView vue;
    private LinearLayout lecteur;
    private WebView page;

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
            /** Android peut couper le moteur d'affichage pour libérer de la mémoire : on repart au lieu de se fermer. */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl();
                if (HOTE.equals(u.getHost())) return false;
                dehors(u);
                return true;
            }
        });
        fond = new FrameLayout(this);
        fond.addView(vue);
        setContentView(fond);
        vue.loadUrl("https://" + HOTE + "/index.html");
    }

    private void dehors(Uri u) {
        if (!"https".equals(u.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* pas de navigateur */ }
    }

    private TextView bouton(String texte, int cote) {
        TextView t = new TextView(this);
        int m = Math.round(16 * getResources().getDisplayMetrics().density);
        t.setText(texte);
        t.setTextSize(16);
        t.setTextColor(0xff5aaaff);
        t.setPadding(m, m * 3 / 4, m, m * 3 / 4);
        t.setGravity(cote | Gravity.CENTER_VERTICAL);
        return t;
    }

    /** Ouvre la page d'un site dans l'app. Cette vue n'a jamais accès au Pont. */
    private void ouvrirPage(String adresse) {
        fermerPage();
        lecteur = new LinearLayout(this);
        lecteur.setOrientation(LinearLayout.VERTICAL);
        lecteur.setBackgroundColor(0xff05070d);
        lecteur.setClickable(true);
        LinearLayout barre = new LinearLayout(this);
        TextView retour = bouton("‹ Indietro", Gravity.START), titre = bouton("", Gravity.CENTER), navigateur = bouton("Browser", Gravity.END);
        titre.setTextColor(0xff9aa7c0);
        titre.setSingleLine(true);
        barre.addView(retour);
        barre.addView(titre, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, 1));
        barre.addView(navigateur);
        page = new WebView(this);
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowFileAccess(false);
        page.getSettings().setAllowContentAccess(false);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !"https".equals(q.getUrl().getScheme()); }
            @Override public void onPageStarted(WebView v, String u, Bitmap i) {
                String h = Uri.parse(u).getHost();
                titre.setText(h == null ? "" : h.replaceFirst("^www\\.", "") + " …");
            }
            @Override public void onPageFinished(WebView v, String u) {
                titre.setText(titre.getText().toString().replace(" …", ""));
                CookieManager.getInstance().flush();
            }
        });
        retour.setOnClickListener(v -> fermerPage());
        navigateur.setOnClickListener(v -> { if (page != null && page.getUrl() != null) dehors(Uri.parse(page.getUrl())); });
        lecteur.addView(barre);
        lecteur.addView(page, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1));
        fond.addView(lecteur);
        page.loadUrl(adresse);
    }

    private void fermerPage() {
        if (lecteur == null) return;
        fond.removeView(lecteur);
        lecteur.removeAllViews();
        page.destroy();
        CookieManager.getInstance().flush(); // garde les choix faits sur les sites (cookies refusés ou acceptés)
        page = null;
        lecteur = null;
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
        @JavascriptInterface public void ouvrir(final String adresse) {
            if (adresse != null && adresse.startsWith("https://")) runOnUiThread(() -> ouvrirPage(adresse));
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
        if (page != null) { if (page.canGoBack()) page.goBack(); else fermerPage(); return; }
        vue.evaluateJavascript("window.retour&&retour()", r -> { if (!"true".equals(r)) finish(); });
    }
    @Override protected void onPause() { super.onPause(); vue.onPause(); if (page != null) page.onPause(); }
    @Override protected void onResume() { super.onResume(); vue.onResume(); if (page != null) page.onResume(); }
    @Override protected void onDestroy() { reseau.shutdownNow(); fermerPage(); vue.destroy(); vue = null; super.onDestroy(); }
}
