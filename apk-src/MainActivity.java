package com.mohamedragab.domaintool;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.text.TextUtils;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/* loaded from: classes.dex */
public class MainActivity extends Activity {
    private static final String HOME = "https://mohamedragab-design.github.io/assets/dt-a0abfd758ac6.html?v=36";
    private static final String SITE = "mohamedragab-design.github.io";
    private WebView browser;
    private LinearLayout browserOv;
    private TextView browserTitle;
    private View errView;
    private long lastDl = 0;
    private FrameLayout root;
    private WebView web;

    @Override // android.app.Activity
    protected void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        try {
            getWindow().setStatusBarColor(Color.parseColor("#16233a"));
            getWindow().setNavigationBarColor(Color.parseColor("#16233a"));
        } catch (Throwable th) {
        }
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                if (checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77);
                }
            } catch (Throwable th2) {
            }
        }
        FrameLayout frameLayout = new FrameLayout(this);
        this.root = frameLayout;
        frameLayout.setBackgroundColor(Color.parseColor("#16233a"));
        WebView webView = new WebView(this);
        this.web = webView;
        this.root.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        View buildError = buildError();
        this.errView = buildError;
        buildError.setVisibility(8);
        this.root.addView(this.errView, new FrameLayout.LayoutParams(-1, -1));
        setContentView(this.root);
        setupWeb();
        this.web.loadUrl(HOME);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(5894);
        }
    }

    private int dp(int i) {
        return Math.round(getResources().getDisplayMetrics().density * i);
    }

    private View buildError() {
        LinearLayout linearLayout = new LinearLayout(this);
        linearLayout.setOrientation(1);
        linearLayout.setGravity(17);
        linearLayout.setBackgroundColor(Color.parseColor("#16233a"));
        TextView textView = new TextView(this);
        textView.setText("مفيش اتصال بالإنترنت\nاتأكد من الشبكة وجرب تاني");
        textView.setTextColor(Color.parseColor("#e8edf7"));
        textView.setTextSize(2, 16.0f);
        textView.setGravity(17);
        linearLayout.addView(textView);
        TextView textView2 = new TextView(this);
        textView2.setText("اضغط لتحديث الصفحة");
        textView2.setTextColor(Color.parseColor("#d6b25e"));
        textView2.setTextSize(2, 14.0f);
        textView2.setPadding(0, 28, 0, 0);
        textView2.setGravity(17);
        textView2.setOnClickListener(new View.OnClickListener() { // from class: com.mohamedragab.domaintool.MainActivity.1
            @Override // android.view.View.OnClickListener
            public void onClick(View view) {
                MainActivity.this.hideError();
                MainActivity.this.web.reload();
            }
        });
        linearLayout.addView(textView2);
        return linearLayout;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void hideError() {
        View view = this.errView;
        if (view != null) {
            view.setVisibility(8);
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void showError() {
        View view = this.errView;
        if (view != null) {
            view.setVisibility(0);
        }
    }

    private void setupWeb() {
        WebSettings settings = this.web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(2);
        settings.setUserAgentString(settings.getUserAgentString() + " DomainToolApp/3.6");
        try {
            CookieManager.getInstance().setAcceptCookie(true);
        } catch (Throwable th) {
        }
        this.web.setWebViewClient(new WebViewClient() { // from class: com.mohamedragab.domaintool.MainActivity.2
            @Override // android.webkit.WebViewClient
            public boolean shouldOverrideUrlLoading(WebView webView, WebResourceRequest webResourceRequest) {
                return MainActivity.this.handleUrl(webResourceRequest.getUrl());
            }

            @Override // android.webkit.WebViewClient
            public boolean shouldOverrideUrlLoading(WebView webView, String str) {
                return MainActivity.this.handleUrl(Uri.parse(str));
            }

            @Override // android.webkit.WebViewClient
            public void onPageFinished(WebView webView, String str) {
                MainActivity.this.hideError();
            }

            @Override // android.webkit.WebViewClient
            public void onReceivedError(WebView webView, int i, String str, String str2) {
                if (str2 != null && str2.startsWith("http")) {
                    MainActivity.this.showError();
                }
            }
        });
        this.web.setWebChromeClient(new WebChromeClient());
        this.web.setDownloadListener(new DownloadListener() { // from class: com.mohamedragab.domaintool.MainActivity.3
            @Override // android.webkit.DownloadListener
            public void onDownloadStart(String str, String str2, String str3, String str4, long j) {
                MainActivity.this.startDownload(Uri.parse(str), str4, str3);
            }
        });
    }

    /* JADX INFO: Access modifiers changed from: private */
    public boolean handleUrl(Uri uri) {
        if (uri == null) {
            return false;
        }
        String lowerCase = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        String lowerCase2 = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
        String lowerCase3 = uri.getPath() != null ? uri.getPath().toLowerCase() : "";
        if (lowerCase.equals("http") || lowerCase.equals("https")) {
            if (isWhatsApp(lowerCase2)) {
                openWhatsApp(uri);
                return true;
            }
            if (lowerCase3.endsWith(".apk")) {
                startDownload(uri, "application/vnd.android.package-archive", null);
                return true;
            }
            if (openSocialApp(uri, lowerCase2)) {
                return true;
            }
            openInApp(uri);
            return true;
        }
        if (lowerCase.equals("whatsapp")) {
            openWhatsApp(uri);
            return true;
        }
        if (lowerCase.equals("mailto") || lowerCase.equals("tel") || lowerCase.equals("sms") || lowerCase.equals("intent") || lowerCase.equals("market") || lowerCase.equals("geo")) {
            openExternal(uri);
            return true;
        }
        openExternal(uri);
        return true;
    }

    private boolean openSocialApp(Uri uri, String str) {
        String[] socialPackages = socialPackages(str);
        if (socialPackages == null || socialPackages.length == 0) {
            return false;
        }
        for (String pkg : socialPackages) {
            try {
                Intent intent = new Intent("android.intent.action.VIEW", uri);
                intent.setPackage(pkg);
                intent.addFlags(268435456);
                try {
                    startActivity(intent);
                    return true;
                } catch (Throwable th) {
                }
            } catch (Throwable th2) {
            }
            try {
                Intent li = getPackageManager().getLaunchIntentForPackage(pkg);
                if (li != null) {
                    li.addFlags(268435456);
                    startActivity(li);
                    return true;
                }
            } catch (Throwable th3) {
            }
        }
        openInApp(uri);
        return true;
    }

    private String[] socialPackages(String str) {
        if (endsHost(str, "instagram.com")) {
            return new String[]{"com.instagram.android"};
        }
        if (endsHost(str, "tiktok.com")) {
            return new String[]{"com.zhiliaoapp.musically", "com.ss.android.ugc.trill"};
        }
        if (endsHost(str, "youtube.com") || endsHost(str, "youtu.be")) {
            return new String[]{"com.google.android.youtube"};
        }
        if (endsHost(str, "facebook.com") || endsHost(str, "fb.com")) {
            return new String[]{"com.facebook.katana", "com.facebook.lite"};
        }
        if (endsHost(str, "x.com") || endsHost(str, "twitter.com")) {
            return new String[]{"com.twitter.android"};
        }
        if (endsHost(str, "linkedin.com")) {
            return new String[]{"com.linkedin.android"};
        }
        if (endsHost(str, "t.me") || endsHost(str, "telegram.me") || endsHost(str, "telegram.org")) {
            return new String[]{"org.telegram.messenger"};
        }
        return null;
    }

    private boolean endsHost(String str, String str2) {
        return str.equals(str2) || str.endsWith(new StringBuilder().append(".").append(str2).toString());
    }

    private boolean isWhatsApp(String str) {
        return str.equals("wa.me") || str.endsWith(".wa.me") || str.equals("api.whatsapp.com") || str.equals("web.whatsapp.com") || str.equals("whatsapp.com");
    }

    private void openInApp(Uri uri) {
        try {
            if (this.browserOv == null) {
                buildBrowser();
            }
            this.browserTitle.setText(uri.getHost() == null ? uri.toString() : uri.getHost());
            this.browser.loadUrl(uri.toString());
            this.browserOv.setVisibility(0);
        } catch (Throwable th) {
            openExternal(uri);
        }
    }

    private void buildBrowser() {
        LinearLayout linearLayout = new LinearLayout(this);
        this.browserOv = linearLayout;
        linearLayout.setOrientation(1);
        this.browserOv.setBackgroundColor(Color.parseColor("#0b111d"));
        LinearLayout linearLayout2 = new LinearLayout(this);
        linearLayout2.setOrientation(0);
        linearLayout2.setGravity(16);
        linearLayout2.setBackgroundColor(Color.parseColor("#16233a"));
        TextView textView = new TextView(this);
        textView.setText("‹ رجوع");
        textView.setTextColor(Color.parseColor("#e6c47f"));
        textView.setTextSize(2, 16.0f);
        textView.setPadding(dp(14), dp(12), dp(14), dp(12));
        textView.setOnClickListener(new View.OnClickListener() { // from class: com.mohamedragab.domaintool.MainActivity.4
            @Override // android.view.View.OnClickListener
            public void onClick(View view) {
                MainActivity.this.closeBrowser();
            }
        });
        linearLayout2.addView(textView);
        TextView textView2 = new TextView(this);
        this.browserTitle = textView2;
        textView2.setTextColor(Color.parseColor("#e8edf7"));
        this.browserTitle.setTextSize(2, 12.0f);
        this.browserTitle.setSingleLine(true);
        this.browserTitle.setEllipsize(TextUtils.TruncateAt.MIDDLE);
        linearLayout2.addView(this.browserTitle, new LinearLayout.LayoutParams(0, -2, 1.0f));
        this.browserOv.addView(linearLayout2, new LinearLayout.LayoutParams(-1, -2));
        WebView webView = new WebView(this);
        this.browser = webView;
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUserAgentString(settings.getUserAgentString() + " DomainToolApp/3.6");
        this.browser.setWebViewClient(new WebViewClient() { // from class: com.mohamedragab.domaintool.MainActivity.5
            @Override // android.webkit.WebViewClient
            public boolean shouldOverrideUrlLoading(WebView webView2, WebResourceRequest webResourceRequest) {
                return MainActivity.this.handleBrowserUrl(webResourceRequest.getUrl());
            }

            @Override // android.webkit.WebViewClient
            public boolean shouldOverrideUrlLoading(WebView webView2, String str) {
                return MainActivity.this.handleBrowserUrl(Uri.parse(str));
            }
        });
        this.browser.setWebChromeClient(new WebChromeClient() { // from class: com.mohamedragab.domaintool.MainActivity.6
            @Override // android.webkit.WebChromeClient
            public void onReceivedTitle(WebView webView2, String str) {
                if (str != null && MainActivity.this.browserTitle != null) {
                    MainActivity.this.browserTitle.setText(str);
                }
            }
        });
        this.browser.setDownloadListener(new DownloadListener() { // from class: com.mohamedragab.domaintool.MainActivity.7
            @Override // android.webkit.DownloadListener
            public void onDownloadStart(String str, String str2, String str3, String str4, long j) {
                MainActivity.this.startDownload(Uri.parse(str), str4, str3);
            }
        });
        this.browserOv.addView(this.browser, new LinearLayout.LayoutParams(-1, 0, 1.0f));
        this.root.addView(this.browserOv, new FrameLayout.LayoutParams(-1, -1));
        try {
            this.browserOv.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { // from class: com.mohamedragab.domaintool.MainActivity.8
                @Override // android.view.View.OnApplyWindowInsetsListener
                public WindowInsets onApplyWindowInsets(View view, WindowInsets windowInsets) {
                    int systemWindowInsetTop;
                    int systemWindowInsetBottom;
                    if (Build.VERSION.SDK_INT >= 30) {
                        Insets insets = windowInsets.getInsets(WindowInsets.Type.systemBars());
                        systemWindowInsetTop = insets.top;
                        systemWindowInsetBottom = insets.bottom;
                    } else {
                        systemWindowInsetTop = windowInsets.getSystemWindowInsetTop();
                        systemWindowInsetBottom = windowInsets.getSystemWindowInsetBottom();
                    }
                    view.setPadding(0, systemWindowInsetTop, 0, systemWindowInsetBottom);
                    return windowInsets;
                }
            });
        } catch (Throwable th) {
        }
        this.browserOv.setVisibility(8);
    }

    /* JADX INFO: Access modifiers changed from: private */
    public boolean handleBrowserUrl(Uri uri) {
        if (uri == null) {
            return false;
        }
        String lowerCase = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        String lowerCase2 = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
        String lowerCase3 = uri.getPath() != null ? uri.getPath().toLowerCase() : "";
        if (lowerCase.equals("http") || lowerCase.equals("https")) {
            if (isWhatsApp(lowerCase2)) {
                openWhatsApp(uri);
                return true;
            }
            if (!lowerCase3.endsWith(".apk")) {
                return false;
            }
            startDownload(uri, "application/vnd.android.package-archive", null);
            return true;
        }
        if (lowerCase.equals("whatsapp")) {
            openWhatsApp(uri);
            return true;
        }
        if (!lowerCase.equals("mailto") && !lowerCase.equals("tel") && !lowerCase.equals("sms") && !lowerCase.equals("intent") && !lowerCase.equals("market") && !lowerCase.equals("geo")) {
            return false;
        }
        openExternal(uri);
        return true;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void closeBrowser() {
        try {
            LinearLayout linearLayout = this.browserOv;
            if (linearLayout != null) {
                linearLayout.setVisibility(8);
            }
        } catch (Throwable th) {
        }
    }

    private void openExternal(Uri uri) {
        try {
            Intent intent = new Intent("android.intent.action.VIEW", uri);
            intent.addFlags(268435456);
            startActivity(intent);
        } catch (Throwable th) {
            toast("مفيش تطبيق يفتح الرابط ده");
        }
    }

    /* JADX WARN: Multi-variable type inference failed */
    /* JADX WARN: Removed duplicated region for block: B:12:0x0078  */
    /* JADX WARN: Removed duplicated region for block: B:16:0x0095  */
    /* JADX WARN: Removed duplicated region for block: B:45:0x0133 A[Catch: all -> 0x015c, TryCatch #4 {all -> 0x015c, blocks: (B:43:0x011e, B:45:0x0133, B:46:0x0144), top: B:42:0x011e }] */
    /* JADX WARN: Removed duplicated region for block: B:52:0x007a A[EXC_TOP_SPLITTER, SYNTHETIC] */
    /* JADX WARN: Type inference failed for: r1v0 */
    /* JADX WARN: Type inference failed for: r1v1 */
    /* JADX WARN: Type inference failed for: r1v2, types: [java.lang.String] */
    /* JADX WARN: Type inference failed for: r1v22 */
    /* JADX WARN: Type inference failed for: r1v25 */
    /* JADX WARN: Type inference failed for: r1v26 */
    /* JADX WARN: Type inference failed for: r1v27 */
    /* JADX WARN: Type inference failed for: r1v6, types: [boolean] */
    /* JADX WARN: Type inference failed for: r1v7 */
    /*
        Code decompiled incorrectly, please refer to instructions dump.
        To view partially-correct add '--show-bad-code' argument
    */
    private void openWhatsApp(android.net.Uri r11) {
        /*
            Method dump skipped, instructions count: 355
            To view this dump add '--comments-level debug' option
        */
        throw new UnsupportedOperationException("Method not decompiled: com.mohamedragab.domaintool.MainActivity.openWhatsApp(android.net.Uri):void");
    }

    private boolean installed(String str) {
        try {
            getPackageManager().getPackageInfo(str, 0);
            return true;
        } catch (Throwable th) {
            return false;
        }
    }

    private String safe(String str) {
        return str == null ? "" : str;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void startDownload(Uri uri, String str, String str2) {
        long currentTimeMillis = System.currentTimeMillis();
        if (currentTimeMillis - this.lastDl < 2500) {
            return;
        }
        this.lastDl = currentTimeMillis;
        String uri2 = uri.toString();
        String substring = uri2.substring(uri2.lastIndexOf(47) + 1);
        int indexOf = substring.indexOf(63);
        if (indexOf > 0) {
            substring = substring.substring(0, indexOf);
        }
        if (substring.length() == 0 || !substring.contains(".")) {
            substring = "backpain-update.apk";
        }
        try {
            DownloadManager downloadManager = (DownloadManager) getSystemService("download");
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(uri2));
            if (str == null || str.length() == 0) {
                str = "application/vnd.android.package-archive";
            }
            request.setMimeType(str);
            request.setTitle("Back pain — تحميل");
            request.setDescription("بينزل في الخلفية. اضغط التنبيه لما يخلص عشان تركّب.");
            request.setNotificationVisibility(1);
            request.setAllowedOverMetered(true);
            request.setAllowedOverRoaming(true);
            try {
                request.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, substring);
            } catch (Throwable th) {
            }
            downloadManager.enqueue(request);
            toast("بينزل في الخلفية — اضغط التنبيه لما يخلص");
        } catch (Throwable th2) {
            openExternal(uri);
        }
    }

    private void toast(String str) {
        try {
            Toast.makeText(this, str, 1).show();
        } catch (Throwable th) {
        }
    }

    @Override // android.app.Activity, android.view.KeyEvent.Callback
    public boolean onKeyDown(int i, KeyEvent keyEvent) {
        if (i == 4) {
            LinearLayout linearLayout = this.browserOv;
            if (linearLayout != null && linearLayout.getVisibility() == 0) {
                closeBrowser();
                return true;
            }
            WebView webView = this.browser;
            if (webView != null && webView.canGoBack()) {
                this.browser.goBack();
                return true;
            }
            WebView webView2 = this.web;
            if (webView2 != null && webView2.canGoBack()) {
                this.web.goBack();
                return true;
            }
        }
        return super.onKeyDown(i, keyEvent);
    }
}
