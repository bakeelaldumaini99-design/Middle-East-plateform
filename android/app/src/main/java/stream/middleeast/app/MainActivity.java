package stream.middleeast.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.window.OnBackInvokedDispatcher;

public class MainActivity extends Activity {

    private static final String HOST = "middleeast.stream";
    private static final String HOME_URL = "https://" + HOST + "/?source=android";
    private static final int WINE = Color.parseColor("#7a0d1e");
    private static final int PAPER = Color.parseColor("#f6f4fa");

    private WebView webView;
    private ProgressBar progressBar;
    private LinearLayout errorView;

    @Override
    @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle savedInstanceState) {
        // The launcher theme shows the logo while the app starts; switch to the normal theme now.
        setTheme(R.style.Theme_MiddleEast);
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        // The area behind the status bar / navigation bar shows the platform's wine colour.
        root.setBackgroundColor(WINE);

        FrameLayout content = new FrameLayout(this);
        content.setBackgroundColor(PAPER);
        root.addView(content, new FrameLayout.LayoutParams(-1, -1));

        webView = new WebView(this);
        content.addView(webView, new FrameLayout.LayoutParams(-1, -1));

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setVisibility(View.GONE);
        content.addView(progressBar, new FrameLayout.LayoutParams(-1, dp(4)));

        errorView = buildErrorView();
        content.addView(errorView, new FrameLayout.LayoutParams(-1, -1));

        setContentView(root);

        // Android 15+ draws apps edge-to-edge: keep the page clear of the system bars and keyboard.
        if (Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                content.setPadding(0, 0, 0, 0);
                FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) content.getLayoutParams();
                lp.setMargins(bars.left, bars.top, bars.right, bars.bottom);
                content.setLayoutParams(lp);
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUserAgentString(s.getUserAgentString() + " MiddleEastApp/Android");

        CookieManager.getInstance().setAcceptCookie(true);

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int p) {
                progressBar.setProgress(p);
                progressBar.setVisibility(p < 100 ? View.VISIBLE : View.GONE);
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme();
                String host = uri.getHost();
                if ("https".equals(scheme) && host != null
                        && (host.equals(HOST) || host.endsWith("." + HOST) || host.endsWith(".supabase.co"))) {
                    return false; // the platform itself stays inside the app
                }
                openOutside(uri); // Telegram, YouTube, university sites, mailto:, tel: ...
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    webView.setVisibility(View.INVISIBLE);
                    errorView.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                progressBar.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progressBar.setVisibility(View.GONE);
                view.evaluateJavascript("document.documentElement.classList.add('in-app');", null);
            }
        });

        // Back gesture / button: go back inside the site first, then leave the app.
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(urlFrom(getIntent()));
        }
    }

    private String urlFrom(Intent intent) {
        if (intent != null && intent.getData() != null) {
            Uri u = intent.getData();
            if ("https".equals(u.getScheme()) && HOST.equals(u.getHost())) return u.toString();
        }
        return HOME_URL;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent != null && intent.getData() != null) {
            webView.loadUrl(urlFrom(intent));
        }
    }

    private void openOutside(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException ignored) {
            // no app can open this link
        }
    }

    private void handleBack() {
        if (errorView.getVisibility() == View.VISIBLE) {
            retry();
        } else if (webView.canGoBack()) {
            webView.goBack();
        } else {
            finish();
        }
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { // Android 12 and older
        handleBack();
    }

    private void retry() {
        errorView.setVisibility(View.GONE);
        webView.setVisibility(View.VISIBLE);
        String u = webView.getUrl();
        if (u == null || u.startsWith("about:")) webView.loadUrl(HOME_URL); else webView.reload();
    }

    private LinearLayout buildErrorView() {
        LinearLayout v = new LinearLayout(this);
        v.setOrientation(LinearLayout.VERTICAL);
        v.setGravity(Gravity.CENTER);
        v.setBackgroundColor(PAPER);
        v.setVisibility(View.GONE);

        TextView icon = new TextView(this);
        icon.setText("📡");
        icon.setTextSize(48);
        icon.setGravity(Gravity.CENTER);
        v.addView(icon);

        TextView msg = new TextView(this);
        msg.setText("لا يوجد اتصال بالإنترنت\nتحقق من الشبكة وحاول مرة أخرى");
        msg.setTextSize(16);
        msg.setTextColor(Color.parseColor("#333333"));
        msg.setGravity(Gravity.CENTER);
        msg.setPadding(dp(24), dp(16), dp(24), dp(16));
        v.addView(msg);

        TextView btn = new TextView(this);
        btn.setText("إعادة المحاولة ↻");
        btn.setTextSize(17);
        btn.setTextColor(Color.WHITE);
        btn.setBackgroundColor(WINE);
        btn.setPadding(dp(32), dp(12), dp(32), dp(12));
        btn.setGravity(Gravity.CENTER);
        btn.setOnClickListener(x -> retry());
        v.addView(btn);
        return v;
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    protected void onResume() {
        super.onResume();
        webView.onResume();
    }

    @Override
    protected void onPause() {
        webView.onPause();
        CookieManager.getInstance().flush();
        super.onPause();
    }
}
