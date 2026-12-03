package space.makz.syndo.preview;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.webkit.CookieManager;
import java.net.HttpURLConnection;
import java.net.URL;

/** "Decline" on an incoming call: stop ringing here and tell the server (signed in with the app's own session cookie). */
public class CallDecline extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent intent) {
        String tag = intent.getStringExtra("ring_tag"), channel = intent.getStringExtra("channel_id");
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null && tag != null) nm.cancel(tag, 2);
        if (channel == null || !channel.matches("\\d{1,20}")) return;
        PendingResult done = goAsync();
        new Thread(() -> {
            HttpURLConnection h = null;
            try {
                String base = BuildConfig.HOSTED_URL;
                String cookie = CookieManager.getInstance().getCookie(base);
                h = (HttpURLConnection) new URL(base + "/api/channels/" + channel + "/call/decline").openConnection();
                h.setRequestMethod("POST"); h.setConnectTimeout(6000); h.setReadTimeout(6000); h.setDoOutput(true);
                h.setRequestProperty("content-type", "application/json"); h.setRequestProperty("x-send-client", "1");
                if (cookie != null) h.setRequestProperty("cookie", cookie);
                h.getOutputStream().write("{}".getBytes());
                h.getResponseCode();
            } catch (Exception ignored) { /* the call rings out on its own */ }
            finally { if (h != null) h.disconnect(); done.finish(); }
        }).start();
    }
}
