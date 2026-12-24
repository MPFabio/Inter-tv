package fr.mpfabio.intertv;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Calendar;

/** Décide quoi faire maintenant, puis règle un seul réveil pour la suite. Tout part de la liste des matchs : rien à rattraper après un redémarrage. */
final class Motore {
    private static final long MIN = 60_000L;

    private Motore() { }

    static synchronized void giro(Context c) {
        ricaricaPeriodica(c);
        boolean widget = Vetrina.presente(c), avvisi = Avvisi.regole(c).getBoolean("on", false) && Avvisi.permis(c);
        if (!widget && !avvisi) { sveglia(c, 0); return; }
        // Le direct d'abord : Android n'autorise son démarrage que juste après le réveil.
        boolean diretta = avvisi && (Avvisi.vuole(c, "gol") || Avvisi.vuole(c, "finale"));
        Partite.Partita viva = inCorso(c);
        boolean seguita = viva != null && diretta && Diretta.avviare(c);
        if (Partite.vecchie(c, 3 * 60 * MIN)) { Partite.ricarica(c); viva = inCorso(c); }

        long ora = System.currentTimeMillis(), poi = Long.MAX_VALUE;
        for (Partite.Partita p : Partite.tutte(c)) {
            if (!p.sicura() || p.finita() || p.t < ora - 5 * 60 * MIN) continue;
            if (Avvisi.vuole(c, "prima") && !Avvisi.fatto(c, "prima" + p.id + p.date)) {
                long q = p.t - Avvisi.anticipo(c);
                if (ora >= q && ora < p.t) { Avvisi.segna(c, "prima" + p.id + p.date); Avvisi.prima(c, p); }
                else if (ora < q) poi = Math.min(poi, q);
            }
            if (Avvisi.vuole(c, "formazioni") && !Avvisi.fatto(c, "form" + p.id)) {
                if (ora >= p.t - 75 * MIN && ora < p.t + 10 * MIN) {
                    boolean uscite = false;
                    try { uscite = Avvisi.formazioni(c, p); } catch (Exception e) { /* nouvel essai plus tard */ }
                    if (uscite) Avvisi.segna(c, "form" + p.id); else poi = Math.min(poi, ora + 5 * MIN);
                } else if (ora < p.t) poi = Math.min(poi, p.t - 75 * MIN);
            }
            if (ora < p.t - 2 * MIN) poi = Math.min(poi, p.t - 2 * MIN);
        }
        poi = Math.min(poi, gioco(c, ora));
        // Sans service (refusé par le téléphone, ou widget seul), le score est relu par réveils espacés.
        if (viva != null && !seguita) {
            if (ora >= viva.t) try { Diretta.controlla(c, viva); } catch (Exception e) { /* prochain réveil */ }
            poi = Math.min(poi, ora + 5 * MIN);
        } else if (seguita) poi = Math.min(poi, ora + 15 * MIN);
        if (widget) poi = Math.min(poi, mezzanotte());
        Vetrina.aggiorna(c);
        sveglia(c, poi == Long.MAX_VALUE ? 0 : Math.max(poi, ora + 20_000L));
    }

    /** « Chi è? » change de questions à 8 heures, heure de Paris : un avis par jour, jamais plus de douze heures en retard. Rend l'heure du suivant. */
    private static long gioco(Context c, long ora) {
        android.content.SharedPreferences r = Avvisi.regole(c);
        if (!Avvisi.vuole(c, "gioco")) { if (r.contains("giocoDa")) r.edit().remove("giocoDa").commit(); return Long.MAX_VALUE; }
        // Au moment où l'on active l'avis, la sfida du jour est déjà connue : on commence le lendemain.
        if (!r.contains("giocoDa")) r.edit().putLong("giocoDa", ora).commit();
        ZonedDateTime otto = ZonedDateTime.now(ZoneId.of("Europe/Paris")).withHour(8).withMinute(0).withSecond(0).withNano(0);
        long q = otto.toInstant().toEpochMilli();
        String oggi = otto.toLocalDate().toString();
        if (ora >= q && ora < q + 12 * 60 * MIN && q > r.getLong("giocoDa", ora) && !oggi.equals(r.getString("giocoIl", ""))) {
            r.edit().putString("giocoIl", oggi).commit();
            Avvisi.gioco(c);
        }
        return ora < q ? q : otto.plusDays(1).toInstant().toEpochMilli();
    }

    /** Le match qui se joue, va commencer dans deux minutes, ou dont la fin n'a pas été vue. */
    static Partite.Partita inCorso(Context c) {
        long ora = System.currentTimeMillis();
        for (Partite.Partita p : Partite.tutte(c)) if (p.sicura() && !p.finita() && ora >= p.t - 3 * MIN && ora < p.t + 4 * 60 * MIN) return p;
        return null;
    }

    private static long mezzanotte() {
        Calendar k = Calendar.getInstance();
        k.add(Calendar.DATE, 1);
        k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 1); k.set(Calendar.SECOND, 0);
        return k.getTimeInMillis();
    }

    private static void sveglia(Context c, long quando) {
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Sveglia.class).setAction("giro"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (quando == 0) { a.cancel(p); return; }
        if (Build.VERSION.SDK_INT < 31 || a.canScheduleExactAlarms()) a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, quando, p);
        else a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, quando, p);
    }

    /** Calendrier et chaînes relus toutes les six heures, même si l'app n'est pas ouverte. */
    private static void ricaricaPeriodica(Context c) {
        JobScheduler j = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (j.getPendingJob(1) != null) return;
        j.schedule(new JobInfo.Builder(1, new ComponentName(c, Ricarica.class)).setPeriodic(6 * 60 * MIN).setPersisted(true).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    }
}
