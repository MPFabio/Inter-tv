package fr.mpfabio.intertv;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInstaller;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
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
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Affiche l'interface (dossier assets) et lui prête le réseau, limité aux sources ci-dessous. */
public class MainActivity extends Activity {
    private static final String HOTE = "appassets.androidplatform.net";
    private static final int TAILLE_MAX = 4_000_000;
    private static final Set<String> SOURCES = new HashSet<>(Arrays.asList(
        "site.api.espn.com", "raw.githubusercontent.com", "github.com",
        "www.fcinternews.it", "www.fcinter1908.it", "www.internews24.com", "www.linterista.it",
        "www.lalaziosiamonoi.it", "www.lazionews24.com", "www.cittaceleste.it", "www.lazionews.eu",
        "www.milannews.it", "www.pianetamilan.it", "www.milannews24.com", "www.spaziomilan.it", "www.youtube.com"));

    private final ExecutorService reseau = Executors.newFixedThreadPool(6);
    private FrameLayout fond;
    private WebView vue;
    private LinearLayout lecteur;
    private WebView page;
    private View pleinEcran;
    private WebChromeClient.CustomViewCallback finPleinEcran;
    private String majEnAttente;
    private BroadcastReceiver suiviMaj;
    private volatile Filtre filtre;
    private volatile String refus = "";
    private volatile String siteOuvert = "";
    private volatile String partita;

