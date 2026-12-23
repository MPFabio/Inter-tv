package fr.mpfabio.intertv;

import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentSender;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.os.Build;
import java.io.IOException;
import java.io.OutputStream;

/** Mises à jour de l'app. Elles s'installent seules quand l'app n'est pas à l'écran et qu'aucun match n'est proche. */
final class Aggiorna {
    static final String FATTO = "maj";
    private static final String GITHUB = "https://github.com/";
    private static final long MIN = 60_000L;
    /** L'app est à l'écran : on n'installe rien d'office. */
    static volatile boolean visibile;

    private Aggiorna() { }

    private static SharedPreferences nota(Context c) { return c.getSharedPreferences("aggiorna", Context.MODE_PRIVATE); }
    static String indirizzo(String depot, String file) { return GITHUB + depot + "/releases/latest/download/" + file; }

    static int installata(Context c) {
        try { return (int) c.getPackageManager().getPackageInfo(c.getPackageName(), 0).getLongVersionCode(); }
        catch (Exception | NoSuchMethodError e) { return 0; }
    }

    /** Vrai si ce téléphone accepte l'installation sans confirmation (Android 12 et plus, autorisation déjà donnée, jamais refusée). */
    static boolean daSola(Context c) {
        return Build.VERSION.SDK_INT >= 31 && c.getPackageManager().canRequestPackageInstalls() && nota(c).getInt("conferma", 0) <= installata(c);
    }

    /** Un match se joue ou commence bientôt : les avis passent avant la mise à jour. */
    private static boolean partitaVicina(Context c) {
        long ora = System.currentTimeMillis();
        for (Partite.Partita p : Partite.tutte(c)) if (p.sicura() && !p.finita() && ora > p.t - 90 * MIN && ora < p.t + 4 * 60 * MIN) return true;
        return false;
    }

    /** Peu après la fermeture de l'app. */
    static void traPoco(Context c) {
        ((JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE)).schedule(new JobInfo.Builder(2, new ComponentName(c, Ricarica.class))
            .setMinimumLatency(15_000).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    }

    /** Cherche une nouvelle version et l'installe. À appeler hors du fil principal. */
    static synchronized void cerca(Context c) {
        // Le plus souvent, seules les pages changent : rien à installer.
        Interfaccia.cerca(c);
        if (visibile || !daSola(c) || partitaVicina(c)) return;
        try {
            String depot = Partite.testo(c, "depot");
            org.json.JSONObject v = Partite.json(indirizzo(depot, "version.json"));
            if (v.optInt("livello") == Interfaccia.LIVELLO) return;
            int n = v.getInt("version");
            // Une version qui ne s'installe pas n'est pas redemandée sans arrêt.
            if (n <= installata(c) || nota(c).getInt("tentata", 0) == n && System.currentTimeMillis() - nota(c).getLong("quando", 0) < 5 * 60 * MIN) return;
            byte[] apk = MainActivity.octets(indirizzo(depot, "Tutto-" + Partite.testo(c, "club_nom") + ".apk"), 40_000_000);
            if (visibile || partitaVicina(c)) return;
            nota(c).edit().putInt("tentata", n).putLong("quando", System.currentTimeMillis()).commit();
            installa(c, apk, PendingIntent.getBroadcast(c, 9, new Intent(c, Sveglia.class).setAction(FATTO), mutabile()).getIntentSender());
        } catch (Exception e) { android.util.Log.w("Tutto", "aggiorna", e); }
    }

    static int mutabile() { return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0); }

    static void installa(Context c, byte[] apk, IntentSender esito) throws IOException {
        PackageInstaller usine = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = usine.createSession(p);
        try (PackageInstaller.Session s = usine.openSession(id)) {
            try (OutputStream o = s.openWrite("app", 0, apk.length)) { o.write(apk); s.fsync(o); }
            s.commit(esito);
        }
    }

    /** Réponse d'Android à une installation lancée d'office. S'il veut une confirmation, ou si une protection du téléphone s'y oppose, on renonce : l'app proposera le bouton. */
    static void esito(Context c, Intent i) {
        if (i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE) == PackageInstaller.STATUS_SUCCESS) return;
        nota(c).edit().putInt("conferma", nota(c).getInt("tentata", 0)).commit();
        try { c.getPackageManager().getPackageInstaller().abandonSession(i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, 0)); } catch (RuntimeException e) { /* déjà close */ }
    }

    /** Mise à jour demandée depuis l'app : il faudra y revenir. */
    static void riaprire(Context c) { nota(c).edit().putLong("riapri", System.currentTimeMillis()).commit(); }

    /** Juste après une mise à jour. Android peut interdire de rouvrir l'app d'office : l'avis permet de le faire d'un geste. */
    static void dopo(Context c) {
        long q = nota(c).getLong("riapri", 0);
        nota(c).edit().remove("riapri").commit();
        if (System.currentTimeMillis() - q > 5 * MIN) return;
        Avvisi.aggiornata(c);
        try { c.startActivity(new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        catch (RuntimeException e) { /* l'avis reste */ }
    }
}
