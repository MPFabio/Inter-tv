package fr.mpfabio.intertv;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import java.util.Locale;
import java.util.Random;

/** Les dessins des avis, au trait des animations de l'app : rayures du club, encre, trames de points et lettres d'affiche. */
final class Vignetta {
    static final int PALLA = 0, CARTA = 1, ANNULLATA = 2, OROLOGIO = 3;
    private static final int INK = 0xff07080d, ORO = 0xffe0b85c, L = 1000, A = 500;
    private static Typeface lettere;
    private final Canvas k;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final float l, a;

    private Vignetta(Bitmap b) { k = new Canvas(b); l = b.getWidth(); a = b.getHeight(); }

    /** L'image large d'un avis : un titre géant, un dessin, et un bandeau avec un texte de chaque côté. Nulle si le téléphone manque de mémoire. */
    static Bitmap grande(Context c, String[] tinta, boolean nostra, String titolo, String sinistra, String destra, int simbolo) {
        try {
            if (lettere == null) lettere = Typeface.createFromAsset(c.getAssets(), "dela.ttf");
            Bitmap b = Bitmap.createBitmap(L, A, Bitmap.Config.ARGB_8888);
            Vignetta v = new Vignetta(b);
            float x = L * .79f, y = A * .4f;
            v.tela(tinta, nostra, x, y);
            v.simbolo(simbolo, x, y, 108);
            v.scritta(titolo, L * .045f, A * .56f, 170, L * .6f, Color.WHITE, 1.35f, true, false);
            v.fascia(A * .74f, 98, nostra ? ORO : Color.WHITE);
            v.scritta(sinistra, L * .05f, A * .74f + 119, 60, L * .62f, Color.WHITE, 1.15f, false, false);
            v.scritta(destra, L * .955f, A * .74f + 26, 72, L * .25f, nostra ? ORO : Color.WHITE, 1.15f, false, true);
            return b;
        } catch (RuntimeException | OutOfMemoryError e) { return null; }
    }

    /** La bannière qui surgit en haut de l'écran : titre et dessin à gauche, texte et score à droite. */
    static Bitmap striscia(Context c, String[] tinta, boolean nostra, String titolo, String sinistra, String destra, int simbolo) {
        try {
            if (lettere == null) lettere = Typeface.createFromAsset(c.getAssets(), "dela.ttf");
            Bitmap b = Bitmap.createBitmap(L, 236, Bitmap.Config.ARGB_8888);
            Vignetta v = new Vignetta(b);
            v.p.setAntiAlias(true);
            Path f = new Path();
            f.addRoundRect(0, 0, L, 236, 34, 34, Path.Direction.CW);
            v.k.clipPath(f);
            v.tela(tinta, nostra, 118, 112);
            v.simbolo(simbolo, 112, 112, simbolo == CARTA ? 62 : 74);
            v.scritta(titolo, 214, 176, 122, 372, Color.WHITE, 1.3f, true, false);
            Path s = new Path();
            s.moveTo(640, -8); s.lineTo(L + 20, -8); s.lineTo(L + 20, 250); s.lineTo(586, 250); s.close();
            v.p.reset(); v.p.setAntiAlias(true); v.p.setColor(INK); v.k.drawPath(s, v.p);
            v.p.setStyle(Paint.Style.STROKE); v.p.setStrokeWidth(8); v.p.setColor(nostra ? ORO : Color.WHITE); v.k.drawPath(s, v.p); v.p.setStyle(Paint.Style.FILL);
            v.scritta(destra, 660, 118, 78, 300, nostra ? ORO : Color.WHITE, 1.15f, false, false);
            v.scritta(sinistra, 640, 206, 44, 338, Color.WHITE, 1.2f, false, false);
            return b;
        } catch (RuntimeException | OutOfMemoryError e) { return null; }
    }

    /** La petite image, à droite du texte quand l'avis est replié. */
    static Bitmap piccola(String[] tinta, boolean nostra, int simbolo) {
        try {
            Bitmap b = Bitmap.createBitmap(256, 256, Bitmap.Config.ARGB_8888);
            Vignetta v = new Vignetta(b);
            v.tela(tinta, nostra, 128, 128);
            v.simbolo(simbolo, 128, 128, 78);
            return b;
        } catch (RuntimeException | OutOfMemoryError e) { return null; }
    }

    private static int colore(String s) {
        if (s.length() == 4) s = "#" + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
        try { return Color.parseColor(s); } catch (IllegalArgumentException e) { return 0xff56617a; }
    }
    private static int scuro(int c, float t) { return Color.rgb(Math.round(Color.red(c) * (1 - t)), Math.round(Color.green(c) * (1 - t)), Math.round(Color.blue(c) * (1 - t))); }

