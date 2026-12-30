package org.amrtavani.quotes;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import java.util.Calendar;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WallpaperPlugin.class);
        super.onCreate(savedInstanceState);
        MidnightWallpaperWorker.scheduleNextMidnight(getApplicationContext());
        scheduleDaily418Govindam();

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().evaluateJavascript(
                        "(function(){ return (window.__amrtavaniHandleBack && window.__amrtavaniHandleBack()) ? 'handled' : 'exit'; })()",
                        value -> {
                            if (!"\"handled\"".equals(value)) {
                                finish();
                            }
                        }
                    );
                } else {
                    finish();
                }
            }
        });
    }

    private void scheduleDaily418Govindam() {
        GovindamAlarmReceiver.scheduleNext418(getApplicationContext());
    }
}