# تطبيق منصة الشرق الأوسط التعليمية — أندرويد

تطبيق أندرويد يفتح منصة الشرق الأوسط التعليمية (middleeast.stream) في واجهة تطبيق أصلية.

## المميزات
- 🚀 شاشة ترحيب بشعار المنصة
- 📱 واجهة ملء الشاشة بدون شريط عنوان المتصفح
- 🔗 الروابط الخارجية تُفتح في المتصفح
- 📡 شاشة "لا يوجد اتصال" مع زر إعادة المحاولة
- 🌙 دعم الوضع الداكن
- ⬅️ زر الرجوع يتنقل في تاريخ الصفحات
- 🎨 ألوان شريط الحالة وشريط التنقل مطابقة للمنصة

## البناء التلقائي
عند رفع تعديل في مجلد `android/` إلى GitHub، يبني GitHub Actions ملف APK تلقائيًا.

**للحصول على الـAPK:**
1. اذهب إلى صفحة المستودع على GitHub
2. اضغط **Actions** في الأعلى
3. اختر **Build Android APK**
4. اضغط على آخر تشغيل ناجح (✅)
5. انزل لقسم **Artifacts** وحمّل `middleeast-debug-apk`

## البناء المحلي
```bash
cd android
./gradlew assembleDebug
# الملف الناتج: app/build/outputs/apk/debug/app-debug.apk
```

## التوقيع للنشر على Google Play
1. أنشئ keystore: `keytool -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias middleeast`
2. حوّله لـ base64: `base64 -w 0 release.jks`
3. أضف الأسرار في GitHub → Settings → Secrets:
   - `KEYSTORE_BASE64` = الناتج من الخطوة 2
   - `KEYSTORE_PASSWORD` = كلمة المرور
   - `KEY_ALIAS` = `middleeast`
   - `KEY_PASSWORD` = كلمة المرور
4. شغّل GitHub Actions يدويًا → يظهر `middleeast-release-apk`