    /** Le fond : couleurs de l'équipe, assombries quand ce n'est pas la nôtre. */
    private void tela(String[] t, boolean nostra, float cx, float cy) {
        int x = colore(t[0]), y = colore(t[1]);
        if (!nostra) { x = scuro(x, .38f); y = scuro(y, .45f); }
        if ((y & 0xffffff) == 0) y = 0xff15171f;
        k.drawColor(x);
        p.setStyle(Paint.Style.FILL);
        p.setColor(y);
        k.save();
        k.skew(-.2f, 0);
        if ("r".equals(t[2])) for (float u = -.05f; u < 1.4f; u += .2f) k.drawRect(l * u, 0, l * (u + .1f), a, p);
        else if ("m".equals(t[2])) k.drawRect(l * .55f, 0, l * 1.6f, a, p);
        else { k.drawRect(l * .02f, 0, l * .095f, a, p); k.drawRect(l * .115f, 0, l * .135f, a, p); }
        k.restore();
        raggi(cx, cy);
        punti(INK, false);
        punti(0x8cffffff, true);
    }

    private void raggi(float cx, float cy) {
        Random r = new Random(7);
        Path s = new Path();
        float q = l * .142f;
        for (int i = 0; i < 46; i++) {
            double g = (i + r.nextDouble() * .9) / 46 * Math.PI * 2, w = (.3 + r.nextDouble() * 1.1) * .047, d = q * (.85 + r.nextDouble() * .6);
            s.moveTo(cx + (float) (Math.cos(g) * d), cy + (float) (Math.sin(g) * d));
            s.lineTo(cx + (float) (Math.cos(g - w / 2) * 1600), cy + (float) (Math.sin(g - w / 2) * 1600));
            s.lineTo(cx + (float) (Math.cos(g + w / 2) * 1600), cy + (float) (Math.sin(g + w / 2) * 1600));
            s.close();
        }
        p.setColor(0x9907080d);
        k.drawPath(s, p);
    }

    /** Trame de points, grosse dans un coin et qui s'éteint vers l'autre. */
    private void punti(int col, boolean alto) {
        float passo = Math.max(9, l / 60);
        p.setColor(col);
        int n = 0;
        for (float y = 0; y < a + passo; y += passo * .86f, n++) for (float x = n % 2 * passo / 2; x < l + passo; x += passo) {
            float u = x / l, v = y / a, s = Math.max(0, alto ? .5f - v * 1.4f - u * .7f : (u * .4f + v - .62f) * 1.05f) * passo * .6f;
            if (s > .6f) k.drawCircle(x, y, Math.min(s, passo * .62f), p);
        }
    }

    private void scritta(String s, float x, float y, float corpo, float largo, int col, float alto, boolean contorno, boolean destra) {
        p.reset(); p.setAntiAlias(true);
        p.setTypeface(lettere); p.setTextSize(corpo); p.setTextAlign(destra ? Paint.Align.RIGHT : Paint.Align.LEFT);
        float z = Math.min(1, largo / Math.max(1, p.measureText(s)));
        k.save();
        k.translate(x, y); k.rotate(-6.25f); k.skew(-.16f, 0); k.scale(z, z * alto);
        if (contorno) {
            p.setColor(INK); p.setStyle(Paint.Style.STROKE); p.setStrokeJoin(Paint.Join.ROUND); p.setStrokeWidth(corpo * .24f);
            for (int i = 5; i >= 0; i--) k.drawText(s, corpo * .018f * i, corpo * .02f * i, p);
            p.setStyle(Paint.Style.FILL);
        }
        p.setColor(col);
        k.drawText(s, 0, 0, p);
        k.restore();
    }

    private void fascia(float y, float h, int filo) {
        Path s = new Path();
        s.moveTo(-20, y + 55); s.lineTo(l + 20, y - 55); s.lineTo(l + 20, y - 55 + h); s.lineTo(-20, y + 55 + h); s.close();
        p.reset(); p.setAntiAlias(true); p.setColor(INK); k.drawPath(s, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(7.5f); p.setColor(filo); k.drawPath(s, p);
        p.setStyle(Paint.Style.FILL);
    }

    private void simbolo(int quale, float x, float y, float r) {
        if (quale == CARTA) { carta(x, y, r); return; }
        if (quale == OROLOGIO) { orologio(x, y, r); return; }
        palla(x, y, r);
        if (quale != ANNULLATA) return;
        p.reset(); p.setAntiAlias(true); p.setStyle(Paint.Style.STROKE); p.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < 2; i++) {
            p.setStrokeWidth(r * (i == 0 ? .5f : .26f)); p.setColor(i == 0 ? INK : 0xffff3b4e);
            k.drawLine(x - r, y - r, x + r, y + r, p); k.drawLine(x + r, y - r, x - r, y + r, p);
        }
        p.setStyle(Paint.Style.FILL);
    }

