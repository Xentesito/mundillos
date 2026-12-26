package app.mundillos.juego;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/** Mundillos en una sola pantalla: el juego web va dentro de la app y se ve a pantalla completa. */
public class Principal extends Activity {
    // Dirección reservada por Google para el contenido que va dentro de una app: nunca sale a internet.
    // No cambiarla: la partida guardada depende de ella.
    private static final String SITIO = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + SITIO + "/index.html";
    private static final int PIDE_ARCHIVO = 7;

    private WebView web;
    private ValueCallback<Uri[]> espera;
    private long ultimoAtras;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
        }
        monta();
    }

    private void monta() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.fondo));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "MundillosApp");
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> r, FileChooserParams p) {
                if (espera != null) espera.onReceiveValue(null);
                espera = r;
                // Muchos móviles no reconocen el tipo .json, así que se dejan ver todos los archivos
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(i, PIDE_ARCHIVO);
                } catch (RuntimeException e) {
                    espera = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(INICIO);
    }

    @Override
    protected void onActivityResult(int que, int res, Intent datos) {
        super.onActivityResult(que, res, datos);
        if (que != PIDE_ARCHIVO || espera == null) return;
        Uri u = res == RESULT_OK && datos != null ? datos.getData() : null;
        espera.onReceiveValue(u == null ? null : new Uri[]{u});
        espera = null;
    }

    /** Sirve los archivos del juego desde dentro de la app. */
    private class Cliente extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            String esquema = u.getScheme();
            if ("data".equals(esquema) || "blob".equals(esquema)) return null;
            if (SITIO.equals(u.getHost()) && u.getPath() != null) {
                String f = u.getPath().substring(1);
                try {
                    WebResourceResponse r = new WebResourceResponse(tipo(f), null, getAssets().open(f));
                    Map<String, String> c = new HashMap<>();
                    c.put("Cache-Control", "no-cache");
                    r.setResponseHeaders(c);
                    return r;
                } catch (IOException e) {
                    // no existe: se responde abajo
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            return !SITIO.equals(q.getUrl().getHost());
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Si Android cierra el juego por falta de memoria, se vuelve a abrir solo
            v.destroy();
            if (v == web) monta();
            return true;
        }
    }

    private static String tipo(String f) {
        if (f.endsWith(".html")) return "text/html";
        if (f.endsWith(".js")) return "text/javascript";
        if (f.endsWith(".css")) return "text/css";
        if (f.endsWith(".webp")) return "image/webp";
        if (f.endsWith(".png")) return "image/png";
        if (f.endsWith(".jpg")) return "image/jpeg";
        if (f.endsWith(".woff2")) return "font/woff2";
        if (f.endsWith(".webmanifest")) return "application/manifest+json";
        return "text/plain";
    }

    /** Lo que el juego puede pedirle al móvil: guardar una foto o una copia de la partida. */
    private class Puente {
        private Uri uri;
        private OutputStream sale;
        private int num;

        @JavascriptInterface
        public synchronized int abre(String nombre, String tipo) {
            if (sale != null) cierra(num, false);
            boolean foto = tipo != null && tipo.startsWith("image/");
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, nombre);
            v.put(MediaStore.MediaColumns.MIME_TYPE, tipo);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH,
                    (foto ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS) + "/Mundillos");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            ContentResolver c = getContentResolver();
            try {
                uri = c.insert(foto ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                        : MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) return 0;
                sale = c.openOutputStream(uri);
                if (sale == null) return 0;
                return ++num;
            } catch (IOException | RuntimeException e) {
                return 0;
            }
        }

        @JavascriptInterface
        public synchronized boolean sigue(int id, String trozo) {
            if (id != num || sale == null) return false;
            try {
                sale.write(Base64.decode(trozo, Base64.DEFAULT));
                return true;
            } catch (IOException | RuntimeException e) {
                return false;
            }
        }

        @JavascriptInterface
        public synchronized boolean cierra(int id, boolean bien) {
            if (id != num || sale == null) return false;
            ContentResolver c = getContentResolver();
            try {
                sale.close();
                if (bien) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                    c.update(uri, v, null, null);
                    String donde = String.valueOf(c.getType(uri)).startsWith("image/")
                            ? "Guardada en Imágenes, carpeta Mundillos"
                            : "Guardada en Descargas, carpeta Mundillos";
                    runOnUiThread(() -> Toast.makeText(Principal.this, donde, Toast.LENGTH_LONG).show());
                } else {
                    c.delete(uri, null, null);
                }
                return true;
            } catch (IOException | RuntimeException e) {
                return false;
            } finally {
                sale = null;
                uri = null;
            }
        }
    }

    /** Atrás cierra lo que esté abierto en el juego; si no hay nada, dos toques para salir. */
    private void atras() {
        web.evaluateJavascript("!!(window.ATRAS&&ATRAS())", r -> {
            if ("true".equals(r)) return;
            long t = System.currentTimeMillis();
            if (t - ultimoAtras < 2500) {
                moveTaskToBack(true);
                return;
            }
            ultimoAtras = t;
            Toast.makeText(this, "Pulsa otra vez para salir", Toast.LENGTH_SHORT).show();
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        atras();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onWindowFocusChanged(boolean si) {
        super.onWindowFocusChanged(si);
        if (!si) return;
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
