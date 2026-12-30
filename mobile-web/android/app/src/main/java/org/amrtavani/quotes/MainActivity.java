package org.amrtavani.quotes;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.util.Calendar;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WallpaperPlugin.class);
        super.onCreate(savedInstanceState);
        MidnightWallpaperWorker.scheduleNextMidnight(getApplicationContext());
        scheduleDaily418Govindam();
    }

    private void scheduleDaily418Govindam() {
        GovindamAlarmReceiver.scheduleNext418(getApplicationContext());
    }
}