    private void carta(float x, float y, float r) {
        k.save();
        k.translate(x, y); k.rotate(10);
        p.reset(); p.setAntiAlias(true); p.setColor(INK);
        k.drawRoundRect(-r * .86f, -r * 1.16f, r * 1.02f, r * 1.36f, r * .2f, r * .2f, p);
        p.setColor(0xfff0142f); k.drawRoundRect(-r * .72f, -r * 1.02f, r * .72f, r * 1.02f, r * .12f, r * .12f, p);
        Path s = new Path();
        s.moveTo(-r * .72f, -r * .9f); s.lineTo(-r * .1f, -r * 1.02f); s.lineTo(-r * .4f, r * 1.02f); s.lineTo(-r * .72f, r * .9f); s.close();
        p.setColor(0x47ffffff); k.drawPath(s, p);
        k.restore();
    }

    private void orologio(float x, float y, float r) {
        p.reset(); p.setAntiAlias(true); p.setColor(INK);
        k.drawCircle(x + r * .09f, y + r * .12f, r * 1.1f, p); k.drawCircle(x, y, r * 1.1f, p);
        p.setColor(ORO); k.drawCircle(x, y, r, p);
        p.setColor(INK); k.drawCircle(x, y, r * .84f, p);
        p.setColor(Color.WHITE); k.drawCircle(x, y, r * .76f, p);
        p.setColor(INK); p.setStyle(Paint.Style.STROKE); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeWidth(r * .15f);
        k.drawLine(x, y, x, y - r * .5f, p); k.drawLine(x, y, x + r * .36f, y + r * .2f, p);
        p.setStyle(Paint.Style.FILL);
    }

    private void palla(float x, float y, float r) {
        p.reset(); p.setAntiAlias(true); p.setColor(INK);
        k.drawCircle(x + r * .09f, y + r * .12f, r * 1.08f, p);
        k.save();
        k.translate(x, y); k.rotate(23);
        p.setColor(Color.WHITE); k.drawCircle(0, 0, r, p);
        k.save();
        Path giro = new Path();
        giro.addCircle(0, 0, r, Path.Direction.CW);
        k.clipPath(giro);
        p.setColor(INK);
        pentagono(0, 0, r * .34f, Math.PI / 2, 1);
        for (int i = 0; i < 5; i++) {
            double b = -Math.PI / 2 + i / 5.0 * Math.PI * 2, m = b + Math.PI / 5;
            Path s = new Path();
            s.moveTo((float) Math.cos(b) * r * .33f, (float) Math.sin(b) * r * .33f);
            s.lineTo((float) Math.cos(b) * r * .62f, (float) Math.sin(b) * r * .62f);
            s.lineTo((float) Math.cos(b + .33) * r * .8f, (float) Math.sin(b + .33) * r * .8f);
            s.moveTo((float) Math.cos(b) * r * .62f, (float) Math.sin(b) * r * .62f);
            s.lineTo((float) Math.cos(b - .33) * r * .8f, (float) Math.sin(b - .33) * r * .8f);
            p.setStyle(Paint.Style.STROKE); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeWidth(r * .07f);
            k.drawPath(s, p);
            p.setStyle(Paint.Style.FILL);
            pentagono((float) Math.cos(m) * r * .93f, (float) Math.sin(m) * r * .93f, r * .36f, m, .55f);
        }
        k.restore();
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(r * .13f); k.drawCircle(0, 0, r, p);
        p.setStyle(Paint.Style.FILL);
        k.restore();
    }

    private void pentagono(float x, float y, float s, double giro, float stretto) {
        Path q = new Path();
        for (int i = 0; i < 5; i++) {
            double b = i / 5.0 * Math.PI * 2 + Math.PI;
            float u = (float) Math.cos(b) * s, v = (float) Math.sin(b) * s;
            if (i == 0) q.moveTo(u, v); else q.lineTo(u, v);
        }
        q.close();
        Matrix m = new Matrix();
        m.setScale(stretto, 1); m.postRotate((float) Math.toDegrees(giro)); m.postTranslate(x, y);
        q.transform(m);
        k.drawPath(q, p);
    }

    /** Majuscules, et le dernier mot de chaque nom reste lisible. */
    static String su(String s) { return s.toUpperCase(Locale.ITALY).replace('’', '\''); }
}
