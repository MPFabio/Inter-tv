package fr.mpfabio.intertv;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.PowerManager;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Réglages des avis et rédaction de chacun d'eux. */
final class Avvisi {
    static final int DIRETTA = 1;
    private static final String[] VOCI = {"prima", "formazioni", "gol", "finale", "gioco"};

    private Avvisi() { }

    static SharedPreferences regole(Context c) { return c.getSharedPreferences("avvisi", Context.MODE_PRIVATE); }
    static boolean vuole(Context c, String voce) { return regole(c).getBoolean("on", false) && regole(c).getBoolean(voce, true) && permis(c); }
    static long anticipo(Context c) { return regole(c).getInt("anticipo", 60) * 60_000L; }
    static boolean permis(Context c) { return gestore(c).areNotificationsEnabled(); }
    private static NotificationManager gestore(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    static JSONObject stato(Context c) {
        SharedPreferences r = regole(c);
        JSONObject o = new JSONObject();
        try {
            o.put("on", r.getBoolean("on", false)).put("anticipo", r.getInt("anticipo", 60)).put("permesso", permis(c))
                .put("batteria", ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(c.getPackageName())).put("widget", Vetrina.possible(c));
            for (String v : VOCI) o.put(v, r.getBoolean(v, true));
        } catch (JSONException e) { /* impossible */ }
        return o;
    }

    static void impostare(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            SharedPreferences.Editor e = regole(c).edit();
            if (o.has("on")) e.putBoolean("on", o.getBoolean("on"));
            if (o.has("anticipo")) e.putInt("anticipo", Math.max(5, Math.min(1440, o.getInt("anticipo"))));
            for (String v : VOCI) if (o.has(v)) e.putBoolean(v, o.getBoolean(v));
            e.commit();
        } catch (JSONException e) { /* réglage illisible : rien ne change */ }
    }

    // --- ce qui a déjà été envoyé, par match ---
    static boolean fatto(Context c, String k) { return regole(c).getStringSet("fatti", new HashSet<>()).contains(k); }
    static void segna(Context c, String k) {
        Set<String> s = new HashSet<>(regole(c).getStringSet("fatti", new HashSet<>()));
        if (s.size() > 60) s.clear();
        s.add(k);
        regole(c).edit().putStringSet("fatti", s).commit();
    }

    // --- rédaction ---
    private static void canali(Context c) {
        NotificationManager g = gestore(c);
        g.createNotificationChannel(new NotificationChannel("gol", "Gol e cartellini rossi", NotificationManager.IMPORTANCE_HIGH));
        g.createNotificationChannel(new NotificationChannel("partite", "Prima della partita, formazioni e risultato", NotificationManager.IMPORTANCE_DEFAULT));
        NotificationChannel d = new NotificationChannel("diretta", "Punteggio in diretta", NotificationManager.IMPORTANCE_LOW);
        d.setShowBadge(false);
        g.createNotificationChannel(d);
        g.createNotificationChannel(new NotificationChannel("gioco", "Chi è?, la sfida del giorno", NotificationManager.IMPORTANCE_DEFAULT));
        g.deleteNotificationChannel("app");
    }

