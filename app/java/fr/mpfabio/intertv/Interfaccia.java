package fr.mpfabio.intertv;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;

/**
 * Les pages de l'app (affichage, styles, polices) se renouvellent sans réinstaller l'app, donc sans rien demander.
 * Une version neuve n'est gardée que si elle a démarré correctement ; sinon on revient aux pages livrées avec l'app.
 */
final class Interfaccia {
    /** Augmente quand les pages ont besoin d'une nouvelle app Android ; il faut alors réinstaller. */
    static final int LIVELLO = 5;
    /** Version des pages affichées en ce moment ; 0 : celles livrées avec l'app. */
    private static volatile int servita;

    private Interfaccia() { }

    private static SharedPreferences nota(Context c) { return c.getSharedPreferences("interfaccia", Context.MODE_PRIVATE); }
    private static File cartella(Context c, int n) { return new File(c.getFilesDir(), "pagine/" + n); }

    /** Version téléchargée, si elle est plus récente que l'app installée. */
    private static int pronta(Context c) {
        int n = nota(c).getInt("attiva", 0);
        return n > Aggiorna.installata(c) && new File(cartella(c, n), "index.html").exists() ? n : 0;
    }
    static int versione(Context c) { return Math.max(Aggiorna.installata(c), servita); }
    static boolean inAttesa(Context c) { return pronta(c) > servita; }

    /** À appeler avant d'afficher les pages. Trois démarrages sans confirmation : la version est écartée. */
    static synchronized int avvio(Context c) {
        int n = pronta(c);
        if (n > 0 && !nota(c).getBoolean("sicura", false)) {
            int prove = nota(c).getInt("prove", 0) + 1;
            if (prove > 3) { scarta(c, n); n = pronta(c); }
            else nota(c).edit().putInt("prove", prove).commit();
        }
        servita = n;
        File[] l = new File(c.getFilesDir(), "pagine").listFiles();
        if (l != null) for (File f : l) if (!f.getName().equals(String.valueOf(n)) && !f.getName().equals(String.valueOf(nota(c).getInt("buona", 0)))) svuota(f);
        return versione(c);
    }

    /** Les pages ont démarré jusqu'au bout. */
    static void avviata(Context c) { if (servita > 0 && nota(c).getInt("attiva", 0) == servita) nota(c).edit().putBoolean("sicura", true).putInt("prove", 0).putInt("buona", servita).commit(); }

    /** Une version qui ne démarre pas laisse la place à la dernière qui marchait. */
    private static void scarta(Context c, int n) { nota(c).edit().putInt("attiva", nota(c).getInt("buona", 0)).putBoolean("sicura", true).putInt("prove", 0).putInt("scartata", n).commit(); }

    /** Quelques secondes après l'affichage : vrai si les pages n'ont pas démarré et qu'il faut revenir en arrière. */
    static synchronized boolean ferma(Context c) {
        if (servita == 0 || servita != nota(c).getInt("attiva", 0) || nota(c).getBoolean("sicura", false)) return false;
        scarta(c, servita);
        return true;
    }

    static InputStream apri(Context c, String nome) throws IOException {
        int n = servita;
        if (n > 0 && nome.matches("[\\w-]+(\\.[\\w-]+)+")) { File f = new File(cartella(c, n), nome); if (f.exists()) return new FileInputStream(f); }
        return c.getAssets().open(nome);
    }

    /** Télécharge les pages d'une version plus récente. Vrai si de nouvelles pages attendent d'être affichées. */
    static synchronized boolean cerca(Context c) {
        try {
            String depot = Partite.testo(c, "depot"), club = Partite.testo(c, "club_nom");
            JSONObject v = Partite.json(Aggiorna.indirizzo(depot, "version.json"));
            int n = v.getInt("version");
            if (v.optInt("livello") != LIVELLO || n <= Math.max(Aggiorna.installata(c), pronta(c)) || n == nota(c).getInt("scartata", 0)) return inAttesa(c);
            byte[] b = MainActivity.octets(Aggiorna.indirizzo(depot, "Pagine-" + club + ".zip"), 20_000_000);
            StringBuilder s = new StringBuilder();
            for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
            if (!s.toString().equals(v.getJSONObject("impronte").getString(club))) return inAttesa(c);
            File tmp = new File(c.getFilesDir(), "pagine/tmp");
            svuota(tmp);
            if (!tmp.mkdirs()) return inAttesa(c);
            try (ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(b))) {
                byte[] t = new byte[16384];
                for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                    if (!e.getName().matches("[\\w-]+(\\.[\\w-]+)+")) continue;
                    try (OutputStream o = new FileOutputStream(new File(tmp, e.getName()))) { for (int k; (k = z.read(t)) > 0; ) o.write(t, 0, k); }
                }
            }
            File fine = cartella(c, n);
            svuota(fine);
            if (!new File(tmp, "index.html").exists() || !tmp.renameTo(fine)) return inAttesa(c);
            nota(c).edit().putInt("attiva", n).putBoolean("sicura", false).putInt("prove", 0).commit();
        } catch (Exception e) { android.util.Log.w("Tutto", "pagine", e); }
        return inAttesa(c);
    }

    private static void svuota(File f) {
        File[] l = f.listFiles();
        if (l != null) for (File x : l) svuota(x);
        f.delete();
    }
}
