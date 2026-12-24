package fr.mpfabio.intertv;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import java.util.Random;

/** L'affiche du widget, au même trait que celle de l'app : les deux clubs, deux maillots, l'heure ou le score en grand. */
final class Quadro {
    static final int INK = 0xff07080d, ORO = 0xffe0b85c, ROSSO = 0xffd8102a;
    /** Ce que montre l'affiche. Couleurs d'une équipe : {principale, seconde, motif}. */
    static final class Dati {
        String comp = "", destra = "", centro = "", targa = "";
        String[] nomi = {"", ""};
        String[][] fondo = new String[2][], maglie = new String[2][];
        int noi = -1, colore = ORO;
        boolean piena = true;
    }

    private static final String D = "M75 19C58 25 45 31 33 39C20 51 10 74 4 93L39 109C43 101 47 93 51 86C53 118 52 152 48 187Q100 197 152 187C148 152 147 118 149 86C153 93 157 101 161 109L196 93C190 74 180 51 167 39C155 31 142 25 125 19Q100 41 75 19Z",
        SL = "M33 39C20 51 10 74 4 93L39 109C44 99 50 88 55 77C55 60 54 44 57 27Z", SR = "M167 39C180 51 190 74 196 93L161 109C156 99 150 88 145 77C145 60 146 44 143 27Z",
        PIEGHE = "M57 27C54 44 55 60 55 77L51 88M143 27C146 44 145 60 145 77L149 88M55 90C63 96 70 104 74 116M145 90C137 96 130 104 126 116M64 187C65 176 68 168 74 160M134 188C134 176 130 166 124 158M112 191C111 182 112 176 114 170";
    private static Typeface titoli, testi;

    private final Canvas k;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private Quadro(Canvas k) { this.k = k; }

    static void lettere(Context c) {
        if (titoli == null) titoli = Typeface.createFromAsset(c.getAssets(), "dela.ttf");
        if (testi == null) testi = Typeface.createFromAsset(c.getAssets(), "barlow.ttf");
    }

    /** Un cadre arrondi au bord doré ; `dentro` peint l'intérieur. `d` : pixels par dp. */
    static Bitmap cornice(int w, int h, float d, float raggio, java.util.function.Consumer<Canvas> dentro) {
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas k = new Canvas(b);
        Path giro = new Path();
        giro.addRoundRect(0, 0, w, h, raggio, raggio, Path.Direction.CW);
        k.save(); k.clipPath(giro); k.drawColor(INK); dentro.accept(k); k.restore();
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        // Le bord du découpage n'est pas lissé : l'encre puis l'or le recouvrent.
        float f = 3 * d;
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(f); p.setColor(ORO);
        k.drawRoundRect(f / 2, f / 2, w - f / 2, h - f / 2, raggio - f / 2, raggio - f / 2, p);
        return b;
    }

    static Bitmap affiche(Context c, Dati x, int w, int h, float d, float raggio) {
        lettere(c);
        return cornice(w, h, d, raggio, k -> new Quadro(k).dipingi(x, w, h, d));
    }

    static Bitmap vuoto(Context c, String testo, int w, int h, float d, float raggio) {
        lettere(c);
        return cornice(w, h, d, raggio, k -> new Quadro(k).riga(testo, w / 2f, h / 2f + 6 * d, 16 * d, w * .86f, Color.WHITE, Paint.Align.CENTER, testi));
    }

