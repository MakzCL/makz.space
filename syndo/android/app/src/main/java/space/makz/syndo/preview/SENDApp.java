package space.makz.syndo.preview;

import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;

/** Starts Firebase from build settings (no google-services.json needed); push stays off when they're empty. */
public class SENDApp extends Application {
    static final String CHANNEL = "messages";
    /** The quiet "In a call" notification, and incoming calls (rings with the phone's ringtone). */
    static final String CALL_ONGOING = "call_ongoing", CALLS = "calls_ring";
    static boolean pushConfigured() { return !BuildConfig.FCM_APP_ID.isEmpty() && !BuildConfig.FCM_API_KEY.isEmpty() && !BuildConfig.FCM_PROJECT_ID.isEmpty(); }

    @Override public void onCreate() {
        super.onCreate();
        if (pushConfigured() && FirebaseApp.getApps(this).isEmpty()) {
            FirebaseApp.initializeApp(this, new FirebaseOptions.Builder()
                .setApplicationId(BuildConfig.FCM_APP_ID).setApiKey(BuildConfig.FCM_API_KEY)
                .setProjectId(BuildConfig.FCM_PROJECT_ID).setGcmSenderId(BuildConfig.FCM_SENDER_ID).build());
        }
        ensureChannel(this);
    }

    static void ensureChannel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        if (nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Messages", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Direct messages, mentions and replies");
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        if (nm.getNotificationChannel(CALL_ONGOING) == null) {
            NotificationChannel ch = new NotificationChannel(CALL_ONGOING, "Ongoing call", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Shown while you're in a call, so it keeps going with SEND in the background");
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        if (nm.getNotificationChannel(CALLS) == null) {
            NotificationChannel ch = new NotificationChannel(CALLS, "Incoming calls", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Rings when someone calls you, even with SEND closed");
            ch.setSound(android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_RINGTONE),
                new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[] { 0, 800, 600, 800, 600 });
            ch.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
            ch.setBypassDnd(false);
            nm.createNotificationChannel(ch);
        }
    }
}
