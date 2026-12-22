package space.makz.dairyherd;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import androidx.core.content.IntentCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Backup files in and out of the app: saves one where the user picks (Android's
 * own "save as" window) and takes one shared from another app, such as the old
 * Mleczna Droga, whose backup button can only share.
 */
@CapacitorPlugin(name = "BackupFiles")
public class BackupFilesPlugin extends Plugin {

    private static final long MAX_BYTES = 300L * 1024 * 1024;
    private Uri shared;

    @Override
    public void load() {
        keep(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (keep(intent)) notifyListeners("shared", new JSObject(), true);
    }

    private synchronized boolean keep(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return false;
        if ((i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return false;
        Uri u = IntentCompat.getParcelableExtra(i, Intent.EXTRA_STREAM, Uri.class);
        // Only files handed over by another app, never a path inside this one.
        if (u == null || !"content".equals(u.getScheme())) return false;
        shared = u;
        return true;
    }

    private synchronized Uri take() {
        Uri u = shared;
        shared = null;
        return u;
    }

    private File sharedFile() {
        return new File(getContext().getCacheDir(), "shared-backup.json");
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[65536];
        long total = 0;
        int n;
        while ((n = in.read(buf)) > 0) {
            total += n;
            if (total > MAX_BYTES) throw new IOException("The file is too big");
            out.write(buf, 0, n);
        }
        out.flush();
    }

    /** Path of a private copy of the shared file, or nothing when there is none. */
    @PluginMethod
    public void takeShared(PluginCall call) {
        Uri u = take();
        JSObject r = new JSObject();
        if (u == null) {
            call.resolve(r);
            return;
        }
        File f = sharedFile();
        try (InputStream in = getContext().getContentResolver().openInputStream(u); OutputStream out = new FileOutputStream(f)) {
            if (in == null) throw new IOException("Could not read the file");
            copy(in, out);
            r.put("path", f.getAbsolutePath());
            call.resolve(r);
        } catch (Exception e) {
            f.delete();
            call.reject("Could not read the file");
        }
    }

    @PluginMethod
    public void clearShared(PluginCall call) {
        sharedFile().delete();
        call.resolve();
    }

    /** Asks where to save a file already written to the cache folder. */
    @PluginMethod
    public void saveAs(PluginCall call) {
        if (cached(call) == null) {
            call.reject("Nothing to save");
            return;
        }
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(call.getString("type", "application/octet-stream"));
        i.putExtra(Intent.EXTRA_TITLE, call.getString("name", "backup.json"));
        try {
            startActivityForResult(call, i, "saveResult");
        } catch (ActivityNotFoundException e) {
            call.reject("No file picker", "NO_PICKER");
        }
    }

    private File cached(PluginCall call) {
        try {
            File f = new File(getContext().getCacheDir(), new File(call.getString("name", "")).getName());
            return f.isFile() ? f : null;
        } catch (Exception e) {
            return null;
        }
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject r = new JSObject();
        Uri to = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || to == null) {
            r.put("saved", false);
            call.resolve(r);
            return;
        }
        File f = cached(call);
        new Thread(() -> {
            try (InputStream in = new FileInputStream(f); OutputStream out = getContext().getContentResolver().openOutputStream(to, "wt")) {
                if (out == null) throw new IOException();
                copy(in, out);
            } catch (Exception e) {
                call.reject("Could not save the file");
                return;
            }
            r.put("saved", true);
            call.resolve(r);
        }).start();
    }
}
