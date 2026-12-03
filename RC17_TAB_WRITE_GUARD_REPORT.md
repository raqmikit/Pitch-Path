# Pitch Path V8.2 RC17 — Tab Write Guard Candidate

## الحالة والمرجع
تم العمل فوق `PITCH-PATH-V8.2-RC17-SCOPE-ACCESS-GUARD-CANDIDATE.zip` حصراً. لا نشر أو GitHub أو اتصال ببيانات Supabase الإنتاجية. RC18 غير مبدوءة؛ RC17 غير معتمدة.

## المشكلة المثبتة
`CareerSync.check()` ثم `storage.setItem()` عمليتان منفصلتان. محاكاة تداخل عمليتي الكتابة في `verification/rc17-tabs/reproduce-old.cjs` على الكود المرجعي أعادت: `Accepted writers: 2 persisted: A` ثم `AssertionError: at most one competing writer may commit (2 !== 1)`. هذه محاكاة مقصودة للتداخل وليست دليلاً على وقوعه في Chromium. احتُفظ بالاختبار التاريخي وسجل فشله؛ لا يُشغّل كاختبار انحدار لأنه يعتمد واجهة الكتابة القديمة غير المقفلة.

## الإصلاح
- `src/lib/careerTabLease.ts`: قفل Web Locks حصري باسم مشتق من مفتاح حفظ المسيرة (حساب مستقل أو ضيف)، ورفض التبويب المنافس، دون مهلة تسمح بسرقة القفل أو بديل غير آمن. يتطلب HTTPS/سياقاً آمناً ومتصفحاً متوافقاً.
- `src/lib/careerSync.ts`: التحقق من القفل، الحفاظ على التحقق من قيمة الحفظ السابقة، وتأخير تحرير القفل عند الإغلاق الصريح إلى حين انتهاء عمليات المزامنة وحل التعارض الجارية. لا تغيير في صيغة journal أو الحفظ السابق. وسيط القفل اختياري للاختبارات والواجهات البرمجية القديمة؛ واجهة App الحالية تمرره صراحةً.
- `src/App.tsx`: الحصول على القفل قبل قراءة النسخة التي ستستخدمها الجلسة للكتابة؛ حماية الحفظ للضيف والحساب؛ رسالة عربية وزر إعادة فتح الصفحة عند رفض القفل. لا انتقال تلقائي إلى تبويب ببيانات قديمة، وتظل المباريات السريعة غير المرتبطة بالمسيرة متاحة.
- `checks/careerTabLeaseRC17.cjs`: اختبارات للمحركات الفعلية مع محاكاة LockManager وStorage والنقل السحابي. تشمل رفض التبويب الثاني، اختلاف الحسابات، القفل الخاطئ، غياب دعم Web Locks، حفظ الضيف v2، تغيّر التخزين خارج الجلسة، إغلاق الجلسة أثناء رفع المباراة، استرجاع الإقرار المفقود دون تكرار، وإغلاق الجلسة أثناء حل التعارض.

## نتائج التنفيذ الفعلي
| الفحص | النتيجة |
|---|---|
| محاكاة الخلل قبل الإصلاح | فشل متوقع 2 != 1 |
| اختبار القفل الجديد | ناجح؛ 3 مجموعات تحقق ضمن السكربت |
| ترجمة نظيفة للمحركات (`tsc --project checks/tsconfig.regression.json`) | ناجح |
| الانحدار على الكود الأخير | 68/68، صفر فشل، 87.9 ثانية، 4 عمليات متوازية |
| صياغة TypeScript/TSX للملفات المعدلة | ناجح |
| فحص ربط واجهة App بالقفل | ناجح، فحص مصدر وليس تنفيذ واجهة |
| Chromium 144.0.7559.96 | شُغّل المتصفح؛ فشل فتح localhost وصفحة HTTPS المحاكية بـ `net::ERR_BLOCKED_BY_ADMINISTRATOR` قبل تشغيل سيناريو التبويبين |
| Supabase الحقيقي | غير مختبر |

ملفات السجلات داخل `verification/rc17-tabs/`، ومنها `race-before.log`, `lease-node.log`, `regression-final.log`, `app-syntax-wiring.log`, `browser-localhost-failure.log`, `browser.log`.

## الاعتماديات والبناء
- `npm ping --fetch-retries=0 --fetch-timeout=2500`: exit 1، `getaddrinfo EAI_AGAIN registry.npmjs.org`.
- `npm ci --include=dev --no-audit --no-fund`: exit 1، `EUSAGE`، غياب package-lock.json أو npm-shrinkwrap.json.
- `npm run build`: `vite: not found`.
- `npm run lint`: `TS2688: Cannot find type definition file for 'vite/client'`.
- لم تُكرر محاولة npm install بعد فشل اختبار الاتصال في هذه الخطوة؛ لا يوجد ملف قفل جديد. `package.json` بقي مطابقاً للمرجع (SHA-256: `6e90ed3224620450453ecb855d327f515d3ef7035f7bc9c5ad20508daf449df5`). جميع الترحيلات الستة مطابقة للمرجع.

## القيود والقرار
القفل يحمي نسخ التطبيق المتعاونة على نفس origin/profile؛ لا يمكن فرضه على عميل قديم لا يستخدم Web Locks أو على ملفات المتصفح المنفصلة. التحقق من قيمة التخزين السابقة احتياط إضافي وليس قفلاً ذرياً للعميل غير المتعاون. لا يوجد إثبات مباشر للسلوك عبر تبويبات Chromium بسبب سياسة البيئة، ولا اختبار واجهة React كاملة. عند إنهاء عملية المتصفح قسراً قد يحرر المتصفح القفل قبل اكتمال طلب شبكي؛ حماية CAS/المعاملات الذرية السابقة ما زالت ضرورية، ولم تُثبت في Supabase حقيقي. التثبيت النظيف والبناء والتكامل مع Supabase والاختبار الكامل في المتصفح ما زالت شروط اعتماد RC17 معلقة. لا تنتقل إلى RC18.

## إعادة التشغيل
- استعد/ولّد package-lock.json في بيئة متصلة دون تعديل package.json، ثم `npm ci --include=dev`, `npm run lint`, `npm run test:regression`, `npm run build`, `node checks/deployArtifact.cjs`.
- لاختبار التبويبين في Chromium: `python verification/rc17-tabs/browser-test.py` (Python Playwright، Chromium، مترجم TypeScript؛ يمكن تعديل مسار Chromium حسب نظام التشغيل). الاختبار يستخدم استجابات محلية محاكية ولا يتصل بالإنتاج.
- اختبر ترحيلات Supabase الستة في مشروع اختبار معزول قبل أي نشر أو اعتماد.

## تدقيق التراكم
- الملفات السابقة المحفوظة: 574/574.
- الملفات المعدلة: 5 (CHANGELOG.md, CLOUD_SAVE_SETUP.md, checks/regression.sh, src/App.tsx, src/lib/careerSync.ts).
- الملفات المحذوفة: 0.
- الملفات المضافة: 29 (بما في ذلك التقرير والسجلات).
- إجمالي الملفات: 603.
- جميع ملفات Supabase دون تعديل.
