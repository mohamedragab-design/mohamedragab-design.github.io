package com.mohamedragab.numbersfinder;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import android.webkit.WebViewClient;

import android.widget.FrameLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    static final String HOME = "https://mohamedragab-design.github.io/numbers/";
    static final String VERSION_LABEL = "v1.6 (7)";
    static final String CV_URL = "https://mohamedragab-design.github.io/numbers/cv/Mohamed-Ragab-CV-821a5c3c.pdf";
    static final int REQ_PICK = 41;
    String pTo = "", pSubj = "", pBody = "";
    WebView web;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F4F7FB"));
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " NumbersFinder/1.6");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return handle(r.getUrl());
            }
        });
        web.addJavascriptInterface(new Bridge(), "NApp");
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        TextView ver = new TextView(this);
        ver.setText(VERSION_LABEL);
        ver.setTextSize(10);
        ver.setTextColor(Color.parseColor("#7A8AA0"));
        ver.setPadding(12, 4, 12, 4);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.START);
        root.addView(ver, lp);
        setContentView(root);
        if (b == null) web.loadUrl(HOME); else web.restoreState(b);
    }

    /** Called from the page: he picks his CV from the phone, then the mail app opens with it attached. */
    public class Bridge {
        @JavascriptInterface
        public void pickSend(String to, String subject, String body) { pickSendNow(to, subject, body); }

        @JavascriptInterface
        public void shareCv(String to, String subject, String body) { shareCvNow(to, subject, body); }
    }

    /** Sends the hosted CV straight into the mail app as the attachment. */
    void shareCvNow(final String to, final String subject, final String body) {
        final File f = CvProvider.cvFile(this);
        if (f.exists() && f.length() > 1000) { sendWithCv(to, subject, body); return; }
        new Thread(new Runnable() {
            public void run() {
                boolean ok = false;
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(CV_URL).openConnection();
                    c.setConnectTimeout(15000); c.setReadTimeout(25000); c.setInstanceFollowRedirects(true);
                    InputStream in = c.getInputStream();
                    FileOutputStream o = new FileOutputStream(f);
                    byte[] buf = new byte[8192]; int n;
                    while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                    o.close(); in.close();
                    ok = f.length() > 1000;
                } catch (Exception e) { ok = false; }
                final boolean good = ok;
                runOnUiThread(new Runnable() { public void run() {
                    if (good) sendWithCv(to, subject, body); else mailOnly(to, subject, body);
                }});
            }
        }).start();
    }

    void sendWithCv(String to, String subject, String body) {
        Uri cu = Uri.parse("content://com.mohamedragab.numbersfinder.cv/cv.pdf");
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("application/pdf");
        i.putExtra(Intent.EXTRA_STREAM, cu);
        i.putExtra(Intent.EXTRA_SUBJECT, subject);
        i.putExtra(Intent.EXTRA_TEXT, body);
        if (to != null && to.length() > 0) i.putExtra(Intent.EXTRA_EMAIL, new String[]{to});
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try { startActivity(Intent.createChooser(i, "Send application")); }
        catch (Exception e) { mailOnly(to, subject, body); }
    }

    void pickSendNow(String to, String subject, String body) {
        pTo = to == null ? "" : to; pSubj = subject == null ? "" : subject; pBody = body == null ? "" : body;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
            "application/pdf", "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
        i.addCategory(Intent.CATEGORY_OPENABLE);
        try { startActivityForResult(Intent.createChooser(i, "Choose your CV"), REQ_PICK); }
        catch (Exception e) { mailOnly(pTo, pSubj, pBody); }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_PICK && res == RESULT_OK && data != null && data.getData() != null) {
            Uri u = data.getData();
            String t = data.getType() == null ? "application/pdf" : data.getType();
            Intent s = new Intent(Intent.ACTION_SEND);
            s.setType(t);
            s.putExtra(Intent.EXTRA_STREAM, u);
            s.putExtra(Intent.EXTRA_SUBJECT, pSubj);
            s.putExtra(Intent.EXTRA_TEXT, pBody);
            if (pTo.length() > 0) s.putExtra(Intent.EXTRA_EMAIL, new String[]{pTo});
            s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            try { startActivity(Intent.createChooser(s, "Send application")); }
            catch (Exception e) { mailOnly(pTo, pSubj, pBody); }
        }
        super.onActivityResult(req, res, data);
    }

    void mailOnly(String to, String subject, String body) {
        try {
            Uri m = Uri.parse("mailto:" + (to == null ? "" : to)
                + "?subject=" + Uri.encode(subject) + "&body=" + Uri.encode(body));
            Intent i = new Intent(Intent.ACTION_SENDTO, m);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) { }
    }

    boolean handle(Uri u) {
        String sch = u.getScheme() == null ? "" : u.getScheme().toLowerCase();
        String host = u.getHost() == null ? "" : u.getHost().toLowerCase();
        boolean wa = sch.equals("whatsapp") || sch.equals("tel")
            || (sch.equals("https") || sch.equals("http")) && (host.equals("wa.me") || host.equals("api.whatsapp.com") || host.equals("web.whatsapp.com"));
        if (wa) {
            try {
                Intent i = new Intent(sch.equals("tel") ? Intent.ACTION_DIAL : Intent.ACTION_VIEW, u);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception e) { }
            return true;
        }
        String pkg = socialPkg(host);
        if (pkg != null && (sch.equals("https") || sch.equals("http"))) {
            if (openSocial(u, pkg)) return true;
            return false; // nothing handled it: show the page in the WebView
        }
        // any site outside the app opens in the real browser, so application pages work normally
        boolean appHost = host.endsWith("mohamedragab-design.github.io");
        if ((sch.equals("https") || sch.equals("http")) && !appHost) {
            try { Intent i = new Intent(Intent.ACTION_VIEW, u); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); return true; } catch (Exception e) { }
        }
        if (sch.equals("https")) return false;
        if (sch.equals("http")) { web.loadUrl(u.buildUpon().scheme("https").build().toString()); return true; }
        return true;
    }

    static String socialPkg(String h) {
        if (h.endsWith("instagram.com")) return "com.instagram.android";
        if (h.endsWith("facebook.com") || h.equals("fb.com") || h.equals("fb.me")) return "com.facebook.katana";
        if (h.endsWith("tiktok.com")) return "com.zhiliaoapp.musically";
        if (h.equals("x.com") || h.endsWith(".x.com") || h.endsWith("twitter.com")) return "com.twitter.android";
        if (h.endsWith("linkedin.com")) return "com.linkedin.android";
        if (h.endsWith("youtube.com") || h.equals("youtu.be")) return "com.google.android.youtube";
        return null;
    }

    boolean openSocial(Uri u, String pkg) {
        String[] pkgs = pkg.equals("com.zhiliaoapp.musically") ? new String[]{pkg, "com.ss.android.ugc.trill"}
            : pkg.equals("com.facebook.katana") ? new String[]{pkg, "com.facebook.lite"} : new String[]{pkg};
        for (String p : pkgs) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, u);
                i.setPackage(p);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
                return true;
            } catch (Exception e) { }
        }
        // app not installed or does not take this link: open the app itself if installed, else fall back to the WebView
        for (String p : pkgs) {
            try {
                Intent l = getPackageManager().getLaunchIntentForPackage(p);
                if (l != null) { l.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(l); return true; }
            } catch (Exception e) { }
        }
        return false;
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
}
