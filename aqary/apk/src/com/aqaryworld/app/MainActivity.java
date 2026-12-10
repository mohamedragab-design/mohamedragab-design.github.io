package com.aqaryworld.app;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;

public class MainActivity extends Activity {
  static final String HOME="https://mohamedragab-design.github.io/aqary/";
  static final String UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
  WebView w; ValueCallback<Uri[]> cb; boolean fell=false;
  FrameLayout root; LinearLayout overlay; WebView ov; TextView otitle;

  class Bridge{
    @JavascriptInterface public void openSite(final String url, final String name){
      runOnUiThread(new Runnable(){ public void run(){ showOverlay(url,name); }});
    }
    @JavascriptInterface public void closeSite(){
      runOnUiThread(new Runnable(){ public void run(){ hideOverlay(); }});
    }
  }

  @Override protected void onCreate(Bundle b){ super.onCreate(b);
    root=new FrameLayout(this);
    w=new WebView(this); root.addView(w,new FrameLayout.LayoutParams(-1,-1));
    setContentView(root);
    WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(true); s.setMediaPlaybackRequiresUserGesture(false); s.setUserAgentString(UA);
    w.addJavascriptInterface(new Bridge(),"AQ");
    w.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){ Uri u=r.getUrl(); String h=u.getHost(); String sc=u.getScheme();
        if("file".equals(sc)|| (h!=null&&h.equals("mohamedragab-design.github.io"))) return false;
        try{ startActivity(new Intent(Intent.ACTION_VIEW,u)); }catch(Exception e){} return true; }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e){
        if(r.isForMainFrame() && !fell){ fell=true; v.loadUrl("file:///android_asset/index.html"); } }
    });
    w.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p){
        if(cb!=null) cb.onReceiveValue(null); cb=c;
        try{ Intent i=new Intent(Intent.ACTION_GET_CONTENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("image/*"); i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
          startActivityForResult(Intent.createChooser(i,"Aqary World"),7); }catch(Exception e){ cb=null; return false; } return true; } });
    w.loadUrl(HOME);
  }

  void showOverlay(final String url, final String name){
    if(overlay!=null){ hideOverlay(); }
    CookieManager.getInstance().setAcceptCookie(true);
    overlay=new LinearLayout(this); overlay.setOrientation(LinearLayout.VERTICAL); overlay.setBackgroundColor(Color.WHITE);
    LinearLayout bar=new LinearLayout(this); bar.setOrientation(LinearLayout.HORIZONTAL); bar.setGravity(Gravity.CENTER_VERTICAL);
    bar.setBackgroundColor(Color.parseColor("#4F46E5")); bar.setPadding(18,26,18,18);
    TextView back=new TextView(this); back.setText("‹"); back.setTextColor(Color.WHITE); back.setTextSize(30); back.setPadding(0,0,26,6);
    back.setOnClickListener(new View.OnClickListener(){ public void onClick(View v){ hideOverlay(); }});
    otitle=new TextView(this); otitle.setText(name); otitle.setTextColor(Color.WHITE); otitle.setTextSize(16); otitle.setSingleLine(true);
    otitle.setLayoutParams(new LinearLayout.LayoutParams(0,-2,1f));
    TextView out=new TextView(this); out.setText("↗"); out.setTextColor(Color.WHITE); out.setTextSize(20); out.setPadding(20,0,4,4);
    out.setOnClickListener(new View.OnClickListener(){ public void onClick(View v){ try{ startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url))); }catch(Exception e){} }});
    bar.addView(back); bar.addView(otitle); bar.addView(out);
    overlay.addView(bar,new LinearLayout.LayoutParams(-1,-2));
    ov=new WebView(this);
    WebSettings s2=ov.getSettings(); s2.setJavaScriptEnabled(true); s2.setDomStorageEnabled(true); s2.setUserAgentString(UA);
    s2.setLoadWithOverviewMode(true); s2.setUseWideViewPort(true); s2.setSupportZoom(false); s2.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
    CookieManager.getInstance().setAcceptThirdPartyCookies(ov,true);
    ov.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){ return false; }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e){
        if(r.isForMainFrame()){
          String html="<html><body style='font-family:sans-serif;padding:24px;text-align:center'><p style='font-size:16px'>الموقع مش بيسمح يفتح جوه التطبيق.</p><p><a href='"+url+"' style='color:#4F46E5;font-size:16px'>افتحه في المتصفح</a></p></body></html>";
          v.loadDataWithBaseURL(null,html,"text/html","utf-8",null);
        } }
    });
    ov.setWebChromeClient(new WebChromeClient());
    ov.loadUrl(url);
    overlay.addView(ov,new LinearLayout.LayoutParams(-1,0,1f));
    root.addView(overlay,new FrameLayout.LayoutParams(-1,-1));
  }

  void hideOverlay(){
    if(overlay!=null){ try{ overlay.removeView(ov); ov.destroy(); }catch(Exception e){} root.removeView(overlay); overlay=null; ov=null; }
  }

  @Override protected void onActivityResult(int rc,int res,Intent d){ if(rc==7&&cb!=null){ Uri[] r=null;
      if(res==RESULT_OK&&d!=null){ if(d.getClipData()!=null){ int n=d.getClipData().getItemCount(); r=new Uri[n]; for(int i=0;i<n;i++) r[i]=d.getClipData().getItemAt(i).getUri(); } else if(d.getData()!=null) r=new Uri[]{d.getData()}; }
      cb.onReceiveValue(r); cb=null; } else super.onActivityResult(rc,res,d); }

  @Override public void onBackPressed(){
    if(overlay!=null){ if(ov!=null&&ov.canGoBack()) ov.goBack(); else hideOverlay(); return; }
    if(w.canGoBack()) w.goBack(); else super.onBackPressed(); }
}
