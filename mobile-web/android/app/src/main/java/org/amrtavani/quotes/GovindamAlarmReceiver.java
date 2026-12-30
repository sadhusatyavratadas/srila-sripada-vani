package org.amrtavani.quotes;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.MediaPlayer;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import java.util.Calendar;

public class GovindamAlarmReceiver extends BroadcastReceiver {
    private static final String CHANNEL_ID = "sripada_vani_govindam_418";
    private static MediaPlayer mediaPlayer;

    @Override
    public void onReceive(Context context, Intent intent) {
        if ("STOP_GOVINDAM".equals(intent.getAction())) {
            stopPlayer();
            return;
        }

        stopPlayer();
        scheduleNext418(context);
        mediaPlayer = MediaPlayer.create(context.getApplicationContext(), R.raw.govindam_418);
        if (mediaPlayer != null) {
            mediaPlayer.setOnCompletionListener(mp -> stopPlayer());
            mediaPlayer.start();
        }

        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "4:18 AM Govindam Ādi Puruṣam",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Daily 4:18 AM Govindam Ādi Puruṣam wake-up prayer");
            nm.createNotificationChannel(channel);
        }

        Intent stopIntent = new Intent(context, GovindamAlarmReceiver.class);
        stopIntent.setAction("STOP_GOVINDAM");
        PendingIntent stopPi = PendingIntent.getBroadcast(
            context, 4181, stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentPi = PendingIntent.getActivity(
            context, 4180, launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("4:18 AM — Govindam Ādi Puruṣam")
            .setContentText("Tap Stop to silence")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(contentPi)
            .addAction(android.R.drawable.ic_media_pause, "Stop", stopPi);

        nm.notify(4180, builder.build());
    }

    public static void scheduleNext418(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 4);
        cal.set(Calendar.MINUTE, 18);
        cal.set(Calendar.SECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }
        Intent intent = new Intent(context, GovindamAlarmReceiver.class);
        PendingIntent pi = PendingIntent.getBroadcast(
            context, 4180, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
            }
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
        }
    }

    public static void cancel418(Context context) {
        stopPlayer();
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent intent = new Intent(context, GovindamAlarmReceiver.class);
        PendingIntent pi = PendingIntent.getBroadcast(
            context, 4180, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        am.cancel(pi);
    }

    private static void stopPlayer() {
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) mediaPlayer.stop();
                mediaPlayer.release();
            } catch (Exception ignored) {}
            mediaPlayer = null;
        }
    }
}
