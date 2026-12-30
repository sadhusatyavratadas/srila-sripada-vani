package org.amrtavani.quotes;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.WallpaperManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Base64;
import java.util.Calendar;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AmrtavaniWallpaper")
public class WallpaperPlugin extends Plugin {

    @PluginMethod
    public void applyBase64Wallpaper(PluginCall call) {
        String base64Data = call.getString("base64");
        String target = call.getString("target", "both"); // "both", "lock", "home"
        if (base64Data == null || base64Data.isEmpty()) {
            call.reject("Missing base64 image payload");
            return;
        }
        try {
            String cleanBase64 = base64Data.contains(",") ? base64Data.split(",")[1] : base64Data;
            byte[] decoded = Base64.decode(cleanBase64, Base64.DEFAULT);
            Bitmap bitmap = BitmapFactory.decodeByteArray(decoded, 0, decoded.length);

            WallpaperManager wm = WallpaperManager.getInstance(getContext());
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                if ("lock".equals(target)) {
                    wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK);
                } else if ("home".equals(target)) {
                    wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM);
                } else {
                    wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM);
                    wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK);
                }
            } else {
                wm.setBitmap(bitmap);
            }
            JSObject ret = new JSObject();
            ret.put("applied", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Failed to set wallpaper: " + e.getMessage());
        }
    }

    @PluginMethod
    public void savePreferences(PluginCall call) {
        android.content.SharedPreferences prefs = getContext()
            .getSharedPreferences("amrtavani_prefs", android.content.Context.MODE_PRIVATE);
        android.content.SharedPreferences.Editor editor = prefs.edit();
        if (call.getData().has("apiBaseUrl")) {
            editor.putString("api_base_url", call.getString("apiBaseUrl"));
        }
        if (call.getData().has("wallpaperTarget")) {
            editor.putString("wallpaper_target", call.getString("wallpaperTarget"));
        }
        if (call.getData().has("locIndex")) {
            editor.putInt("loc_index", call.getInt("locIndex", 0));
        }
        if (call.getData().has("colorMode")) {
            editor.putString("color_mode", call.getString("colorMode"));
        }
        if (call.getData().has("lockedPaletteIndex")) {
            editor.putInt("locked_palette_index", call.getInt("lockedPaletteIndex", 0));
        }
        editor.apply();
        JSObject ret = new JSObject();
        ret.put("saved", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void scheduleGayatriReminders(PluginCall call) {
        String pratah = call.getString("pratah", "06:10");
        String madhyahna = call.getString("madhyahna", "11:54");
        String sayam = call.getString("sayam", "17:26");

        scheduleDailyAlarm(1001, pratah, "Prātaḥ Gāyatrī Time", "Morning Sandhyā window has begun.");
        scheduleDailyAlarm(1002, madhyahna, "Madhyāhna Gāyatrī Time", "Noon Sandhyā window has begun.");
        scheduleDailyAlarm(1003, sayam, "Sāyaṁ Gāyatrī Time", "Evening Sandhyā window has begun.");
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PluginMethod
    public void cancelGayatriReminders(PluginCall call) {
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (am != null) {
            for (int id = 1001; id <= 1003; id++) {
                Intent intent = new Intent(getContext(), GayatriReminderReceiver.class);
                PendingIntent pi = PendingIntent.getBroadcast(
                    getContext(), id, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                am.cancel(pi);
            }
        }
        call.resolve(new JSObject().put("cancelled", true));
    }

    @PluginMethod
    public void scheduleGovindamAlarm(PluginCall call) {
        GovindamAlarmReceiver.scheduleNext418(getContext());
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PluginMethod
    public void cancelGovindamAlarm(PluginCall call) {
        GovindamAlarmReceiver.cancel418(getContext());
        call.resolve(new JSObject().put("cancelled", true));
    }

    @PluginMethod
    public void scheduleSadhanaReminders(PluginCall call) {
        scheduleDailyAlarm(2001, "04:25", "4:25 AM — Maṅgala Ārati", "Time for Maṅgala Ārati.");
        scheduleDailyAlarm(2002, "05:00", "5:00 AM — Japa Meditation", "Time for Japa Meditation.");
        scheduleDailyAlarm(2003, "06:30", "6:30 AM — Śrīmad Bhāgavatam Class", "Time for Śrīmad Bhāgavatam Class.");
        scheduleDailyAlarm(2004, "18:30", "6:30 PM — Śrīmad Bhagavad Gītā Class", "Time for Śrīmad Bhagavad Gītā Class.");
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PluginMethod
    public void cancelSadhanaReminders(PluginCall call) {
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (am != null) {
            for (int id = 2001; id <= 2004; id++) {
                Intent intent = new Intent(getContext(), GayatriReminderReceiver.class);
                PendingIntent pi = PendingIntent.getBroadcast(
                    getContext(), id, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                am.cancel(pi);
            }
        }
        call.resolve(new JSObject().put("cancelled", true));
    }

    private void scheduleDailyAlarm(int reqCode, String hhmm, String title, String body) {
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (am == null || hhmm == null || !hhmm.contains(":")) return;
        String[] parts = hhmm.trim().split(":");
        int hour = Integer.parseInt(parts[0]);
        int minute = Integer.parseInt(parts[1]);

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }

        Intent intent = new Intent(getContext(), GayatriReminderReceiver.class);
        intent.putExtra("title", title);
        intent.putExtra("body", body);
        intent.putExtra("notifId", reqCode);

        PendingIntent pi = PendingIntent.getBroadcast(
            getContext(), reqCode, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        am.setRepeating(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
    }
}