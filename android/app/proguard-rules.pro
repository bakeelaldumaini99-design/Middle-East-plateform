# Keep WebView JavaScript interface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep main activities
-keep class stream.middleeast.app.** { *; }
