package fr.mpfabio.intertv;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Relecture périodique du calendrier et des chaînes (tâche 1), et recherche de pages neuves (tâches 1 et 2). */
public final class Ricarica extends JobService {
    @Override public boolean onStartJob(final JobParameters p) {
        new Thread(() -> {
            try {
                if (p.getJobId() == 1) { Partite.ricarica(getApplicationContext()); Motore.giro(getApplicationContext()); }
                Interfaccia.cerca(getApplicationContext());
            }
            catch (RuntimeException e) { android.util.Log.w("Tutto", "ricarica", e); }
            finally { jobFinished(p, false); }
        }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { return true; }
}