    private void dipingi(Dati x, float w, float h, float d) {
        float su = Math.max(24 * d, Math.min(36 * d, h * .17f)), giu = Math.max(33 * d, Math.min(48 * d, h * .22f)), q = h - su - giu;
        k.save();
        k.clipRect(0, su, w, h - giu);
        scontro(x.fondo, w, su, q);
        float lm = Math.min(w * .39f, q * 1.05f), hm = lm * 204 / 212, y = su + Math.max(5 * d, (q - hm) / 2);
        maglia(x.maglie[0], w * .05f, y, lm, -5);
        maglia(x.maglie[1], w * .95f - lm, y, lm, 5);
        float corpo = Math.min(q * .56f, w * .2f) * (x.centro.length() > 4 ? 1 : 1.16f);
        gigante(x.centro, w / 2, su + q / 2, corpo, w * .66f);
        k.restore();

        float t1 = Math.min(16.5f * d, su * .56f), m = 15 * d;
        p.reset(); p.setAntiAlias(true); p.setTypeface(testi); p.setTextSize(t1);
        float dx = Math.min(w * .6f, p.measureText(x.destra));
        riga(x.comp, m, su / 2 + t1 * .36f + d, t1, w - 2 * m - dx - 10 * d, ORO, Paint.Align.LEFT, testi);
        riga(x.destra, w - m, su / 2 + t1 * .36f + d, t1, w * .6f, Color.WHITE, Paint.Align.RIGHT, testi);

        p.reset(); p.setAntiAlias(true); p.setColor(ORO);
        k.drawRect(0, h - giu, w, h - giu + 3 * d, p);
        // La targa au centre : chaîne avant le match, minute pendant.
        float cy = h - giu / 2 + d * .5f, tt = Math.min(16 * d, giu * .4f), at = giu * .62f, lt = 0;
        if (!x.targa.isEmpty()) {
            p.setTypeface(testi); p.setTextSize(tt);
            lt = Math.min(w * .34f, p.measureText(x.targa)) + 22 * d;
            float s = at * .16f;
            Path f = new Path();
            f.moveTo(w / 2 - lt / 2 + s, cy - at / 2); f.lineTo(w / 2 + lt / 2 + s, cy - at / 2); f.lineTo(w / 2 + lt / 2 - s, cy + at / 2); f.lineTo(w / 2 - lt / 2 - s, cy + at / 2); f.close();
            p.setColor(x.colore);
            if (!x.piena) { p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2 * d); }
            k.drawPath(f, p);
            p.setStyle(Paint.Style.FILL);
            riga(x.targa, w / 2, cy + tt * .36f, tt, w * .34f, !x.piena ? ORO : x.colore == ROSSO ? Color.WHITE : INK, Paint.Align.CENTER, testi);
        }
        float largo = w / 2 - lt / 2 - 22 * d, tn = Math.min(21 * d, giu * .46f);
        for (int i = 0; i < 2; i++) riga(Vignetta.su(x.nomi[i]), i == 0 ? 13 * d : w - 13 * d, cy + tn * .35f, tn, largo, i == x.noi ? ORO : Color.WHITE, i == 0 ? Paint.Align.LEFT : Paint.Align.RIGHT, titoli);
    }

    /** Une ligne de texte, réduite si elle dépasse la place prévue. */
    private void riga(String s, float x, float y, float corpo, float largo, int col, Paint.Align verso, Typeface f) {
        p.reset(); p.setAntiAlias(true); p.setTypeface(f); p.setTextSize(corpo); p.setTextAlign(verso); p.setColor(col);
        float z = largo / Math.max(1, p.measureText(s));
        if (z < 1) { y -= corpo * .35f * (1 - z); p.setTextSize(corpo * z); }
        k.drawText(s, x, y, p);
    }

    private void gigante(String s, float x, float y, float corpo, float largo) {
        p.reset(); p.setAntiAlias(true); p.setTypeface(titoli); p.setTextSize(corpo); p.setTextAlign(Paint.Align.CENTER); p.setLetterSpacing(-.03f);
        float z = Math.min(1, largo / Math.max(1, p.measureText(s)));
        k.save();
        k.translate(x, y); k.rotate(-5); k.skew(-.16f, 0); k.scale(z, z * 1.12f);
        p.setColor(INK); p.setStyle(Paint.Style.STROKE); p.setStrokeJoin(Paint.Join.ROUND); p.setStrokeWidth(corpo * .24f);
        for (int i = 5; i >= 0; i--) k.drawText(s, corpo * .02f * i, corpo * .36f + corpo * .024f * i, p);
        p.setStyle(Paint.Style.FILL); p.setColor(Color.WHITE);
        k.drawText(s, 0, corpo * .36f, p);
        k.restore();
    }

    /** Le fond : chaque club de son côté d'un trait d'encre et d'or. Dessiné sur 720 × 600, comme dans l'app. */
    private void scontro(String[][] t, float w, float su, float q) {
        final float W = 720, H = 600, J = W * .6f, z = Math.max(w / W, q / H);
        k.save();
        k.translate((w - W * z) / 2, su + (q - H * z) / 2); k.scale(z, z);
        for (int n = 0; n < 2; n++) {
            int a = luce(t[n][0]), b = luce(t[n][1]);
            String m = t[n][2];
            Path f = new Path();
            if (n == 1) { f.moveTo(J, 0); f.lineTo(W, 0); f.lineTo(W, H); f.lineTo(W * .42f, H); } else { f.moveTo(0, 0); f.lineTo(J, 0); f.lineTo(W * .42f, H); f.lineTo(0, H); }
            f.close();
            k.save(); k.clipPath(f); k.drawColor(a);
            p.reset(); p.setAntiAlias(true); p.setColor(b);
            k.save(); k.skew(-.18f * W / H, 0);
            if ("r".equals(m)) for (int i = 0; i < 6; i++) { float x = n == 1 ? J + W * .1f * (2 * i + 1) : J - W * .1f * (2 * i + 1); k.drawRect(x, 0, x + W * .1f, H, p); }
            else if ("m".equals(m)) { float x = n == 1 ? J + W * .24f : -W * .4f; k.drawRect(x, 0, x + W * (n == 1 ? .6f : .58f), H, p); }
            else { float x = n == 1 ? J + W * .3f : J - W * .45f; k.drawRect(x, 0, x + W * .12f, H, p); }
            k.restore();
            raggi(n == 1 ? W * .76f : W * .24f, H * .4f, W * .24f, 7 + n);
            for (int g = 0; g < 2; g++) {
                p.setColor(g == 0 ? INK : 0x8cffffff);
                int r = 0;
                for (float y = 0; y < H + 16; y += 13.8f, r++) for (float x = r % 2 * 8; x < W + 16; x += 16) {
                    float u = x / W, v = y / H, s = Math.max(0, g == 0 ? (v - .5f) * 1.5f : .55f - v * 1.5f - (n == 1 ? 1 - u : u) * .9f) * 9.6f;
                    if (s > .5f) k.drawCircle(x, y, s, p);
                }
            }
            k.restore();
        }
        p.reset(); p.setAntiAlias(true); p.setStyle(Paint.Style.STROKE);
        p.setColor(INK); p.setStrokeWidth(15); k.drawLine(J, -9, W * .42f, H + 9, p);
        p.setColor(ORO); p.setStrokeWidth(5.5f); k.drawLine(J, -9, W * .42f, H + 9, p);
        k.restore();
    }

    private void raggi(float cx, float cy, float r0, int seme) {
        Random r = new Random(seme);
        Path s = new Path();
        for (int i = 0; i < 40; i++) {
            double g = (i + r.nextDouble() * .9) / 40 * Math.PI * 2, u = (.3 + r.nextDouble() * 1.1) * .9 / 40 * 1.2, d = r0 * (.85 + r.nextDouble() * .6);
            s.moveTo(cx + (float) (Math.cos(g) * d), cy + (float) (Math.sin(g) * d));
            s.lineTo(cx + (float) (Math.cos(g - u) * 1600), cy + (float) (Math.sin(g - u) * 1600));
            s.lineTo(cx + (float) (Math.cos(g + u) * 1600), cy + (float) (Math.sin(g + u) * 1600));
            s.close();
        }
        p.setColor(0x9e07080d);
        k.drawPath(s, p);
    }

    /** Le maillot de l'app, dessiné sur 212 × 204. */
    private void maglia(String[] t, float x, float y, float largo, float giro) {
        int a = luce(t[0]), b = luce(t[1]);
        String m = t[2];
        Path sagoma = path(D);
        k.save();
        k.translate(x, y); k.scale(largo / 212, largo / 212); k.rotate(giro, 106, 102); k.translate(6, 0);
        p.reset(); p.setAntiAlias(true); p.setColor(INK);
        k.save(); k.translate(9, 11); tratto(INK, 13); k.drawPath(sagoma, p); p.setStyle(Paint.Style.FILL); k.drawPath(sagoma, p); k.restore();
        tratto(INK, 13); k.drawPath(sagoma, p); k.drawPath(path("M74 19Q100 6 126 19"), p);
        pieno(INK); k.drawPath(path("M74 19Q100 5 126 19Q100 42 74 19Z"), p);
        k.save(); k.clipPath(sagoma);
        if ("r".equals(m)) righe(48, 8, a, b);
        else {
            pieno(a); k.drawRect(0, 0, 200, 200, p); pieno(b);
            if ("m".equals(m)) k.drawRect(100, 0, 200, 200, p);
            else if ("c".equals(m)) for (int i = 70; i < 170; i += 30) k.drawRect(0, i, 200, i + 14, p);
        }
        for (int n = 0; n < 2; n++) {
            boolean s = n == 0;
            k.save(); k.clipPath(path(s ? SL : SR));
            pieno("r".equals(m) || !s && "m".equals(m) ? b : a); k.drawRect(0, 0, 200, 200, p);
            if ("r".equals(m)) { k.save(); k.rotate(s ? 24 : -24, s ? 20 : 180, 60); righe(s ? -19 : 141, 7, a, b); k.restore(); }
            tratto(b, 13); k.drawPath(path(s ? "M1 91L43 110" : "M199 91L157 110"), p);
            tratto(INK, 3.5f); k.drawPath(path(s ? "M8 84L50 101" : "M192 84L150 101"), p);
            k.restore();
        }
        pieno(0x4207080d); k.drawPath(path("M200 0L200 200L128 200C140 160 138 120 134 84C140 60 138 40 132 0Z"), p);
        pieno(0x8007080d);
        int q = 0;
        for (float v = 20; v < 200; v += 5.2f, q++) for (float u = 96 + q % 2 * 3; u < 200; u += 6) { float r = Math.min(3, Math.max(0, (u - 112) / 78) * 2.7f); if (r > .4f) k.drawCircle(u, v, r, p); }
        pieno(0x57ffffff); k.drawPath(path("M60 36C58 60 60 78 66 96C64 124 62 150 60 176L70 178C72 150 74 124 74 98C69 78 68 58 70 34Z"), p);
        tratto(INK, 3.5f); k.drawPath(path(PIEGHE), p);
        k.restore();
        Path collo = path("M75 21Q100 45 125 21");
        tratto(INK, 13); k.drawPath(collo, p);
        tratto(b, 6.5f); k.drawPath(collo, p);
        k.restore();
    }
    private void righe(float x, int n, int a, int b) { for (int j = 0; j < n; j++) { pieno(j % 2 == 1 ? a : b); k.drawRect(x + j * 13, -60, x + j * 13 + 13.4f, 260, p); } }
    private void pieno(int c) { p.reset(); p.setAntiAlias(true); p.setColor(c); }
    private void tratto(int c, float s) { pieno(c); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(s); p.setStrokeJoin(Paint.Join.ROUND); p.setStrokeCap(Paint.Cap.ROUND); }

    /** Lit un tracé SVG réduit à M, L, C, Q et Z. */
    private static Path path(String d) {
        Path f = new Path();
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("([MLCQZ])([^MLCQZ]*)").matcher(d);
        while (m.find()) {
            String[] s = m.group(2).trim().split("[ ,]+");
            float[] v = new float[6];
            for (int i = 0; i < s.length && i < 6; i++) if (!s[i].isEmpty()) v[i] = Float.parseFloat(s[i]);
            switch (m.group(1)) {
                case "M": f.moveTo(v[0], v[1]); break;
                case "L": f.lineTo(v[0], v[1]); break;
                case "C": f.cubicTo(v[0], v[1], v[2], v[3], v[4], v[5]); break;
                case "Q": f.quadTo(v[0], v[1], v[2], v[3]); break;
                default: f.close();
            }
        }
        return f;
    }
    /** Le noir pur se perdrait dans l'encre ; le presque blanc devient blanc. */
    private static int luce(String s) {
        int c = Vignetta.colore(s), r = Color.red(c), g = Color.green(c), b = Color.blue(c);
        return r < 16 && g < 16 && b < 16 ? 0xff15171f : r > 225 && g > 225 && b > 225 ? 0xffffffff : c;
    }
}