    static PendingIntent apri(Context c, String partita) {
        Intent i = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("partita", partita);
        return PendingIntent.getActivity(c, partita == null ? 0 : partita.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static Notification.Builder base(Context c, String canale, String partita, String titolo, String testo) {
        canali(c);
        return new Notification.Builder(c, canale).setSmallIcon(c.getResources().getIdentifier("ic_avviso", "drawable", c.getPackageName()))
            .setColor(c.getColor(c.getResources().getIdentifier("club", "color", c.getPackageName()))).setContentTitle(titolo).setContentText(testo)
            .setStyle(new Notification.BigTextStyle().bigText(testo)).setContentIntent(apri(c, partita)).setAutoCancel(true).setOnlyAlertOnce(true);
    }

    /** Chaque avis forme son propre groupe : Android ne les empile pas et montre le dessin en grand. */
    private static void inviare(Context c, String tag, Notification.Builder b) { if (permis(c)) gestore(c).notify(tag, 2, b.setGroup(tag).build()); }

    /** Ajoute le dessin : la petite image à droite du texte, la grande quand l'avis est déplié. */
    private static Notification.Builder disegna(Context c, Notification.Builder b, String[] tinta, boolean noi, String titolo, String sinistra, String destra, int simbolo, String testo) {
        android.graphics.Bitmap g = Vignetta.grande(c, tinta, noi, Vignetta.su(titolo), Vignetta.su(sinistra), Vignetta.su(destra), simbolo), p = Vignetta.piccola(c, tinta, noi, simbolo);
        if (p != null) b.setLargeIcon(p);
        android.graphics.Bitmap s = Vignetta.striscia(c, tinta, noi, Vignetta.su(titolo), Vignetta.su(sinistra), Vignetta.su(destra), simbolo);
        if (s != null) {
            android.widget.RemoteViews v = new android.widget.RemoteViews(c.getPackageName(), c.getResources().getIdentifier("striscia", "layout", c.getPackageName()));
            int id = c.getResources().getIdentifier("striscia", "id", c.getPackageName());
            v.setImageViewBitmap(id, s);
            v.setContentDescription(id, titolo + " " + sinistra + ", " + destra);
            b.setCustomHeadsUpContentView(v);
        }
        return g == null ? b : b.setStyle(new Notification.BigPictureStyle().bigPicture(g).bigLargeIcon((android.graphics.Bitmap) null).setSummaryText(testo));
    }
    private static String[] tinta(Context c, Partite.Partita p, String q) {
        JSONObject e = Partite.equipe(c, p, q, true);
        return new String[]{e.optString("a", "#56617a"), e.optString("b", "#ffffff"), e.optString("k", "u")};
    }
    private static boolean noi(Context c, Partite.Partita p, String q) { return Partite.testo(c, "club_id").equals(p.squadra(q)); }
    private static String nostra(Context c, Partite.Partita p) { return noi(c, p, "h") ? "h" : "a"; }
    private static String punti(Partite.Partita p) { return p.score().replace(" ", ""); }

    static String ora(long t) { return new SimpleDateFormat("HH:mm", Locale.ITALY).format(new Date(t)); }
    private static String duello(Context c, Partite.Partita p) { return Partite.nome(c, p, "h") + " – " + Partite.nome(c, p, "a"); }
    private static String punteggio(Context c, Partite.Partita p) { return Partite.nome(c, p, "h") + " " + p.score() + " " + Partite.nome(c, p, "a"); }

    static void prima(Context c, Partite.Partita p) {
        long m = Math.max(1, Math.round((p.t - System.currentTimeMillis()) / 60_000.0));
        String fra = m < 60 ? m + (m == 1 ? " minuto" : " minuti") : m % 60 == 0 ? m / 60 + (m == 60 ? " ora" : " ore") : m / 60 + " h " + m % 60 + " min";
        String[] tv = Partite.canale(c, p);
        String testo = "Tra " + fra + ", " + p.comp() + ". " + (tv == null ? "Canale TV non ancora annunciato." : "In TV: " + tv[0] + ("Confermato".equals(tv[1]) ? "." : " (abituale, da confermare)."));
        inviare(c, "prima" + p.id, disegna(c, base(c, "partite", p.id, duello(c, p) + ", " + ora(p.t), testo), tinta(c, p, nostra(c, p)), true,
            "SI GIOCA!", duello(c, p).replace(" – ", "–"), ora(p.t), Vignetta.OROLOGIO, testo));
    }

    /** Les couleurs du club, pour un avis qui ne concerne pas un match. */
    private static String[] nostre(Context c) {
        String n = Partite.testo(c, "club_nom");
        return "Inter".equals(n) ? new String[]{"#0a5bd3", "#000000", "r"} : "Milan".equals(n) ? new String[]{"#d8102a", "#000000", "r"} : new String[]{"#86cdf5", "#ffffff", "u"};
    }

    /** La sfida du jour est là. L'avis de la veille, s'il est resté, est remplacé. */
    static void gioco(Context c) {
        String n = Partite.testo(c, "club_nom"), testo = "Cinque nuove domande " + ("Inter".equals(n) ? "sull'Inter" : "Milan".equals(n) ? "sul Milan" : "sulla Lazio") + ". Quante ne indovini?";
        inviare(c, "gioco", disegna(c, base(c, "gioco", "gioco", "Chi è? La sfida del giorno", testo), nostre(c), true, "CHI È?", "Sfida del giorno", "0/5", Vignetta.FIGURINA, testo).setOnlyAlertOnce(false));
    }

    /** Compositions officielles, si la source les a publiées. Rend faux sinon. */
    static boolean formazioni(Context c, Partite.Partita p) throws Exception {
        JSONArray r = Partite.json(Partite.ESPN + p.lg + "/summary?event=" + p.id).optJSONArray("rosters");
        String mio = Partite.testo(c, "club_id"), modulo = "", nostra = "", loro = "";
        for (int i = 0; r != null && i < r.length(); i++) {
            JSONObject s = r.getJSONObject(i);
            JSONArray l = s.optJSONArray("roster");
            List<String> n = new ArrayList<>();
            for (int k = 0; l != null && k < l.length(); k++) if (l.getJSONObject(k).optBoolean("starter")) {
                JSONObject a = l.getJSONObject(k).optJSONObject("athlete");
                if (a != null) n.add(a.optString("shortName", a.optString("displayName")));
            }
            // Nom seul, sauf quand deux titulaires portent le même (L. Martínez et J. Martínez).
            List<String> soli = new ArrayList<>();
            for (String x : n) soli.add(x.replaceFirst("^\\p{Lu}\\.\\s*", ""));
            for (int k = 0; k < n.size(); k++) if (soli.indexOf(soli.get(k)) == soli.lastIndexOf(soli.get(k))) n.set(k, soli.get(k));
            if (n.size() < 11) continue;
            boolean noi = mio.equals(s.getJSONObject("team").optString("id"));
            String t = String.join(", ", n);
            if (noi) { nostra = t; modulo = s.optString("formation"); }
            else loro = Partite.nome(c, p, mio.equals(p.squadra("h")) ? "a" : "h") + (s.optString("formation").isEmpty() ? "" : " (" + s.optString("formation") + ")") + ": " + t + ".";
        }
        if (nostra.isEmpty()) return false;
        inviare(c, "form" + p.id, base(c, "partite", p.id, "Formazione ufficiale" + (modulo.isEmpty() ? "" : ": " + modulo), nostra + "." + (loro.isEmpty() ? "" : "\n\n" + loro)));
        return true;
    }

    private static String cognome(JSONObject f) {
        String n = f.optString("j").replaceFirst("^\\p{Lu}\\.\\s*", "");
        return (f.optString("m") + " " + n + (f.optBoolean("p") ? " (rig.)" : f.optBoolean("csc") ? " (aut.)" : "")).trim();
    }

    /** Dernier fait d'une équipe (but ou rouge), à condition que la source en compte déjà assez. */
    static String ultimo(Partite.Partita p, String q, boolean gol, int attesi) {
        JSONArray f = p.o.optJSONArray("faits");
        String u = "";
        int n = 0;
        for (int i = 0; f != null && i < f.length(); i++) {
            JSONObject x = f.optJSONObject(i);
            if (x.optBoolean("g") == gol && p.squadra(q).equals(x.optString("eq"))) { n++; u = cognome(x); }
        }
        return n >= attesi ? u : "";
    }

    /** Pour le dessin : « M.Zaccagni 38' », comme dans les animations. */
    private static String firma(Partite.Partita p, String q, boolean gol) {
        JSONArray f = p.o.optJSONArray("faits");
        String u = "";
        for (int i = 0; f != null && i < f.length(); i++) {
            JSONObject x = f.optJSONObject(i);
            if (x.optBoolean("g") == gol && p.squadra(q).equals(x.optString("eq"))) u = x.optString("j").replaceFirst("^(\\p{Lu}\\.)\\s+", "$1") + " " + x.optString("m");
        }
        return u.trim();
    }

    /** Le dernier but du match, pour le widget : « Zaccagni 38' ». */
    static String ultimoGol(Partite.Partita p) {
        JSONArray f = p.o.optJSONArray("faits");
        for (int i = f == null ? -1 : f.length() - 1; i >= 0; i--) { JSONObject x = f.optJSONObject(i); if (x.optBoolean("g") && !x.optString("j").isEmpty()) return x.optString("j").replaceFirst("^\\p{Lu}\\.\\s*", "") + " " + x.optString("m"); }
        return "";
    }

    /** Les scènes du widget, avec les mêmes mots que les avis. */
    static void scenaGol(Context c, Partite.Partita p, String q, String chi) {
        boolean noi = noi(c, p, q);
        String n = Partite.nome(c, p, q);
        Vetrina.scena(c, p, tinta(c, p, q), noi, noi ? "GOL!" : "GOL", chi.isEmpty() ? n : firma(p, q, true), punti(p), Vignetta.PALLA);
    }
    static void scenaAnnullato(Context c, Partite.Partita p, String q) { Vetrina.scena(c, p, new String[]{"#8a909c", "#b9bec9", "u"}, false, "NON VALE!", Partite.nome(c, p, q), punti(p), Vignetta.ANNULLATA); }
    static void scenaRosso(Context c, Partite.Partita p, String q, int n) { Vetrina.scena(c, p, tinta(c, p, q), noi(c, p, q), "ROSSO!", ultimo(p, q, false, n).isEmpty() ? Partite.nome(c, p, q) : firma(p, q, false), punti(p), Vignetta.CARTA); }
    static void scenaFinale(Context c, Partite.Partita p) {
        String q = nostra(c, p);
        if (differenza(p, q, "h".equals(q) ? "a" : "h") > 0) Vetrina.scena(c, p, tinta(c, p, q), true, "VITTORIA!", Partite.nome(c, p, q), punti(p), Vignetta.PALLA);
    }

    static void gol(Context c, Partite.Partita p, String q, String chi) {
        boolean noi = noi(c, p, q);
        String n = Partite.nome(c, p, q);
        String testo = punteggio(c, p) + (chi.isEmpty() ? "" : ", " + chi);
        inviare(c, "gol" + p.id + q + p.punti(q), disegna(c, base(c, "gol", p.id, noi ? "⚽ GOL " + n.toUpperCase(Locale.ITALY) + "!" : "Gol " + n, testo),
            tinta(c, p, q), noi, noi ? "GOL!" : "GOL", chi.isEmpty() ? n : noi ? firma(p, q, true) : n + ", " + firma(p, q, true), punti(p), Vignetta.PALLA, testo));
    }
    /** Le but annulé disparaît : le prochain au même score doit sonner comme un but nouveau. */
    static void annullato(Context c, Partite.Partita p, String q, int era) {
        for (int n = era; n > 0 && n > era - 3; n--) if (!String.valueOf(n).equals(p.punti(q))) gestore(c).cancel("gol" + p.id + q + n, 2);
        String n = Partite.nome(c, p, q);
        inviare(c, "ann" + p.id + q + p.punti(q), disegna(c, base(c, "gol", p.id, "Gol annullato (" + n + ")", punteggio(c, p)),
            new String[]{"#8a909c", "#b9bec9", "u"}, false, "NON VALE!", n, punti(p), Vignetta.ANNULLATA, punteggio(c, p)));
    }
    static void rosso(Context c, Partite.Partita p, String q, int n) {
        String s = Partite.nome(c, p, q), chi = ultimo(p, q, false, n), testo = (chi.isEmpty() ? "" : chi + ". ") + punteggio(c, p);
        inviare(c, "rosso" + p.id + q + n, disegna(c, base(c, "gol", p.id, "Cartellino rosso, " + s, testo), tinta(c, p, q), noi(c, p, q), "ROSSO!", chi.isEmpty() ? s : s + ", " + firma(p, q, false), punti(p), Vignetta.CARTA, testo));
    }

    private static String marcatori(Context c, Partite.Partita p) {
        List<String> r = new ArrayList<>();
        for (String q : new String[]{"h", "a"}) {
            List<String> l = new ArrayList<>();
            JSONArray f = p.o.optJSONArray("faits");
            for (int i = 0; f != null && i < f.length(); i++) if (f.optJSONObject(i).optBoolean("g") && p.squadra(q).equals(f.optJSONObject(i).optString("eq"))) l.add(cognome(f.optJSONObject(i)));
            if (!l.isEmpty()) r.add(Partite.nome(c, p, q) + ": " + String.join(", ", l));
        }
        return String.join("\n", r);
    }

    /** Buts d'écart en notre faveur ; les tirs au but départagent un match nul. */
    private static int differenza(Partite.Partita p, String noi, String loro) {
        try {
            int d = Integer.parseInt(p.punti(noi)) - Integer.parseInt(p.punti(loro));
            return d != 0 || !p.o.has("hp") || !p.o.has("ap") ? d : p.o.optInt(noi + "p") - p.o.optInt(loro + "p");
        } catch (NumberFormatException e) { return 0; }
    }

    static void finale(Context c, Partite.Partita p) {
        String rig = p.o.has("hp") && p.o.has("ap") ? " (" + p.o.optString("hp") + " – " + p.o.optString("ap") + " d.c.r.)" : "", m = marcatori(c, p);
        String q = nostra(c, p), altra = "h".equals(q) ? "a" : "h", testo = m.isEmpty() ? p.comp() : m.replace("\n", ". ");
        int d = differenza(p, q, altra);
        inviare(c, "fine" + p.id, disegna(c, base(c, "partite", p.id, "Finale: " + punteggio(c, p) + rig, m.isEmpty() ? p.comp() : m), tinta(c, p, q), d >= 0,
            d > 0 ? "VITTORIA!" : d == 0 ? "PAREGGIO" : "SCONFITTA", duello(c, p).replace(" – ", "–"), punti(p), Vignetta.PALLA, testo));
    }

    /** Avis permanent pendant le match. */
    static Notification punteggioVivo(Context c, Partite.Partita p) {
        String m = p == null ? "" : marcatori(c, p);
        Notification.Builder b = p == null ? base(c, "diretta", null, Partite.testo(c, "nom"), "Collegamento con la partita…")
            : p.viva() || p.finita() ? base(c, "diretta", p.id, punteggio(c, p), (p.finita() ? "Finita" : p.fase()) + ", " + p.comp() + (m.isEmpty() ? "" : "\n" + m))
            : base(c, "diretta", p.id, duello(c, p), "Inizio alle " + ora(p.t) + ", " + p.comp());
        b.setGroup("diretta").setAutoCancel(false).setOngoing(true).setCategory(Notification.CATEGORY_STATUS);
        if (android.os.Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.setDeleteIntent(PendingIntent.getService(c, 9, new Intent(c, Diretta.class).setAction("nascondi"), PendingIntent.FLAG_IMMUTABLE)).build();
    }
    static void aggiornaVivo(Context c, Partite.Partita p) { if (permis(c)) gestore(c).notify(DIRETTA, punteggioVivo(c, p)); }

    static void prova(Context c) {
        String n = Partite.testo(c, "club_nom"), testo = "Gli avvisi funzionano. Durante le partite li riceverai così.";
        String[] t = nostre(c);
        inviare(c, "prova", disegna(c, base(c, "gol", null, "⚽ GOL " + n.toUpperCase(Locale.ITALY) + "!", testo), t, true, "GOL!", "Avviso di prova", "1–0", Vignetta.PALLA, testo).setOnlyAlertOnce(false));
    }
}
