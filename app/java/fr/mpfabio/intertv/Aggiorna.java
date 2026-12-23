package fr.mpfabio.intertv;

import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;

/** Versions publiées sur GitHub. L'app renouvelle seulement ses pages ; elle n'installe jamais rien elle-même. */
final class Aggiorna {
    private static final String GITHUB = "https://github.com/";
    /** L'app est à l'écran. */
    static volatile boolean visibile;

    private Aggiorna() { }

    static String indirizzo(String depot, String file) { return GITHUB + depot + "/releases/latest/download/" + file; }

    static int installata(Context c) {
        try { return (int) c.getPackageManager().getPackageInfo(c.getPackageName(), 0).getLongVersionCode(); }
        catch (Exception | NoSuchMethodError e) { return 0; }
    }

    /** Peu après la fermeture de l'app : les pages neuves seront prêtes à la prochaine ouverture. */
    static void traPoco(Context c) {
        ((JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE)).schedule(new JobInfo.Builder(2, new ComponentName(c, Ricarica.class))
            .setMinimumLatency(15_000).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    }
}
