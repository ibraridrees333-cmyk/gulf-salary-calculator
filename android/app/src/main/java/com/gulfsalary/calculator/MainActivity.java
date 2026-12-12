package com.gulfsalary.calculator;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.widget.LinearLayout;
import com.google.android.gms.ads.*;
public class MainActivity extends Activity {
 private AdView banner; private WebView web;
 @Override public void onCreate(Bundle state){super.onCreate(state);
 LinearLayout layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);
 layout.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
 web=new WebView(this);web.getSettings().setJavaScriptEnabled(true);web.getSettings().setAllowFileAccess(false);web.getSettings().setAllowContentAccess(false);
 layout.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(layout);web.loadUrl("file:///android_asset/index.html");
 MobileAds.initialize(this,status->runOnUiThread(()->{if(isFinishing()||isDestroyed())return;banner=new AdView(this);banner.setAdSize(AdSize.BANNER);banner.setAdUnitId("ca-app-pub-3940256099942544/6300978111");layout.addView(banner,new LinearLayout.LayoutParams(-1,-2));banner.loadAd(new AdRequest.Builder().build());}));
 }
 @Override protected void onPause(){if(banner!=null)banner.pause();super.onPause();}
 @Override protected void onResume(){super.onResume();if(banner!=null)banner.resume();}
 @Override protected void onDestroy(){if(banner!=null)banner.destroy();if(web!=null)web.destroy();super.onDestroy();}
}