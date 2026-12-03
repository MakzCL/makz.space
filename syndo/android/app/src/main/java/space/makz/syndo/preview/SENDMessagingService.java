package space.makz.syndo.preview;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Shader;
import android.os.Build;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Map;

/** Receives SEND's push messages and shows them: one notification per conversation, with the sender's avatar. */
public class SENDMessagingService extends FirebaseMessagingService {
    @Override public void onNewToken(String token) { MainActivity.tokenChanged(token); }

    @Override public void onMessageReceived(RemoteMessage message) {
        Map<String, String> d = message.getData();
        String title = d.get("title"), body = d.get("body"), tag = d.get("tag"), url = d.get("url"), icon = d.get("icon"), kind = d.get("kind");
        if ("call_end".equals(kind)) { stopRinging(tag); return; }
        if (title == null || title.isEmpty()) return;
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        SENDApp.ensureChannel(this);
        if ("call".equals(kind)) { ring(title, body, tag, url, icon, d.get("channel_id")); return; }
        String key = tag == null || tag.isEmpty() ? "send" : tag;
        Intent open = new Intent(this, MainActivity.class).putExtra("send_url", url == null ? "" : url)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tap = PendingIntent.getActivity(this, key.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = new Notification.Builder(this, SENDApp.CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_send).setColor(0xFF3D6BFF)
            .setContentTitle(title).setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body))
            .setCategory(Notification.CATEGORY_MESSAGE).setAutoCancel(true).setContentIntent(tap).setShowWhen(true);
        Bitmap avatar = avatar(icon);
        if (avatar != null) b.setLargeIcon(avatar);
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null) nm.notify(key, 1, b.build());
    }

    /**
     * Someone is calling: a ringing, full-screen call (on the lock screen too) with Answer and Decline. Answer opens SEND
     * in the call; Decline tells the server. It stops by itself after 30 s, or when the server says the ringing ended.
     * With SEND open on screen the page rings instead, so nothing is shown here.
     */
    private void ring(String title, String body, String tag, String url, String icon, String channelId) {
        if (MainActivity.inFront()) return;
        if (url == null || !url.startsWith("/") || url.startsWith("//")) return;
        String key = tag == null || tag.isEmpty() ? "call" : tag;
        Intent answer = new Intent(this, MainActivity.class).putExtra("send_url", url).putExtra("ring_tag", key)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent answerTap = PendingIntent.getActivity(this, ("a" + key).hashCode(), answer, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        // The full-screen view opens the conversation without joining, so the person can still choose.
        Intent look = new Intent(this, MainActivity.class).putExtra("send_url", url.replace("?answer=1", "")).putExtra("ring_tag", key)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent full = PendingIntent.getActivity(this, ("f" + key).hashCode(), look, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent decline = new Intent(this, CallDecline.class).putExtra("channel_id", channelId).putExtra("ring_tag", key);
        PendingIntent declineTap = PendingIntent.getBroadcast(this, ("d" + key).hashCode(), decline, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = new Notification.Builder(this, SENDApp.CALLS)
            .setSmallIcon(R.drawable.ic_stat_send).setColor(0xFF23A55A)
            .setContentTitle(title).setContentText(body == null || body.isEmpty() ? "Incoming voice call" : body)
            .setCategory(Notification.CATEGORY_CALL).setOngoing(true).setAutoCancel(true).setTimeoutAfter(30_000)
            .setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(full).setFullScreenIntent(full, true);
        Bitmap avatar = avatar(icon);
        if (avatar != null) b.setLargeIcon(avatar);
        if (Build.VERSION.SDK_INT >= 31) {
            android.app.Person caller = new android.app.Person.Builder().setName(title).setImportant(true)
                .setIcon(avatar != null ? android.graphics.drawable.Icon.createWithBitmap(avatar) : null).build();
            b.setStyle(Notification.CallStyle.forIncomingCall(caller, declineTap, answerTap));
        } else {
            b.addAction(new Notification.Action.Builder(null, "Decline", declineTap).build());
            b.addAction(new Notification.Action.Builder(null, "Answer", answerTap).build());
        }
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT; // keeps ringing until answered, declined or timed out
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null) nm.notify(key, 2, n);
    }
    private void stopRinging(String tag) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null && tag != null && !tag.isEmpty()) nm.cancel(tag, 2);
    }

    /** The sender's avatar as a circle (only from SEND's own server), or null. */
    private Bitmap avatar(String icon) {
        if (icon == null || icon.isEmpty()) return null;
        String src = icon.startsWith("/") && !icon.startsWith("//") ? BuildConfig.HOSTED_URL + icon : icon;
        if (!src.startsWith(BuildConfig.HOSTED_URL + "/")) return null;
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(src).openConnection();
            c.setConnectTimeout(4000); c.setReadTimeout(4000);
            try (InputStream in = c.getInputStream()) {
                Bitmap raw = BitmapFactory.decodeStream(in);
                if (raw == null) return null;
                int size = Math.min(256, Math.min(raw.getWidth(), raw.getHeight()));
                Bitmap sq = Bitmap.createScaledBitmap(raw, size, size, true);
                Bitmap out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
                Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setShader(new BitmapShader(sq, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP));
                new Canvas(out).drawCircle(size / 2f, size / 2f, size / 2f, p);
                return out;
            }
        } catch (Exception e) { return null; } finally { if (c != null) c.disconnect(); }
    }
}
