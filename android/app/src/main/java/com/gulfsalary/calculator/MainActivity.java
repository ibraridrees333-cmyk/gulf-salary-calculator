package com.gulfsalary.calculator;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.widget.LinearLayout;
import com.google.android.gms.ads.*;
import com.google.android.ump.*;
import android.util.Log;
import android.widget.Button;
public class MainActivity extends Activity {
 private AdView banner; private WebView web; private boolean adsStarted;
 @Override public void onCreate(Bundle state){super.onCreate(state);
 LinearLayout layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);
 layout.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
 web=new WebView(this);web.getSettings().setJavaScriptEnabled(true);web.getSettings().setAllowFileAccess(false);web.getSettings().setAllowContentAccess(false);
 layout.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(layout);web.loadUrl("file:///android_asset/index.html");
 ConsentInformation consent=UserMessagingPlatform.getConsentInformation(this);
 Button privacy=new Button(this);privacy.setText("Privacy choices");privacy.setVisibility(android.view.View.GONE);layout.addView(privacy,new LinearLayout.LayoutParams(-1,-2));
 privacy.setOnClickListener(v->UserMessagingPlatform.showPrivacyOptionsForm(this,error->{if(error!=null)Log.w("GulfAds",error.getMessage());}));
 ConsentRequestParameters.Builder params=new ConsentRequestParameters.Builder();
 final boolean eeaTest=(getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE)!=0 && getIntent().getBooleanExtra("test_eea",false);
 if(eeaTest){
 // Reset only for an explicitly requested fresh-consent test. Ordinary EEA test restarts preserve consent.
 if(getIntent().getBooleanExtra("reset_ump_consent",false))consent.reset();
 ConsentDebugSettings.Builder debug=new ConsentDebugSettings.Builder(this).setDebugGeography(ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_EEA);
 String testHash=getIntent().getStringExtra("ump_test_device_hash");
 if(testHash!=null && testHash.matches("[A-Fa-f0-9]{32}"))debug.addTestDeviceHashedId(testHash);
 params.setConsentDebugSettings(debug.build());
 Log.i("GulfAds","EEA_TEST_MODE");
 }
 consent.requestConsentInfoUpdate(this,params.build(),()->{
 Log.i("GulfAds","CONSENT_STATUS "+consent.getConsentStatus());
 privacy.setVisibility(consent.getPrivacyOptionsRequirementStatus()==ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED?android.view.View.VISIBLE:android.view.View.GONE);
 Log.i("GulfAds","CONSENT_FORM_AVAILABLE "+consent.isConsentFormAvailable());
 UserMessagingPlatform.loadAndShowConsentFormIfRequired(this,error->{if(error!=null)Log.w("GulfAds","CONSENT_FORM_ERROR "+error.getErrorCode()+" "+error.getMessage());else Log.i("GulfAds","CONSENT_FORM_CALLBACK "+consent.getConsentStatus());if(!eeaTest && consent.canRequestAds())startAds(layout);});
 },error->{Log.w("GulfAds","CONSENT_UPDATE_ERROR "+error.getErrorCode()+" "+error.getMessage());if(!eeaTest && consent.canRequestAds())startAds(layout);});
 if(!eeaTest && consent.canRequestAds())startAds(layout);
 }
 private void startAds(LinearLayout layout){
 if(adsStarted||isFinishing()||isDestroyed())return;adsStarted=true;
 MobileAds.initialize(this,status->runOnUiThread(()->{if(isFinishing()||isDestroyed())return;banner=new AdView(this);banner.setAdSize(AdSize.BANNER);banner.setAdUnitId("ca-app-pub-3940256099942544/6300978111");banner.setAdListener(new AdListener(){@Override public void onAdLoaded(){Log.i("GulfAds","TEST_AD_LOADED");}@Override public void onAdFailedToLoad(LoadAdError error){Log.w("GulfAds","TEST_AD_FAILED "+error.getCode()+" "+error.getMessage());}});layout.addView(banner,new LinearLayout.LayoutParams(-1,-2));banner.loadAd(new AdRequest.Builder().build());}));
 }
 @Override protected void onPause(){if(banner!=null)banner.pause();super.onPause();}
 @Override protected void onResume(){super.onResume();if(banner!=null)banner.resume();}
 @Override protected void onDestroy(){if(banner!=null)banner.destroy();if(web!=null)web.destroy();super.onDestroy();}
}