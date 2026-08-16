# طباعة الحروف على الطابعة الحرارية

برنامج ويب ثابت لطباعة **الحروف العربية حرفاً حرفاً** و**الحروف الإنجليزية حرفاً حرفاً** على طابعات Cat الحرارية عبر بلوتوث المتصفح.

لا يوجد سيرفر ولا تثبيت: ارفع الملفات إلى GitHub Pages وافتح الصفحة من Chrome أو Edge.

البروتوكول مأخوذ من [cat-printer-web](https://github.com/mohelm97/cat-printer-web) (منفذ Web Bluetooth لمشروع [Cat-Printer](https://github.com/NaitLee/Cat-Printer)).

## هل يعمل بدون سيرفر؟

نعم، بشرط أن تُفتح الصفحة من **https** (مثل GitHub Pages) أو من **localhost**.  
المتصفحات تمنع Web Bluetooth على `file://`، لذلك فتح الملف بالنقر المزدوج لن يطبع.

لا يعمل على Safari / Firefox / iPhone. يعمل على Chrome وEdge على ويندوز وأندرويد.

## الرفع على GitHub Pages

1. أنشئ مستودعاً جديداً وارفع محتويات هذا المجلد.
2. من Settings → Pages اختر المصدر: **Deploy from a branch** → `main` → `/ (root)`.
3. افتح الرابط: `https://USERNAME.github.io/REPO-NAME/`

## التجربة محلياً

```sh
python -m http.server 8123
```

ثم افتح `http://localhost:8123/` في Chrome أو Edge.

## الطابعات المدعومة

نفس عائلة Cat-Printer: GB01–GB03، GT01، MX05–MX11، PD01، YT01، SC03h، MXTP.

## الرخصة

GPL-3.0-or-later، مثل المشروع الأصلي. أجزاء البروتوكول من `printer_lib/commander.py` (CC0-1.0).
