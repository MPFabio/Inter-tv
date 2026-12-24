package fr.mpfabio.intertv;

import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import org.json.JSONException;
import org.json.JSONObject;

/** Suit un match du coup d'envoi à la fin : score dans la barre du téléphone, buts, cartons rouges et résultat. */
public final class Diretta extends Service {
    private static volatile boolean attiva;
    private volatile boolean nascosta;
    private Thread filo;

    /** Démarre le suivi. Rend faux si Android le refuse (téléphone très restrictif). */
    static boolean avviare(Context c) {
        if (attiva) return true;
        try { c.startForegroundService(new Intent(c, Diretta.class)); return true; }
        catch (RuntimeException e) { android.util.Log.w("Tutto", "diretta", e); return false; }
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int f, int n) {
        // L'utilisateur a balayé le score : on ne le lui remet pas, les buts continuent d'arriver.
        if (i != null && "nascondi".equals(i.getAction())) { nascosta = true; if (filo == null) stopSelf(); return START_NOT_STICKY; }
        Partite.Partita p = Motore.inCorso(this);
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(Avvisi.DIRETTA, Avvisi.punteggioVivo(this, p), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            else startForeground(Avvisi.DIRETTA, Avvisi.punteggioVivo(this, p));
        } catch (RuntimeException e) { android.util.Log.w("Tutto", "diretta", e); stopSelf(); return START_NOT_STICKY; }
        if (filo == null) { attiva = true; filo = new Thread(this::seguire); filo.start(); }
        return START_STICKY;
    }

    private void seguire() {
        PowerManager.WakeLock v = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "tutto:diretta");
        v.acquire(5 * 3_600_000L);
        try {
            String prima = "";
            for (Partite.Partita p; attiva && Avvisi.regole(this).getBoolean("on", false) && (p = Motore.inCorso(this)) != null; ) {
                long pausa = 12_000;
                try {
                    p = controlla(this, p);
                    String ora = p.stato + p.score() + p.fase() + p.o.optJSONArray("faits");
                    if (!ora.equals(prima)) { if (!nascosta) Avvisi.aggiornaVivo(this, p); Vetrina.aggiorna(this); prima = ora; }
                    if (p.finita()) break;
                    if (!p.viva() || "STATUS_HALFTIME".equals(p.st)) pausa = 45_000;
                } catch (Exception e) { /* réseau absent : nouvel essai */ }
                Thread.sleep(pausa);
            }
        } catch (InterruptedException e) { /* arrêt demandé */ }
        finally {
            attiva = false;
            if (v.isHeld()) v.release();
            stopForeground(true);
            stopSelf();
            Motore.giro(getApplicationContext());
        }
    }

    @Override public void onDestroy() { if (filo != null && attiva) filo.interrupt(); attiva = false; super.onDestroy(); }

    /** Relit le match et annonce ce qui a changé depuis la dernière lecture, gardée sur le téléphone. */
    static synchronized Partite.Partita controlla(Context c, Partite.Partita vecchia) throws Exception {
        Partite.Partita p = Partite.diretta(c, vecchia);
        SharedPreferences m = Partite.memoria(c);
        JSONObject u;
        try { u = new JSONObject(m.getString("vivo", "{}")); } catch (JSONException e) { u = new JSONObject(); }
        long ora = System.currentTimeMillis();
        boolean nuovo = !p.id.equals(u.optString("id"));
        // Suivi commencé en cours de match : on n'annonce pas d'un coup tout ce qui s'est passé avant.
        if (nuovo) u = new JSONObject().put("id", p.id);
        boolean muto = nuovo && ora > p.t + 12 * 60_000L;
        boolean gol = Avvisi.vuole(c, "gol") && !muto;
        // Le widget joue la dernière chose arrivée, une fois tous les avis partis.
        final Partite.Partita ora_ = p;
        Runnable scena = null;
        for (String q : new String[]{"h", "a"}) {
            int prima = u.optInt(q, 0), adesso = numero(p.punti(q)), rossi = 0;
            if (!muto && adesso > prima) {
                String chi = Avvisi.ultimo(p, q, true, adesso);
                if (gol) Avvisi.gol(c, p, q, chi);
                scena = () -> Avvisi.scenaGol(c, ora_, q, chi);
                u.put("att" + q, chi.isEmpty());
            } else if (!muto && adesso < prima) { if (gol) Avvisi.annullato(c, p, q, prima); scena = () -> Avvisi.scenaAnnullato(c, ora_, q); u.put("att" + q, false); }
            else if (!muto && u.optBoolean("att" + q)) {
                // Le nom du buteur arrive souvent un peu après le score : l'avis est complété sans sonner à nouveau.
                String chi = Avvisi.ultimo(p, q, true, adesso);
                if (!chi.isEmpty()) { if (gol) Avvisi.gol(c, p, q, chi); scena = () -> Avvisi.scenaGol(c, ora_, q, chi); u.put("att" + q, false); }
            }
            u.put(q, adesso);
            org.json.JSONArray f = p.o.optJSONArray("faits");
            for (int i = 0; f != null && i < f.length(); i++) if (!f.getJSONObject(i).optBoolean("g") && p.squadra(q).equals(f.getJSONObject(i).optString("eq"))) rossi++;
            final int quanti = rossi;
            if (!muto && rossi > u.optInt("r" + q, 0)) { if (gol) Avvisi.rosso(c, p, q, rossi); scena = () -> Avvisi.scenaRosso(c, ora_, q, quanti); }
            u.put("r" + q, rossi);
        }
        if (p.finita() && !Avvisi.fatto(c, "fine" + p.id)) {
            Avvisi.segna(c, "fine" + p.id);
            if (Avvisi.vuole(c, "finale")) Avvisi.finale(c, p);
            if (ora < p.t + 4 * 3_600_000L) scena = () -> Avvisi.scenaFinale(c, ora_);
        }
        m.edit().putString("vivo", u.toString()).commit();
        if (scena != null) scena.run();
        return p;
    }

    private static int numero(String s) { try { return Integer.parseInt(s.trim()); } catch (NumberFormatException e) { return 0; } }
}
