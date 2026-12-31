package org.amrtavani.quotes;

import android.app.WallpaperManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.*;
import android.os.Build;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import androidx.annotation.NonNull;
import androidx.work.*;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

public class MidnightWallpaperWorker extends Worker {

    public MidnightWallpaperWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        try {
            SharedPreferences prefs = getApplicationContext().getSharedPreferences("amrtavani_prefs", Context.MODE_PRIVATE);
            String target = prefs.getString("wallpaper_target", "both");

            String supabaseUrl = "https://bsgfernznujhahzuaxnh.supabase.co/rest/v1/daily_quotes?select=*&order=quote_date.desc&limit=1";
            String supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzZ2Zlcm56bnVqaGFoenVheG5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg3MTg1MzksImV4cCI6MjExNDI5NDUzOX0.-9TbgwMgOwHHYapRcpSkybZttH2ukefaxS9zSInln8o";
            URL url = new URL(supabaseUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("apikey", supabaseKey);
            conn.setRequestProperty("Authorization", "Bearer " + supabaseKey);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(15000);

            BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) sb.append(line);
            reader.close();

            org.json.JSONArray arr = new org.json.JSONArray(sb.toString());
            if (arr.length() > 0) {
                JSONObject q = arr.getJSONObject(0);
                String quoteText = "“" + q.getString("exact_quote") + "”";
                String sourceTitle = q.optString("source_title", "");

                Bitmap photoBmp = null;
                String imgUrl = q.optString("photo_url", "");
                if (!imgUrl.isEmpty() && !"null".equals(imgUrl)) {
                    try (InputStream is = new URL(imgUrl).openStream()) {
                        photoBmp = BitmapFactory.decodeStream(is);
                    } catch (Exception ignored) {}
                }

                Bitmap wallpaper = renderWallpaper(quoteText, sourceTitle, photoBmp);
                WallpaperManager wm = WallpaperManager.getInstance(getApplicationContext());
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    int flags = WallpaperManager.FLAG_SYSTEM | WallpaperManager.FLAG_LOCK;
                    if ("lock".equals(target)) flags = WallpaperManager.FLAG_LOCK;
                    if ("home".equals(target)) flags = WallpaperManager.FLAG_SYSTEM;
                    wm.setBitmap(wallpaper, null, true, flags);
                } else {
                    wm.setBitmap(wallpaper);
                }
            }
        } catch (Exception ignored) {
        } finally {
            scheduleNextMidnight(getApplicationContext());
        }
        return Result.success();
    }

    private Bitmap renderWallpaper(String quote, String source, Bitmap photo) {
        int w = 1080, h = 2400;
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        canvas.drawColor(Color.parseColor("#FAF6EE"));

        Paint accent = new Paint();
        accent.setColor(Color.parseColor("#1B4332"));
        canvas.drawRect(0, 0, w, 28, accent);

        TextPaint titlePaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        titlePaint.setColor(Color.parseColor("#1B4332"));
        titlePaint.setTextSize(42f);
        titlePaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        titlePaint.setTextAlign(Paint.Align.CENTER);
        canvas.drawText("अमृत वाणी  •  AMṚTA VĀṆĪ", w / 2f, 220f, titlePaint);

        int textTop = 520;
        if (photo != null) {
            Rect dest = new Rect(160, 320, 920, 1080);
            canvas.drawBitmap(photo, null, dest, null);
            textTop = 1180;
        }

        TextPaint quotePaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        quotePaint.setColor(Color.parseColor("#222624"));
        quotePaint.setTextSize(44f);
        quotePaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.NORMAL));

        StaticLayout layout = StaticLayout.Builder.obtain(quote, 0, quote.length(), quotePaint, 880)
                .setAlignment(Layout.Alignment.ALIGN_CENTER)
                .setLineSpacing(12f, 1.0f)
                .build();
        canvas.save();
        canvas.translate(100f, textTop);
        layout.draw(canvas);
        canvas.restore();

        TextPaint attrPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        attrPaint.setColor(Color.parseColor("#1B4332"));
        attrPaint.setTextSize(30f);
        attrPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        attrPaint.setTextAlign(Paint.Align.CENTER);
        canvas.drawText("His Divine Grace Bhaktisvarūpa Dāmodara Swami Maharaj", w / 2f, textTop + layout.getHeight() + 90f, attrPaint);

        return bmp;
    }

    public static void scheduleNextMidnight(Context context) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nextMidnight = now.toLocalDate().atTime(8, 35);
        if (!nextMidnight.isAfter(now)) {
            nextMidnight = nextMidnight.plusDays(1);
        }
        long delayMs = Duration.between(now, nextMidnight).toMillis();

        OneTimeWorkRequest req = new OneTimeWorkRequest.Builder(MidnightWallpaperWorker.class)
                .setInitialDelay(delayMs, TimeUnit.MILLISECONDS)
                .build();
        WorkManager.getInstance(context).enqueueUniqueWork(
                "amrtavani_midnight_wallpaper",
                ExistingWorkPolicy.REPLACE,
                req
        );
    }
}