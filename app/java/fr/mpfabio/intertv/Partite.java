package fr.mpfabio.intertv;

import android.content.Context;
import android.content.SharedPreferences;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Prochains matchs du club, gardés sur le téléphone : les avis et le widget s'en servent quand l'app est fermée. */
final class Partite {
    static final String ESPN = "https://site.api.espn.com/apis/site/v2/sports/soccer/";
    private static final String[] COMP = {"ita.1", "uefa.champions", "uefa.europa", "uefa.europa.conf", "ita.coppa_italia", "ita.super_cup"};
    private static final String[] NOMI = {"Serie A", "Champions League", "Europa League", "Conference League", "Coppa Italia", "Supercoppa Italiana"};

    private Partite() { }

    /** Un match, lu depuis la source ou depuis la mémoire. */
    static final class Partita {
        final JSONObject o;
        final String id, lg, date, stato, st, min;
        final long t;
        Partita(JSONObject o) {
            this.o = o;
            id = o.optString("id"); lg = o.optString("lg"); date = o.optString("date");
            stato = o.optString("stato", "pre"); st = o.optString("st"); min = o.optString("min");
            t = istante(date);
        }
        boolean rinviata() { return st.contains("POSTPONED") || st.contains("CANCEL"); }
        boolean sicura() { return o.optBoolean("sur", true) && !rinviata(); }
        boolean finita() { return "post".equals(stato); }
        boolean viva() { return "in".equals(stato); }
        String punti(String q) { return o.optString(q + "s", "0"); }
        String squadra(String q) { return o.optString(q + "id"); }
        String comp() { for (int i = 0; i < COMP.length; i++) if (COMP[i].equals(lg)) return NOMI[i]; return ""; }
        String score() { return punti("h") + " – " + punti("a"); }
        String fase() { return "STATUS_HALFTIME".equals(st) ? "Intervallo" : "STATUS_SHOOTOUT".equals(st) ? "Rigori" : min; }
    }

    static SharedPreferences memoria(Context c) { return c.getSharedPreferences("partite", Context.MODE_PRIVATE); }
    static String testo(Context c, String nome) { return c.getString(c.getResources().getIdentifier(nome, "string", c.getPackageName())); }

    static long istante(String date) {
        try {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm'Z'", Locale.ROOT);
            f.setTimeZone(TimeZone.getTimeZone("UTC"));
            return f.parse(date).getTime();
        } catch (Exception e) { return 0; }
    }

    private static JSONObject oggetto(String s) { try { return new JSONObject(s); } catch (JSONException e) { return new JSONObject(); } }

    static JSONObject json(String adresse) throws Exception { return new JSONObject(new String(MainActivity.octets(adresse, 8_000_000), StandardCharsets.UTF_8)); }

    /** Garde ce que l'interface transmet. Rend vrai si le pays a changé : les chaînes sont alors à relire. */
    static boolean sauver(Context c, String json) {
        JSONObject n = oggetto(json);
        if (!n.has("pays")) return false;
        SharedPreferences m = memoria(c);
        boolean altro = !n.optString("pays").equals(oggetto(m.getString("app", "{}")).optString("pays"));
        m.edit().putString("app", json).apply();
        return altro;
    }

    static boolean vecchie(Context c, long eta) { return System.currentTimeMillis() - memoria(c).getLong("letto", 0) > eta; }

