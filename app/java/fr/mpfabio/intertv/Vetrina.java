package fr.mpfabio.intertv;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Bundle;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.json.JSONObject;

/** Widget : le match en cours, celui qui vient de finir, ou le prochain avec son heure et sa chaîne. */
public final class Vetrina extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager g, int[] ids) {
        final Context app = c.getApplicationContext();
        final PendingResult fine = goAsync();
        new Thread(() -> {
            try { aggiorna(app); if (Partite.vecchie(app, 30 * 60_000L)) Partite.ricarica(app); Motore.giro(app); }
            catch (RuntimeException e) { android.util.Log.w("Tutto", "widget", e); }
            finally { fine.finish(); }
        }).start();
    }

    private static int[] ids(Context c) { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, Vetrina.class)); }
    static boolean presente(Context c) { return ids(c).length > 0; }
    static boolean possible(Context c) { return AppWidgetManager.getInstance(c).isRequestPinAppWidgetSupported(); }
    static void proposer(Context c) { if (possible(c)) AppWidgetManager.getInstance(c).requestPinAppWidget(new ComponentName(c, Vetrina.class), null, null); }

    private static int id(Context c, String tipo, String nome) { return c.getResources().getIdentifier(nome, tipo, c.getPackageName()); }

    /** Le widget a changé de taille. */
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager g, int i, Bundle o) { aggiorna(c.getApplicationContext()); }

    static void aggiorna(Context c) {
        AppWidgetManager g = AppWidgetManager.getInstance(c);
        for (int i : ids(c)) g.updateAppWidget(i, fermo(c, new Misura(c, g.getAppWidgetOptions(i))));
    }

    /** Taille du widget tenu debout, en pixels ; à défaut, celle d'un 4 × 2. */
    private static final class Misura {
        final int w, h;
        final float d, raggio;
        Misura(Context c, Bundle o) {
            int l = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), a = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            if (l < 100 || a < 60) { l = 340; a = 150; }
            float x = c.getResources().getDisplayMetrics().density;
            x = Math.min(x, Math.min(1080f / l, 1080f / a));
            d = x; w = Math.round(l * x); h = Math.round(a * x);
            float r = 22;
            if (Build.VERSION.SDK_INT >= 31) r = Math.max(r, c.getResources().getDimension(android.R.dimen.system_app_widget_background_radius) / c.getResources().getDisplayMetrics().density);
            raggio = Math.min(r, 32) * x;
        }
    }

    private static RemoteViews base(Context c, Partite.Partita p, String nome) {
        RemoteViews v = new RemoteViews(c.getPackageName(), id(c, "layout", nome));
        v.setOnClickPendingIntent(id(c, "id", "vetrina"), Avvisi.apri(c, p == null ? null : p.id));
        return v;
    }

    private static RemoteViews fermo(Context c, Misura m) {
        Partite.Partita p = scelta(c);
        RemoteViews v = base(c, p, "vetrina");
        int q = id(c, "id", "quadro");
        if (p == null) {
            String s = Partite.testo(c, "vuoto");
            v.setImageViewBitmap(q, Quadro.vuoto(c, s, m.w, m.h, m.d, m.raggio));
            v.setContentDescription(q, s);
            return v;
        }
        Quadro.Dati x = dati(c, p);
        v.setImageViewBitmap(q, Quadro.affiche(c, x, m.w, m.h, m.d, m.raggio));
        v.setContentDescription(q, x.comp + ", " + x.nomi[0] + " " + x.centro + " " + x.nomi[1] + ", " + x.destra + ", " + x.targa);
        return v;
    }

    static Quadro.Dati dati(Context c, Partite.Partita p) {
        Quadro.Dati x = new Quadro.Dati();
        x.comp = p.comp();
        for (int i = 0; i < 2; i++) {
            String q = i == 0 ? "h" : "a";
            JSONObject m = Partite.equipe(c, p, q), f = Partite.equipe(c, p, q, true);
            x.nomi[i] = m.optString("n");
            x.maglie[i] = tinta(m); x.fondo[i] = tinta(f);
            if (Partite.testo(c, "club_id").equals(p.squadra(q))) x.noi = i;
        }
        boolean prima = !p.viva() && !p.finita();
        x.centro = !prima ? p.score().replace(" ", "") : p.sicura() ? Avvisi.ora(p.t) : "VS";
        if (p.viva()) {
            String u = Avvisi.ultimoGol(p);
            x.destra = p.o.has("hp") && p.o.has("ap") ? "Rigori " + p.o.optString("hp") + "–" + p.o.optString("ap") : u.isEmpty() ? "In diretta" : u;
            x.targa = p.fase().isEmpty() ? "In corso" : p.fase(); x.colore = Quadro.ROSSO;
        } else if (p.finita()) {
            x.destra = p.o.has("hp") && p.o.has("ap") ? p.o.optString("hp") + "–" + p.o.optString("ap") + " ai rigori" : giorno(p.t);
            x.targa = "Finita";
        } else {
            String[] tv = Partite.canale(c, p);
            x.destra = p.rinviata() ? "Rinviata" : p.sicura() ? giorno(p.t) : giorno(p.t) + ", orario da confermare";
            // Contour seul : la chaîne habituelle, pas encore annoncée pour ce match.
            if (tv != null && !p.rinviata()) { x.targa = tv[0].split(", ")[0]; x.piena = "Confermato".equals(tv[1]); }
        }
        return x;
    }
    private static String[] tinta(JSONObject e) { return new String[]{e.optString("a", "#56617a"), e.optString("b", "#ffffff"), e.optString("k", "u")}; }

    /** Joue une scène sur le widget pendant quelques secondes, puis remet l'affiche à jour. À appeler hors de l'interface. */
    static void scena(Context c, Partite.Partita p, String[] tinta, boolean nostra, String titolo, String sinistra, String destra, int simbolo) {
        if (!presente(c)) return;
        try {
            AppWidgetManager g = AppWidgetManager.getInstance(c);
            for (int i : ids(c)) {
                Misura m = new Misura(c, g.getAppWidgetOptions(i));
                // Assez petit pour que toutes les images tiennent dans la mémoire accordée à un widget.
                float z = Math.min(1, (float) Math.sqrt(8_000_000.0 / Vignetta.SCENA / 4 / m.w / m.h));
                int w = Math.round(m.w * z), h = Math.round(m.h * z);
                RemoteViews v = base(c, p, "vetrina_scena");
                Bitmap[] f = new Bitmap[Vignetta.SCENA];
                for (int n = 0; n < f.length; n++) { final int k = n; f[n] = Quadro.cornice(w, h, m.d * z, m.raggio * z, q -> Vignetta.scena(c, q, w, h, k, tinta, nostra, Vignetta.su(titolo), Vignetta.su(sinistra), Vignetta.su(destra), simbolo)); }
                // Le mouvement, puis la tenue : les deux dernières images alternent.
                for (int n = 0; n < Vignetta.MOSSE + 50; n++) {
                    RemoteViews u = new RemoteViews(c.getPackageName(), id(c, "layout", "vetrina_posa"));
                    u.setImageViewBitmap(id(c, "id", "quadro"), f[n < Vignetta.MOSSE ? n : Vignetta.MOSSE + (n - Vignetta.MOSSE) / 3 % 2]);
                    v.addView(id(c, "id", "film"), u);
                }
                g.updateAppWidget(i, v);
            }
            Thread.sleep(5200);
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        catch (RuntimeException | OutOfMemoryError e) { android.util.Log.w("Tutto", "scena", e); }
        aggiorna(c);
    }

    private static Partite.Partita scelta(Context c) {
        List<Partite.Partita> l = Partite.tutte(c);
        long ora = System.currentTimeMillis();
        Partite.Partita viva = Motore.inCorso(c);
        if (viva != null) return viva;
        for (Partite.Partita p : l) if (p.finita() && ora < p.t + 12 * 3_600_000L) return p;
        for (Partite.Partita p : l) if (!p.finita() && !p.rinviata() && p.t > ora) return p;
        return null;
    }

    private static String giorno(long t) {
        Calendar a = Calendar.getInstance(), b = Calendar.getInstance();
        b.setTimeInMillis(t);
        for (Calendar k : new Calendar[]{a, b}) { k.set(Calendar.HOUR_OF_DAY, 12); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0); }
        long g = Math.round((b.getTimeInMillis() - a.getTimeInMillis()) / 86_400_000.0);
        if (g == 0) return "Oggi";
        if (g == 1) return "Domani";
        if (g == -1) return "Ieri";
        String s = new SimpleDateFormat("EEE d MMM", Locale.ITALY).format(new Date(t));
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}
