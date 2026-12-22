package it.displaypi.bridge;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.util.Base64;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.HttpAuthHandler;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;
import java.io.FileInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/** Small Android companion: shares prompts and receives results using Android's share sheet. */
public final class MainActivity extends Activity {
    private static final int PICK_FILE = 401;
    private static final int IMAGE_LIMIT = 16 * 1024 * 1024;
    private static final String DEFAULT_ADDRESS = "http://192.168.4.1:4173/admin";
    private static final String DEFAULT_PIN = "1234";
    private WebView web;
    private LocalAi localAi;
    private volatile String address = "";
    private String pin = "";
    private String pendingResult;
    private boolean ready;
    private boolean pinAttempted;
    private ValueCallback<Uri[]> fileCallback;
    private SharedPreferences prefs;
    private static final String INBOUND_PATH = "/__displaypi_android_image/";
    private final ConcurrentHashMap<String, SharedImage> incomingImages = new ConcurrentHashMap<>();
    private static final class SharedImage {
        final File file;
        final String mime;
        SharedImage(File file, String mime) { this.file = file; this.mime = mime; }
    }

    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        localAi = new LocalAi(event -> runOnUiThread(() -> {
            if(web != null && ready && sameOrigin(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) {
                web.evaluateJavascript("window.DisplayPiLocalAI && window.DisplayPiLocalAI.receive(JSON.parse(" +
                    JSONObject.quote(event.toString()) + "))", null);
            }
        }));
        prefs = getSharedPreferences("displaypi", MODE_PRIVATE);
        address = prefs.getString("address", "");
        if (DEFAULT_ADDRESS.equals(address) && prefs.getBoolean("initialPin", true)) pin = DEFAULT_PIN;
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);
        LinearLayout bar = new LinearLayout(this);
        bar.setPadding(dp(13), dp(6), dp(6), dp(6));
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(Color.rgb(12, 87, 69));
        TextView title = new TextView(this);
        title.setText("DisplayPi");
        title.setTextSize(20);
        title.setTextColor(Color.WHITE);
        bar.addView(title, new LinearLayout.LayoutParams(0, dp(40), 1));
        Button server = new Button(this);
        server.setText("Server");
        server.setOnClickListener(v -> showServerDialog());
        bar.addView(server);
        Button reload = new Button(this);
        reload.setText("↻");
        reload.setContentDescription("Ricarica");
        reload.setOnClickListener(v -> { if (!address.isEmpty()) web.reload(); });
        bar.addView(reload);
        root.addView(bar);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        web.addJavascriptInterface(new AndroidBridge(), "DisplayPiAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleNavigation(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleNavigation(Uri.parse(url));
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (sameOrigin(uri) && path != null && path.startsWith(INBOUND_PATH) && "GET".equals(request.getMethod())) {
                    SharedImage image = incomingImages.get(path.substring(INBOUND_PATH.length()));
                    if (image != null) {
                        try { return new WebResourceResponse(image.mime, null, new FileInputStream(image.file)); }
                        catch (IOException ignored) {}
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                ready = false;
                if (!sameOrigin(Uri.parse(url))) {
                    view.stopLoading();
                    return;
                }
                super.onPageStarted(view, url, icon);
            }
            @Override public void onReceivedHttpAuthRequest(WebView view, HttpAuthHandler handler, String host, String realm) {
                if (!host.equalsIgnoreCase(Uri.parse(address).getHost()) || !"DisplayPi".equals(realm)) {
                    handler.cancel(); return;
                }
                if (!pin.isEmpty() && !pinAttempted) {
                    pinAttempted = true;
                    handler.proceed("displaypi", pin);
                } else {
                    EditText input = new EditText(MainActivity.this);
                    input.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
                    new AlertDialog.Builder(MainActivity.this).setTitle("PIN DisplayPi")
                        .setMessage("Inserisci il PIN di amministrazione (1234 al primo accesso).")
                        .setView(input)
                        .setPositiveButton("Accedi", (dialog, which) -> {
                            pin = input.getText().toString();
                            prefs.edit().putBoolean("initialPin", DEFAULT_PIN.equals(pin)).apply();
                            pinAttempted = true;
                            handler.proceed("displaypi", pin);
                        }).setNegativeButton("Annulla", (dialog, which) -> handler.cancel())
                        .setOnCancelListener(dialog -> handler.cancel()).show();
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try { startActivityForResult(params.createIntent(), PICK_FILE); }
                catch (ActivityNotFoundException error) { fileCallback.onReceiveValue(null); fileCallback = null; }
                return true;
            }
        });
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        setContentView(root);
        readIncoming(getIntent());
        if (address.isEmpty()) showServerDialog(); else web.loadUrl(address);
    }

    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }
    private void notifyUser(String message) { Toast.makeText(this, message, Toast.LENGTH_LONG).show(); }
    private boolean sameOrigin(Uri uri) {
        Uri configured = Uri.parse(address);
        return uri.getHost() != null && configured.getHost() != null &&
            uri.getHost().equalsIgnoreCase(configured.getHost()) &&
            uri.getScheme() != null && uri.getScheme().equalsIgnoreCase(configured.getScheme()) &&
            effectivePort(uri) == effectivePort(configured);
    }
    private int effectivePort(Uri uri) {
        return uri.getPort() != -1 ? uri.getPort() : "https".equals(uri.getScheme()) ? 443 : 80;
    }
    private boolean handleNavigation(Uri uri) {
        if (sameOrigin(uri)) return false;
        if ("http".equals(uri.getScheme()) || "https".equals(uri.getScheme())) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
            catch (ActivityNotFoundException error) { notifyUser("Browser non disponibile."); }
        }
        return true;
    }
    private void showServerDialog() {
        LinearLayout fields = new LinearLayout(this);
        fields.setOrientation(LinearLayout.VERTICAL);
        fields.setPadding(dp(22), dp(10), dp(22), 0);
        EditText url = new EditText(this);
        url.setSingleLine(true);
        url.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        url.setHint("http://indirizzo:4173/admin");
        url.setText(address.isEmpty() ? DEFAULT_ADDRESS : address);
        fields.addView(url);
        EditText password = new EditText(this);
        password.setSingleLine(true);
        password.setHint("PIN amministratore");
        password.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
        if (address.isEmpty()) password.setText(DEFAULT_PIN);
        fields.addView(password);
        AlertDialog dialog = new AlertDialog.Builder(this).setTitle("Collega DisplayPi")
            .setMessage("Collegati alla rete Wi-Fi DisplayPi. Al primo accesso l'indirizzo e il PIN sono già compilati.")
            .setView(fields).setPositiveButton("Collega", null)
            .setNegativeButton("Annulla", null).create();
        dialog.setOnShowListener(v -> dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(button -> {
            String source = url.getText().toString().trim();
            if (!source.contains("://")) source = "http://" + source;
            Uri uri = Uri.parse(source);
            if (uri.getHost() == null || uri.getUserInfo() != null || !("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))) {
                url.setError("Indirizzo valido richiesto"); return;
            }
            address = uri.getScheme() + "://" + uri.getEncodedAuthority() + "/admin";
            pin = password.getText().toString();
            pinAttempted = false;
            prefs.edit().putString("address", address).putBoolean("initialPin", DEFAULT_PIN.equals(pin)).apply();
            web.loadUrl(address);
            dialog.dismiss();
        }));
        dialog.show();
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileCallback = null;
        }
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        readIncoming(intent);
    }
    private void copy(String text) {
        ClipboardManager clipboard = (ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
        if (clipboard != null) clipboard.setPrimaryClip(ClipData.newPlainText("Prompt DisplayPi", text));
    }
    public final class AndroidBridge {
        @JavascriptInterface public void ready() {
            runOnUiThread(() -> {
                if (sameOrigin(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) {
                    ready = true; deliver();
                }
            });
        }
        @JavascriptInterface public void copyPrompt(String prompt) {
            if (prompt != null && prompt.length() <= 10000) runOnUiThread(() -> copy(prompt));
        }
        @JavascriptInterface public void localAIStatus(String id) {
            runOnUiThread(() -> {
                if(validLocalRequest(id))localAi.check(id);
            });
        }
        @JavascriptInterface public void generateLocalAI(String id, String prompt, int maxChars) {
            runOnUiThread(() -> {
                if(validLocalRequest(id)&&prompt!=null&&prompt.length()<=10000)
                    localAi.generate(id,prompt,Math.max(1,Math.min(1500,maxChars)));
            });
        }
        @JavascriptInterface public void cancelLocalAI(String id) {
            if(id!=null)localAi.cancel(id);
        }
        @JavascriptInterface public void sharePrompt(String prompt, String images, String target) {
            if (prompt == null || prompt.length() > 10000 || images == null || images.length() > IMAGE_LIMIT) return;
            runOnUiThread(() -> copy(prompt));
            new Thread(() -> {
                try {
                    ArrayList<Uri> streams = saveReferences(new JSONArray(images));
                    runOnUiThread(() -> launchAI(prompt, streams, target));
                } catch (Exception error) { runOnUiThread(() -> notifyUser("Impossibile condividere le foto.")); }
            }).start();
        }
    }
    private boolean validLocalRequest(String id) {
        return id != null && id.matches("[a-zA-Z0-9]{1,80}") && ready &&
            sameOrigin(Uri.parse(web.getUrl() == null ? "" : web.getUrl()));
    }

    @Override protected void onDestroy() {
        if(localAi!=null)localAi.close();
        super.onDestroy();
    }
    private ArrayList<Uri> saveReferences(JSONArray inputs) throws Exception {
        File directory = new File(getCacheDir(), ReferenceProvider.DIRECTORY);
        directory.mkdirs();
        File[] old = directory.listFiles();
        if (old != null) for (File file : old) {
            if (System.currentTimeMillis() - file.lastModified() > 24 * 60 * 60 * 1000L) file.delete();
        }
        ArrayList<Uri> uris = new ArrayList<>();
        for (int i = 0; i < Math.min(3, inputs.length()); i++) {
            String source = inputs.getString(i);
            int separator = source.indexOf(',');
            if (separator <= 0) throw new IOException("Photo");
            String extension;
            switch (source.substring(0, separator)) {
                case "data:image/jpeg;base64": extension = ".jpg"; break;
                case "data:image/png;base64": extension = ".png"; break;
                case "data:image/webp;base64": extension = ".webp"; break;
                default: throw new IOException("Format");
            }
            byte[] binary = Base64.decode(source.substring(separator + 1), Base64.DEFAULT);
            if (binary.length > IMAGE_LIMIT) throw new IOException("Size");
            String name = UUID.randomUUID().toString() + extension;
            try (FileOutputStream stream = new FileOutputStream(new File(directory, name))) { stream.write(binary); }
            uris.add(Uri.parse("content://" + ReferenceProvider.AUTHORITY + "/" + name));
        }
        return uris;
    }
    private void launchAI(String prompt, ArrayList<Uri> streams, String target) {
        Intent send = new Intent(streams.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND);
        send.setType(streams.isEmpty() ? "text/plain" : "image/*");
        send.putExtra(Intent.EXTRA_TEXT, prompt);
        if (!streams.isEmpty()) {
            ClipData clips = ClipData.newUri(getContentResolver(), "Foto di riferimento", streams.get(0));
            for (int i = 1; i < streams.size(); i++) clips.addItem(new ClipData.Item(streams.get(i)));
            send.setClipData(clips);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (streams.size() == 1) send.putExtra(Intent.EXTRA_STREAM, streams.get(0));
            else send.putParcelableArrayListExtra(Intent.EXTRA_STREAM, streams);
        }
        String packageName = "chatgpt".equals(target) ? "com.openai.chatgpt" :
            "gemini".equals(target) ? "com.google.android.apps.bard" : null;
        if (packageName != null) {
            Intent specific = new Intent(send).setPackage(packageName);
            try { startActivity(specific); return; } catch (ActivityNotFoundException ignored) {}
            if (streams.isEmpty()) {
                String url = "chatgpt".equals(target) ? "https://chatgpt.com/" : "https://gemini.google.com/app";
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); return; }
                catch (ActivityNotFoundException ignored) {}
            }
        }
        try { startActivity(Intent.createChooser(send, "Scegli la tua AI")); }
        catch (ActivityNotFoundException error) { notifyUser("Prompt copiato. Apri la tua AI e incollalo."); }
    }

    private void readIncoming(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (!Intent.ACTION_SEND.equals(action) && !Intent.ACTION_SEND_MULTIPLE.equals(action)) return;
        intent.setAction(null);
        new Thread(() -> {
            try {
                Uri shared = null;
                if (Intent.ACTION_SEND_MULTIPLE.equals(action)) {
                    ArrayList<Uri> files = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
                    if (files != null && !files.isEmpty()) shared = files.get(0);
                } else shared = intent.getParcelableExtra(Intent.EXTRA_STREAM);
                JSONObject result = new JSONObject();
                if (shared != null) {
                    String mime = getContentResolver().getType(shared);
                    if (mime == null || !(mime.equals("image/jpeg") || mime.equals("image/png") || mime.equals("image/webp"))) {
                        throw new IOException("Formato foto non supportato. Usa JPEG, PNG o WebP.");
                    }
                    String token = UUID.randomUUID().toString();
                    File directory = new File(getCacheDir(), "ai-incoming");
                    directory.mkdirs();
                    File file = new File(directory, token);
                    int total = 0;
                    try (InputStream stream = getContentResolver().openInputStream(shared);
                         FileOutputStream output = new FileOutputStream(file)) {
                        if (stream == null) throw new IOException("Immagine non leggibile.");
                        byte[] buffer = new byte[8192];
                        int count;
                        while ((count = stream.read(buffer)) != -1) {
                            total += count;
                            if (total > IMAGE_LIMIT) throw new IOException("Immagine troppo grande.");
                            output.write(buffer, 0, count);
                        }
                    } catch (Exception error) {
                        file.delete();
                        throw error;
                    }
                    // Returning a temporary same-origin URL avoids passing megabytes through JavaScript IPC.
                    for (String old : incomingImages.keySet()) {
                        SharedImage previous = incomingImages.remove(old);
                        if (previous != null) previous.file.delete();
                    }
                    incomingImages.put(token, new SharedImage(file, mime));
                    File[] expired = directory.listFiles();
                    if (expired != null) for (File old : expired) {
                        if (System.currentTimeMillis() - old.lastModified() > 24 * 60 * 60 * 1000L) old.delete();
                    }
                    result.put("kind", "image");
                    result.put("url", INBOUND_PATH + token);
                } else {
                    CharSequence text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
                    if (text == null) throw new IOException("Nessun testo condiviso.");
                    String value = text.toString();
                    result.put("kind", "text");
                    result.put("text", value.length() > 5000 ? value.substring(0, 5000) : value);
                }
                runOnUiThread(() -> { pendingResult = result.toString(); deliver(); });
            } catch (Exception error) {
                runOnUiThread(() -> notifyUser(error instanceof IOException ? error.getMessage() : "Contenuto non leggibile."));
            }
        }).start();
    }
    private void deliver() {
        if (!ready || pendingResult == null) return;
        String data = pendingResult;
        pendingResult = null;
        // JSON is passed as quoted data, not concatenated into executable JavaScript.
        web.evaluateJavascript("window.DisplayPiDevice.receive(JSON.parse(" + JSONObject.quote(data) + "))", null);
    }
    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