    static List<Partita> tutte(Context c) {
        List<Partita> l = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(memoria(c).getString("lista", "[]"));
            for (int i = 0; i < a.length(); i++) l.add(new Partita(a.getJSONObject(i)));
        } catch (JSONException e) { /* mémoire illisible : elle sera refaite */ }
        Collections.sort(l, (x, y) -> Long.compare(x.t, y.t));
        return l;
    }

    private static synchronized void scrivere(Context c, Map<String, JSONObject> m, boolean lette) {
        JSONArray a = new JSONArray();
        for (JSONObject o : m.values()) if (istante(o.optString("date")) > System.currentTimeMillis() - 86_400_000L) a.put(o);
        SharedPreferences.Editor e = memoria(c).edit().putString("lista", a.toString());
        if (lette) e.putLong("letto", System.currentTimeMillis());
        e.apply();
    }

    static JSONObject leggere(JSONObject e, String lg) throws JSONException {
        JSONObject k = e.getJSONArray("competitions").getJSONObject(0), s = k.optJSONObject("status");
        if (s == null) s = e.optJSONObject("status");
        if (s == null) s = new JSONObject();
        JSONObject ty = s.optJSONObject("type");
        if (ty == null) ty = new JSONObject();
        JSONObject o = new JSONObject().put("id", e.getString("id")).put("lg", lg).put("date", e.getString("date")).put("sur", k.optBoolean("timeValid", true))
            .put("stato", ty.optString("state", "pre")).put("st", ty.optString("name")).put("min", s.optString("displayClock"));
        JSONArray q = k.getJSONArray("competitors");
        for (int i = 0; i < q.length(); i++) {
            JSONObject x = q.getJSONObject(i), t = x.getJSONObject("team");
            String p = "home".equals(x.optString("homeAway")) ? "h" : "a";
            Object v = x.opt("score");
            o.put(p + "id", t.optString("id")).put(p + "n", t.optString("displayName")).put(p + "c", t.optString("color"))
                .put(p + "s", v instanceof JSONObject ? ((JSONObject) v).optString("displayValue", "0") : v == null ? "0" : String.valueOf(v));
            if (x.has("shootoutScore")) o.put(p + "p", String.valueOf(x.opt("shootoutScore")));
        }
        JSONArray f = new JSONArray(), d = k.optJSONArray("details");
        for (int i = 0; d != null && i < d.length(); i++) {
            JSONObject x = d.getJSONObject(i);
            if (x.optBoolean("shootout") || !x.optBoolean("scoringPlay") && !x.optBoolean("redCard")) continue;
            JSONArray j = x.optJSONArray("athletesInvolved");
            f.put(new JSONObject().put("m", x.optJSONObject("clock") == null ? "" : x.getJSONObject("clock").optString("displayValue"))
                .put("eq", x.optJSONObject("team") == null ? "" : x.getJSONObject("team").optString("id"))
                .put("j", j == null || j.length() == 0 ? "" : j.getJSONObject(0).optString("shortName"))
                .put("g", x.optBoolean("scoringPlay")).put("p", x.optBoolean("penaltyKick")).put("csc", x.optBoolean("ownGoal")));
        }
        return o.put("faits", f);
    }

    /** Relit le calendrier et les chaînes. Une source muette ne fait rien perdre. */
    static void ricarica(Context c) {
        final Map<String, JSONObject> m = new LinkedHashMap<>();
        for (Partita p : tutte(c)) m.put(p.id, p.o);
        final String club = testo(c, "club_id");
        final boolean[] letto = {false};
        ExecutorService x = Executors.newFixedThreadPool(COMP.length + 1);
        for (final String lg : COMP) x.execute(() -> {
            try {
                JSONArray l = json(ESPN + lg + "/teams/" + club + "/schedule?fixture=true").optJSONArray("events");
                List<JSONObject> n = new ArrayList<>();
                for (int i = 0; l != null && i < l.length(); i++) n.add(leggere(l.getJSONObject(i), lg));
                synchronized (m) {
                    letto[0] = true;
                    // Un match déplacé ou retiré ne doit pas rester à son ancienne date ; un match commencé garde son score.
                    Set<String> via = new HashSet<>();
                    for (Map.Entry<String, JSONObject> e : m.entrySet()) if (lg.equals(e.getValue().optString("lg")) && "pre".equals(e.getValue().optString("stato")) && istante(e.getValue().optString("date")) > System.currentTimeMillis()) via.add(e.getKey());
                    if (!n.isEmpty()) m.keySet().removeAll(via);
                    for (JSONObject o : n) { JSONObject v = m.get(o.getString("id")); if (v == null || "pre".equals(v.optString("stato")) || !"pre".equals(o.optString("stato"))) m.put(o.getString("id"), o); }
                }
            } catch (Exception e) { /* le calendrier connu reste en place */ }
        });
        x.execute(() -> canali(c));
        x.shutdown();
        try { x.awaitTermination(25, TimeUnit.SECONDS); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        synchronized (m) { scrivere(c, m, letto[0]); }
    }

    /** Chaînes confirmées dans le pays choisi, par date de match. */
    private static void canali(Context c) {
        try {
            String paese = oggetto(memoria(c).getString("app", "{}")).optString("pays", "France");
            JSONObject g = json("https://raw.githubusercontent.com/" + testo(c, "depot") + "/main/" + testo(c, "dossier") + "guide.json").getJSONObject("matchs"), r = new JSONObject();
            for (java.util.Iterator<String> i = g.keys(); i.hasNext(); ) {
                String d = i.next();
                JSONObject p = g.getJSONObject(d).optJSONObject("pays");
                JSONArray l = p == null ? null : p.optJSONArray(paese);
                Set<String> n = new java.util.LinkedHashSet<>();
                for (int k = 0; l != null && k < l.length(); k++) if (l.getJSONObject(k).optBoolean("direct")) n.add(l.getJSONObject(k).optString("chaine"));
                if (!n.isEmpty()) r.put(d, String.join(", ", n));
            }
            memoria(c).edit().putString("canali", r.toString()).apply();
        } catch (Exception e) { /* chaînes connues gardées */ }
    }

    /** {chaîne, confirmée ou non}, ou null si rien n'est connu. */
    static String[] canale(Context c, Partita p) {
        String s = oggetto(memoria(c).getString("canali", "{}")).optString(p.date);
        if (!s.isEmpty()) return new String[]{s, "Confermato"};
        JSONObject h = oggetto(memoria(c).getString("app", "{}")).optJSONObject("hab");
        s = h == null ? "" : h.optString(p.lg);
        return s.isEmpty() ? null : new String[]{s, "Abituale"};
    }

    /** Nom court, couleurs et motif du maillot ; à défaut, ce que donne la source. */
    static JSONObject equipe(Context c, Partita p, String q) { return equipe(c, p, q, false); }
    /** `solite` : les couleurs du club, même s'il porte son second maillot. */
    static JSONObject equipe(Context c, Partita p, String q, boolean solite) {
        JSONObject s = oggetto(memoria(c).getString("app", "{}")).optJSONObject("squadre"), e = s == null ? null : s.optJSONObject(p.squadra(q));
        if (e != null) {
            // Couleurs trop proches : l'équipe à l'extérieur porte son second maillot, comme dans l'app.
            JSONObject t = oggetto(memoria(c).getString("app", "{}")).optJSONObject("cambi"), x = solite || !"a".equals(q) || t == null ? null : t.optJSONObject(p.id);
            if (x == null) return e;
            try { return new JSONObject().put("n", e.optString("n")).put("a", x.optString("a")).put("b", x.optString("b")).put("k", x.optString("k")); } catch (JSONException y) { return e; }
        }
        String k = p.o.optString(q + "c");
        e = new JSONObject();
        try { e.put("n", p.o.optString(q + "n")).put("a", k.matches("[0-9a-fA-F]{6}") ? "#" + k : "#56617a").put("b", "#ffffff").put("k", "u"); } catch (JSONException x) { /* impossible */ }
        return e;
    }
    static String nome(Context c, Partita p, String q) { return equipe(c, p, q).optString("n"); }

    /** Relit un seul match, au tableau du jour (compté à l'heure de New York par la source). */
    static Partita diretta(Context c, Partita p) throws Exception {
        SimpleDateFormat f = new SimpleDateFormat("yyyyMMdd", Locale.ROOT);
        f.setTimeZone(TimeZone.getTimeZone("America/New_York"));
        JSONArray l = json(ESPN + p.lg + "/scoreboard?dates=" + f.format(new java.util.Date(p.t))).getJSONArray("events");
        for (int i = 0; i < l.length(); i++) if (p.id.equals(l.getJSONObject(i).optString("id"))) {
            JSONObject o = leggere(l.getJSONObject(i), p.lg);
            Map<String, JSONObject> m = new LinkedHashMap<>();
            for (Partita x : tutte(c)) m.put(x.id, x.o);
            m.put(p.id, o);
            scrivere(c, m, false);
            return new Partita(o);
        }
        throw new java.io.IOException("match absent du tableau");
    }
}