    @Override protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        vue = new WebView(this);
        vue.setBackgroundColor(couleurFond());
        vue.setOverScrollMode(View.OVER_SCROLL_NEVER); // tirer la page l'actualise : pas d'effet élastique par-dessus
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
        partita = getIntent().getStringExtra("partita");
        mostraPagine();
        reseau.execute(this::chargerFiltre);
    }

    /** Affiche les pages les plus récentes. Le numéro dans l'adresse évite de reprendre les anciennes en mémoire. */
    private void mostraPagine() {
        vue.loadUrl("https://" + HOTE + "/index.html?v=" + Interfaccia.avvio(this));
        vue.removeCallbacks(controllo);
        vue.postDelayed(controllo, 10_000);
    }
    /** Des pages neuves qui ne démarrent pas : on remet les précédentes, sans attendre. */
    private final Runnable controllo = () -> { if (vue != null && Aggiorna.visibile && Interfaccia.ferma(this)) mostraPagine(); };

    /** Un avis ou le widget a été touché : l'app s'ouvre sur le match. */
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        partita = i.getStringExtra("partita");
        if (partita != null) { fermerPage(); vue.evaluateJavascript("window.__partita&&__partita()", null); }
    }

    @Override public void onRequestPermissionsResult(int n, String[] p, int[] r) {
        super.onRequestPermissionsResult(n, p, r);
        direAvvisi();
    }

    private void direAvvisi() {
        reseau.execute(() -> Motore.giro(getApplicationContext()));
        if (vue != null) vue.evaluateJavascript("window.__avvisi&&__avvisi()", null);
    }

    private int couleurFond() { return getColor(getResources().getIdentifier("noir", "color", getPackageName())); }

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

    /** Liste de blocage : la plus récente entre celle livrée avec l'app et celle téléchargée, renouvelée chaque semaine. */
    private void chargerFiltre() {
        File f = new File(getFilesDir(), "filtri.txt");
        try {
            refus = new String(vider(Interfaccia.apri(this, "rifiuta.js"), 100_000), StandardCharsets.UTF_8);
            String livree = new String(vider(getAssets().open("filtri.txt"), 8_000_000), StandardCharsets.UTF_8), sienne = "";
            if (f.exists()) sienne = new String(vider(new FileInputStream(f), 8_000_000), StandardCharsets.UTF_8);
            filtre = new Filtre(date(sienne).compareTo(date(livree)) > 0 ? sienne : livree);
            if (System.currentTimeMillis() - Math.max(f.lastModified(), getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime) < 7 * 86_400_000L) return;
            String depot = new String(vider(getAssets().open("depot.js"), 1000), StandardCharsets.UTF_8).replaceAll("(?s).*'([\\w./-]+)'.*", "$1");
            byte[] b = octets("https://raw.githubusercontent.com/" + depot + "/main/filtri.txt", 8_000_000);
            String neuve = new String(b, StandardCharsets.UTF_8);
            if (date(neuve).isEmpty() || b.length < 200_000) return;
            File t = new File(getFilesDir(), "filtri.tmp");
            try (OutputStream o = new FileOutputStream(t)) { o.write(b); }
            if (t.renameTo(f)) filtre = new Filtre(neuve);
        } catch (Exception e) { /* la liste déjà chargée reste en place */ }
    }

    private static String date(String liste) { return liste.startsWith("! 20") ? liste.substring(2, 12) : ""; }

    /** Régies et traceurs à ne pas charger, emplacements publicitaires à masquer. */
    private static final class Filtre {
        private final Set<String> domaines = new HashSet<>();
        private final Map<String, List<String>> chemins = new HashMap<>(), parSite = new HashMap<>();
        private final StringBuilder partout = new StringBuilder();

        Filtre(String liste) {
            for (String l : liste.split("\n")) {
                if (l.isEmpty() || l.charAt(0) == '!') continue;
                int d = l.indexOf('#'), c = l.indexOf('/');
                if (d == 0) partout.append(l, 1, l.length()).append("{display:none!important}\n");
                else if (d > 0) ajouter(parSite, l.substring(0, d), l.substring(d + 1));
                else if (c > 0) ajouter(chemins, l.substring(0, c), l.substring(c));
                else domaines.add(l);
            }
        }

        private static void ajouter(Map<String, List<String>> m, String k, String v) {
            List<String> l = m.get(k);
            if (l == null) m.put(k, l = new ArrayList<>());
            l.add(v);
        }

        boolean refuse(Uri u, String site) {
            String h = u.getHost(), p = u.getPath() == null ? "" : u.getPath();
            if (h == null || !site.isEmpty() && (h.equals(site) || h.endsWith("." + site))) return false;
            for (String x = h; x.indexOf('.') > 0; x = x.substring(x.indexOf('.') + 1)) {
                if (domaines.contains(x)) return true;
                List<String> l = chemins.get(x);
                if (l != null) for (String d : l) if (p.startsWith(d)) return true;
            }
            return false;
        }

        String script(String site) {
            StringBuilder s = new StringBuilder(partout).append("[id^=\"taboola-\"],[id^=\"div-gpt-ad\"]{display:none!important}\n");
            List<String> l = parSite.get(site);
            if (l != null) for (String x : l) s.append(x).append("{display:none!important}\n");
            return "(()=>{if(window.__filtro)return;window.__filtro=1;const s=new CSSStyleSheet();s.replaceSync(" + JSONObject.quote(s.toString())
                + ");document.adoptedStyleSheets=[...document.adoptedStyleSheets,s]})()";
        }
    }

    /** Ouvre la page d'un site dans l'app. Cette vue n'a jamais accès au Pont. */
    private void ouvrirPage(String adresse) {
        preparerPage(null);
        page.loadUrl(adresse);
    }

    /** Lecteur officiel YouTube intégré ; les liens qu'il contient partent vers YouTube. */
    private void ouvrirVideo(String id) {
        Uri chez = Uri.parse("https://www.youtube.com/watch?v=" + id);
        preparerPage(chez);
        page.getSettings().setMediaPlaybackRequiresUserGesture(false);
        page.setBackgroundColor(couleurFond());
        page.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View v, CustomViewCallback c) {
                if (pleinEcran != null) { c.onCustomViewHidden(); return; }
                pleinEcran = v;
                finPleinEcran = c;
                v.setBackgroundColor(0xff000000);
                fond.addView(v);
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }
            @Override public void onHideCustomView() { quitterPleinEcran(); }
        });
        String html = "<!DOCTYPE html><meta name=viewport content='width=device-width,initial-scale=1'><style>html,body{margin:0;height:100%;background:#06090f}"
            + "body{display:flex;align-items:center}iframe{border:0;width:100%;aspect-ratio:16/9}</style><iframe src='https://www.youtube-nocookie.com/embed/" + id
            + "?autoplay=1&playsinline=1&rel=0&hl=it' allow='autoplay; encrypted-media; fullscreen; picture-in-picture' allowfullscreen referrerpolicy='strict-origin-when-cross-origin'></iframe>";
        page.loadDataWithBaseURL("https://" + getPackageName() + "/", html, "text/html", "utf-8", null);
    }

    private void quitterPleinEcran() {
        if (pleinEcran == null) return;
        fond.removeView(pleinEcran);
        pleinEcran = null;
        finPleinEcran.onCustomViewHidden();
        finPleinEcran = null;
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
    }

    /** Barre et vue communes. chez : adresse à ouvrir dehors, ou null pour suivre la page affichée. */
    private void preparerPage(final Uri chez) {
        fermerPage();
        lecteur = new LinearLayout(this);
        lecteur.setOrientation(LinearLayout.VERTICAL);
        lecteur.setBackgroundColor(couleurFond());
        lecteur.setClickable(true);
        LinearLayout barre = new LinearLayout(this);
        TextView retour = bouton("‹ Indietro", Gravity.START), titre = bouton(chez == null ? "" : "Video", Gravity.CENTER), navigateur = bouton(chez == null ? "Browser" : "YouTube", Gravity.END);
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
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                Filtre f = filtre;
                if (chez != null || f == null || q.isForMainFrame() || !f.refuse(q.getUrl(), siteOuvert)) return null;
                return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            }
            private void masquer(WebView v) {
                Filtre f = filtre;
                if (chez != null) return;
                if (f != null) v.evaluateJavascript(f.script(siteOuvert), null);
                if (!refus.isEmpty()) v.evaluateJavascript(refus, null);
            }
            @Override public void onPageCommitVisible(WebView v, String u) { masquer(v); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Filtre f = filtre;
                if (chez == null && f != null && f.refuse(q.getUrl(), siteOuvert)) return true;
                if (chez != null && q.isForMainFrame()) { dehors(q.getUrl()); return true; }
                return !"https".equals(q.getUrl().getScheme());
            }
            @Override public void onPageStarted(WebView v, String u, Bitmap i) {
                if (chez != null) return;
                String h = Uri.parse(u).getHost();
                siteOuvert = h == null ? "" : h.replaceFirst("^(www|m)\\.", "");
                titre.setText(siteOuvert.isEmpty() ? "" : siteOuvert + " …");
                masquer(v);
            }
            @Override public void onPageFinished(WebView v, String u) {
                masquer(v);
                titre.setText(titre.getText().toString().replace(" …", ""));
                CookieManager.getInstance().flush();
            }
        });
        retour.setOnClickListener(v -> fermerPage());
        navigateur.setOnClickListener(v -> { if (chez != null) { dehors(chez); fermerPage(); } else if (page != null && page.getUrl() != null) dehors(Uri.parse(page.getUrl())); });
        lecteur.addView(barre);
        lecteur.addView(page, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1));
        fond.addView(lecteur);
    }

    private void fermerPage() {
        quitterPleinEcran();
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
            : chemin.endsWith(".css") ? "text/css" : chemin.endsWith(".json") ? "application/json" : chemin.endsWith(".webp") ? "image/webp" : "font/woff2";
        try {
            WebResourceResponse r = new WebResourceResponse(type, type.startsWith("font") || type.startsWith("image") ? null : "utf-8", Interfaccia.apri(this, chemin.substring(1)));
            r.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control", "no-store"));
            return r;
        } catch (IOException e) {
            WebResourceResponse rien = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            rien.setStatusCodeAndReasonPhrase(404, "Absent");
            return rien;
        }
    }

    private void direMaj(String etat) { runOnUiThread(() -> { if (vue != null) vue.evaluateJavascript("__maj('" + etat + "')", null); }); }

    /** Télécharge la dernière version et la confie à l'installateur d'Android, sans passer par le dossier Téléchargements. */
    private void mettreAJour(final String adresse) {
        if (!getPackageManager().canRequestPackageInstalls()) {
            majEnAttente = adresse;
            direMaj("permesso");
            startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
            return;
        }
        majEnAttente = null;
        direMaj("scarico");
        reseau.execute(() -> {
            try { installer(octets(adresse, 40_000_000)); } catch (Exception e) { direMaj("errore"); }
        });
    }

    private void installer(byte[] apk) throws IOException {
        String action = getPackageName() + ".MAJ";
        runOnUiThread(() -> suivreMaj(action));
        direMaj("installo");
        Aggiorna.riaprire(this);
        Aggiorna.installa(this, apk, PendingIntent.getBroadcast(this, 8, new Intent(action).setPackage(getPackageName()), Aggiorna.mutabile()).getIntentSender());
    }

    private void suivreMaj(String action) {
        if (suiviMaj != null) return;
        suiviMaj = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                int etat = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (etat == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent demande = i.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (demande != null) startActivity(demande);
                } else if (etat == PackageInstaller.STATUS_FAILURE_ABORTED) direMaj("annullato");
                else if (etat != PackageInstaller.STATUS_SUCCESS) direMaj("errore");
            }
        };
        IntentFilter f = new IntentFilter(action);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(suiviMaj, f, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(suiviMaj, f);
    }

    private final class Pont {
        @JavascriptInterface public void mettreAJour(String depot, String apk) {
            if (depot == null || apk == null || !depot.matches("MPFabio/[\\w.-]+") || !apk.matches("[\\w-]+\\.apk")) return;
            final String u = Aggiorna.indirizzo(depot, apk);
            runOnUiThread(() -> MainActivity.this.mettreAJour(u));
        }
        @JavascriptInterface public void lire(final int id, final String adresse) {
            reseau.execute(() -> {
                String corps = null;
                try { corps = telecharger(adresse); } catch (Exception e) { /* source injoignable : l'interface l'indique */ }
                final String js = "__recu(" + id + "," + (corps == null ? "null" : JSONObject.quote(corps)) + ")";
                runOnUiThread(() -> { if (vue != null) vue.evaluateJavascript(js, null); });
            });
        }
        /** La page du lecteur intégré, demandée comme le fait notre lecteur : elle dit si la vidéo se lit là où se trouve le téléphone. */
        @JavascriptInterface public void lettore(final int id, final String video) {
            if (video == null || !video.matches("[\\w-]{11}")) return;
            reseau.execute(() -> {
                String stato = "";
                try {
                    String h = new String(octets("https://www.youtube-nocookie.com/embed/" + video, TAILLE_MAX, "https://" + getPackageName() + "/"), StandardCharsets.UTF_8);
                    java.util.regex.Matcher m = java.util.regex.Pattern.compile("previewPlayabilityStatus\\W+status\\W+(\\w+)").matcher(h);
                    if (m.find()) stato = m.group(1);
                } catch (Exception e) { /* sans réponse, on ne sait pas */ }
                final String js = "__recu(" + id + "," + JSONObject.quote(stato) + ")";
                runOnUiThread(() -> { if (vue != null) vue.evaluateJavascript(js, null); });
            });
        }
        @JavascriptInterface public void ouvrir(final String adresse) {
            if (adresse != null && adresse.startsWith("https://")) runOnUiThread(() -> ouvrirPage(adresse));
        }
        @JavascriptInterface public void video(final String id) {
            if (id != null && id.matches("[\\w-]{11}")) runOnUiThread(() -> ouvrirVideo(id));
        }
        /** Ce que l'app sait et dont les avis ont besoin : pays, chaînes habituelles, noms et maillots des équipes. */
        @JavascriptInterface public void salva(String json) {
            reseau.execute(() -> {
                if (Partite.sauver(getApplicationContext(), json) || Partite.vecchie(getApplicationContext(), 30 * 60_000L)) Partite.ricarica(getApplicationContext());
                Motore.giro(getApplicationContext());
            });
        }
        @JavascriptInterface public String avvisi() { return Avvisi.stato(MainActivity.this).toString(); }
        @JavascriptInterface public void imposta(String json) {
            Avvisi.impostare(MainActivity.this, json);
            runOnUiThread(() -> {
                if (!Avvisi.regole(MainActivity.this).getBoolean("on", false) || Avvisi.permis(MainActivity.this)) { direAvvisi(); return; }
                boolean gia = Avvisi.regole(MainActivity.this).getBoolean("chiesto", false);
                if (Build.VERSION.SDK_INT >= 33 && (!gia || shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS"))) {
                    Avvisi.regole(MainActivity.this).edit().putBoolean("chiesto", true).apply();
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
                } else ouvrirReglage(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
            });
        }
        @JavascriptInterface public void batteria() {
            runOnUiThread(() -> ouvrirReglage(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))));
        }
        @JavascriptInterface public void widget() { runOnUiThread(() -> Vetrina.proposer(MainActivity.this)); }
        @JavascriptInterface public void prova() { Avvisi.prova(getApplicationContext()); }
        /** Match à ouvrir au démarrage, demandé par un avis ou par le widget. */
        @JavascriptInterface public String partita() { String p = partita; partita = null; return p == null ? "" : p; }
        @JavascriptInterface public int version() { return Interfaccia.versione(MainActivity.this); }
        @JavascriptInterface public int livello() { return Interfaccia.LIVELLO; }
        /** Les pages se sont affichées jusqu'au bout : cette version est bonne. */
        @JavascriptInterface public void avviata() { Interfaccia.avviata(getApplicationContext()); }
        /** Télécharge les nouvelles pages, puis le dit à l'interface. */
        @JavascriptInterface public void prendiPagine() {
            reseau.execute(() -> { if (Interfaccia.cerca(getApplicationContext())) runOnUiThread(() -> { if (vue != null) vue.evaluateJavascript("window.__pagine&&__pagine()", null); }); });
        }
        @JavascriptInterface public void mostraPagine() { runOnUiThread(() -> { if (vue != null && page == null) MainActivity.this.mostraPagine(); }); }
        /** Les mises à jour s'installent-elles seules sur ce téléphone ? */
        @JavascriptInterface public boolean daSola() { return Aggiorna.daSola(MainActivity.this); }
    }

    private void ouvrirReglage(Intent i) { try { startActivity(i); } catch (ActivityNotFoundException e) { /* réglage absent de ce téléphone */ } }

    private static String telecharger(String adresse) throws IOException {
        URL u = new URL(adresse);
        if (!"https".equals(u.getProtocol()) || !SOURCES.contains(u.getHost())) throw new IOException("source non prévue");
        return new String(octets(adresse, TAILLE_MAX), StandardCharsets.UTF_8);
    }

    static byte[] octets(String adresse, int max) throws IOException { return octets(adresse, max, null); }

    static byte[] octets(String adresse, int max, String origine) throws IOException {
        URL u = new URL(adresse);
        HttpURLConnection c = (HttpURLConnection) u.openConnection();
        try {
            c.setConnectTimeout(12000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            c.setRequestProperty("User-Agent", "inter-tv/1.0 (usage personnel)");
            if (origine != null) c.setRequestProperty("Referer", origine);
            if (c.getResponseCode() != 200) throw new IOException("code " + c.getResponseCode());
            return vider(c.getInputStream(), max);
        } finally { c.disconnect(); }
    }

    private static byte[] vider(InputStream source, int max) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (InputStream e = source) {
            byte[] t = new byte[16384];
            for (int n; (n = e.read(t)) > 0; ) {
                b.write(t, 0, n);
                if (b.size() > max) throw new IOException("réponse trop lourde");
            }
        }
        return b.toByteArray();
    }

    @Override public void onBackPressed() {
        if (pleinEcran != null) { quitterPleinEcran(); return; }
        if (page != null) { if (page.canGoBack()) page.goBack(); else fermerPage(); return; }
        vue.evaluateJavascript("window.retour&&retour()", r -> { if (!"true".equals(r)) finish(); });
    }
    @Override protected void onStart() { super.onStart(); Aggiorna.visibile = true; Avvisi.riaperta(this); if (page == null && Interfaccia.inAttesa(this)) mostraPagine(); }
    @Override protected void onStop() { super.onStop(); Aggiorna.visibile = false; Aggiorna.traPoco(getApplicationContext()); }
    @Override protected void onPause() { super.onPause(); vue.onPause(); if (page != null) page.onPause(); }
    @Override protected void onResume() { super.onResume(); vue.onResume(); vue.evaluateJavascript("window.__avvisi&&__avvisi()", null); if (page != null) page.onResume(); if (majEnAttente != null && getPackageManager().canRequestPackageInstalls()) mettreAJour(majEnAttente); }
    @Override protected void onDestroy() { reseau.shutdownNow(); if (suiviMaj != null) unregisterReceiver(suiviMaj); fermerPage(); vue.removeCallbacks(controllo); vue.destroy(); vue = null; super.onDestroy(); }
}
