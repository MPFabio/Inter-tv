package fr.mpfabio.intertv;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.view.View;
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
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager g, int i, android.os.Bundle o) { aggiorna(c.getApplicationContext()); }

    static void aggiorna(Context c) {
        AppWidgetManager g = AppWidgetManager.getInstance(c);
        for (int i : ids(c)) {
            android.os.Bundle o = g.getAppWidgetOptions(i);
            boolean grande = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT) >= 165 && o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) >= 270;
            g.updateAppWidget(i, disegna(c, grande));
        }
    }

    private static RemoteViews disegna(Context c, boolean grande) {
        RemoteViews v = new RemoteViews(c.getPackageName(), id(c, "layout", grande ? "vetrina_grande" : "vetrina"));
        Partite.Partita p = scelta(c);
        int accento = c.getColor(id(c, "color", "accento")), rosso = 0xffff5d6c, grigio = 0xff9aa7c0;
        v.setViewVisibility(id(c, "id", "duello"), p == null ? View.GONE : View.VISIBLE);
        v.setViewVisibility(id(c, "id", "vuoto"), p == null ? View.VISIBLE : View.GONE);
        v.setOnClickPendingIntent(id(c, "id", "vetrina"), Avvisi.apri(c, p == null ? null : p.id));
        if (p != null) {
            v.setTextViewText(id(c, "id", "comp"), p.comp());
            v.setTextViewText(id(c, "id", "giorno"), giorno(p.t));
            for (String q : new String[]{"h", "a"}) {
                JSONObject e = Partite.equipe(c, p, q);
                v.setTextViewText(id(c, "id", "nome_" + q), e.optString("n"));
                v.setImageViewBitmap(id(c, "id", "maglia_" + q), maglia(e, Math.round((grande ? 68 : 44) * c.getResources().getDisplayMetrics().density)));
            }
            boolean prima = !p.viva() && !p.finita();
            v.setTextViewText(id(c, "id", "centro"), !prima ? p.score() : p.rinviata() ? "– –" : p.sicura() ? Avvisi.ora(p.t) : "– –");
            String[] tv = Partite.canale(c, p);
            String sotto = p.viva() ? p.fase() : p.finita() ? "Finita" : p.rinviata() ? "Rinviata" : !p.sicura() ? "Orario da confermare" : tv == null ? "Canale non ancora annunciato" : tv[0];
            v.setTextViewText(id(c, "id", "sotto"), sotto);
            v.setTextColor(id(c, "id", "sotto"), p.viva() ? rosso : prima && tv != null ? accento : grigio);
            v.setViewVisibility(id(c, "id", "conferma"), prima && p.sicura() && tv != null ? View.VISIBLE : View.GONE);
            if (tv != null) { v.setTextViewText(id(c, "id", "conferma"), tv[1]); v.setTextColor(id(c, "id", "conferma"), "Confermato".equals(tv[1]) ? 0xff7be0ae : grigio); }
        }
        return v;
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
        return new SimpleDateFormat("EEE d MMM", Locale.ITALY).format(new Date(t));
    }

    private static int colore(String s) {
        if (s.length() == 4) s = "#" + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
        try { return Color.parseColor(s); } catch (IllegalArgumentException e) { return 0xff56617a; }
    }

    /** Le même maillot que dans l'app : rayures, moitiés, cercles ou uni. */
    private static Bitmap maglia(JSONObject e, int lato) {
        Bitmap b = Bitmap.createBitmap(lato, lato, Bitmap.Config.ARGB_8888);
        Canvas k = new Canvas(b);
        k.scale(lato / 48f, lato / 48f);
        Path f = new Path();
        float[][] punti = {{6, 9}, {1.5f, 19.5f}, {9.5f, 23.5f}, {11, 20.5f}, {11, 44}, {37, 44}, {37, 20.5f}, {38.5f, 23.5f}, {46.5f, 19.5f}, {42, 9}, {32, 4}};
        f.moveTo(16, 4);
        for (float[] p : punti) f.lineTo(p[0], p[1]);
        f.quadTo(24, 11, 16, 4);
        f.close();
        Paint a = new Paint(Paint.ANTI_ALIAS_FLAG), s = new Paint(Paint.ANTI_ALIAS_FLAG);
        a.setColor(colore(e.optString("a")));
        s.setColor(colore(e.optString("b")));
        k.drawPath(f, a);
        k.save();
        k.clipPath(f);
        String m = e.optString("k");
        if ("r".equals(m)) { for (float x : new float[]{14.7f, 22.1f, 29.5f}) k.drawRect(x, 0, x + 3.7f, 48, s); k.drawRect(0, 0, 11, 48, s); k.drawRect(37, 0, 48, 48, s); }
        else if ("m".equals(m)) k.drawRect(24, 0, 48, 48, s);
        else if ("c".equals(m)) for (float y : new float[]{14, 25, 36}) k.drawRect(0, y, 48, y + 5.5f, s);
        else {
            s.setStyle(Paint.Style.STROKE); s.setStrokeWidth(3.5f);
            Path o = new Path();
            o.moveTo(16, 4); o.quadTo(24, 11, 32, 4); o.moveTo(1.5f, 19.5f); o.lineTo(9.5f, 23.5f); o.moveTo(46.5f, 19.5f); o.lineTo(38.5f, 23.5f); o.moveTo(11, 43); o.lineTo(37, 43);
            k.drawPath(o, s);
        }
        k.restore();
        Paint t = new Paint(Paint.ANTI_ALIAS_FLAG);
        t.setStyle(Paint.Style.STROKE); t.setStrokeWidth(1.2f); t.setColor(0x73ffffff);
        k.drawPath(f, t);
        return b;
    }
}
