package space.makz.syndo.preview;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Keeps a call going while SEND is in the background or the screen is locked.
 *
 * The call itself runs in the WebView. Without this service Android silences the microphone as soon as the app leaves
 * the screen (Android 11+) and may freeze or kill the app. While a call is on, this foreground service shows an
 * ongoing "In a call" notification (tap to return, Mute and Leave buttons) and holds a CPU and Wi-Fi lock so audio
 * keeps flowing with the screen off. The page starts, updates and stops it through MainActivity.
 */
public class CallService extends Service {
    static final String START = "start", STOP = "stop", MUTE = "mute", LEAVE = "leave";
    private static final int ID = 4100;
    private PowerManager.WakeLock cpu;
    private WifiManager.WifiLock wifi;
    static volatile boolean running;

    /** Start or update the ongoing call notification. */
    static void show(Context c, String title, String sub, boolean muted) {
        Intent i = new Intent(c, CallService.class).setAction(START).putExtra("title", title).putExtra("sub", sub).putExtra("muted", muted);
        try { c.startForegroundService(i); } catch (Exception ignored) { /* not allowed right now (app not in front): the call still runs while visible */ }
    }
    static void hide(Context c) { if (running) c.startService(new Intent(c, CallService.class).setAction(STOP)); }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? STOP : String.valueOf(intent.getAction());
        switch (action) {
            case START: {
                Notification n = notification(intent.getStringExtra("title"), intent.getStringExtra("sub"), intent.getBooleanExtra("muted", false));
                if (Build.VERSION.SDK_INT >= 30) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
                else startForeground(ID, n);
                running = true;
                hold();
                break;
            }
            case MUTE: case LEAVE:
                // The buttons on the notification: the page does the work (and tells us to update or stop).
                if (!MainActivity.callAction(action) && LEAVE.equals(action)) stopCall();
                break;
            default: stopCall();
        }
        return START_NOT_STICKY;
    }

    private Notification notification(String title, String sub, boolean muted) {
        SENDApp.ensureChannel(this);
        PendingIntent open = PendingIntent.getActivity(this, 1, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        PendingIntent mute = PendingIntent.getService(this, 2, new Intent(this, CallService.class).setAction(MUTE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        PendingIntent leave = PendingIntent.getService(this, 3, new Intent(this, CallService.class).setAction(LEAVE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, SENDApp.CALL_ONGOING)
            .setSmallIcon(R.drawable.ic_stat_send).setColor(0xFF23A55A)
            .setContentTitle(title == null || title.isEmpty() ? "In a call" : title)
            .setContentText(muted ? "In a call · muted" : (sub == null || sub.isEmpty() ? "In a call" : sub))
            .setCategory(Notification.CATEGORY_CALL).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(true).setUsesChronometer(true)
            .setContentIntent(open)
            .addAction(new Notification.Action.Builder(null, muted ? "Unmute" : "Mute", mute).build())
            .addAction(new Notification.Action.Builder(null, "Leave", leave).build())
            .build();
    }

    /** CPU and Wi-Fi stay awake while the call is on, so audio keeps flowing with the screen off. */
    private void hold() {
        if (cpu == null) {
            PowerManager pm = getSystemService(PowerManager.class);
            if (pm != null) { cpu = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SEND:call"); cpu.setReferenceCounted(false); }
        }
        if (cpu != null && !cpu.isHeld()) cpu.acquire(6 * 60 * 60 * 1000L); // a long call, but never forever
        if (wifi == null) {
            WifiManager wm = getApplicationContext().getSystemService(WifiManager.class);
            if (wm != null) { wifi = wm.createWifiLock(Build.VERSION.SDK_INT >= 29 ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY : WifiManager.WIFI_MODE_FULL_HIGH_PERF, "SEND:call"); wifi.setReferenceCounted(false); }
        }
        if (wifi != null && !wifi.isHeld()) wifi.acquire();
    }
    private void release() {
        if (cpu != null && cpu.isHeld()) cpu.release();
        if (wifi != null && wifi.isHeld()) wifi.release();
    }
    private void stopCall() {
        running = false;
        release();
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    /** Swiped away from recent apps: the call (which lives in the app's window) is gone, so is this. */
    @Override public void onTaskRemoved(Intent rootIntent) { stopCall(); super.onTaskRemoved(rootIntent); }
    @Override public void onDestroy() { running = false; release(); super.onDestroy(); }
    @Override public IBinder onBind(Intent intent) { return null; }

    /** Only used to stop the ringing notification when the person answers from inside the app. */
    static void cancelRing(Context c, String channelId) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null && channelId != null) nm.cancel("call:" + channelId, 2);
    }
}
