package fr.mpfabio.intertv;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.PowerManager;

/** Réveils programmés, redémarrage du téléphone et mise à jour de l'app. */
public final class Sveglia extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        final Context app = c.getApplicationContext();
        final PendingResult fine = goAsync();
        final PowerManager.WakeLock v = ((PowerManager) app.getSystemService(Context.POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "tutto:giro");
        v.acquire(55_000);
        new Thread(() -> {
            try {
                if (Aggiorna.FATTO.equals(i.getAction())) Aggiorna.esito(app, i);
                else {
                    if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) Aggiorna.dopo(app);
                    Motore.giro(app);
                }
            }
            catch (RuntimeException e) { android.util.Log.w("Tutto", "giro", e); }
            finally { if (v.isHeld()) v.release(); fine.finish(); }
        }).start();
    }
}
