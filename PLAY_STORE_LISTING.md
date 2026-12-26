# Google Play listing — سوقي في جيبي

## App details
- App name: سوقي في جيبي
- Package name: com.souqifijaibi.app
- Category: Shopping
- Default language: Arabic
- Short description: سوق سوداني للإعلانات والمنتجات مع تواصل مباشر بين المستخدمين.
- Contact: https://wa.me/249113031395
- Privacy policy URL after GitHub Pages is enabled: https://ab8276300-a11y.github.io/-souqi-fi-jaibi/privacy.html
- Account deletion URL after GitHub Pages is enabled: https://ab8276300-a11y.github.io/-souqi-fi-jaibi/delete-account.html
- Terms of Use URL after GitHub Pages is enabled: https://ab8276300-a11y.github.io/-souqi-fi-jaibi/terms.html

## Full description
سوقي في جيبي هو سوق إلكتروني سوداني يجمع الإعلانات والمنتجات المتنوعة في مكان واحد.

اكتشف الإعلانات حسب القسم، وابحث عن المنتجات، وتعرّف على السعر والوصف والمدينة وحالة المنتج. يمكنك التواصل مباشرة مع صاحب الإعلان عبر بيانات التواصل التي يضيفها.

المميزات:
- تصفح إعلانات ومنتجات متنوعة.
- أقسام للسيارات والعقارات والإلكترونيات والملابس والأثاث والغذائيات والخدمات وغيرها.
- بحث سريع وتصنيف حسب القسم والأحدث.
- إنشاء حساب والتحقق من البريد الإلكتروني برمز من 6 أرقام.
- نشر الإعلانات وإدارة إعلاناتك ورصيد النشر.
- التواصل المباشر بين المستخدمين؛ لا توفر المنصة خدمة توصيل.

قد يتطلب نشر إعلانات إضافية وجود رصيد نشر أو اشتراك صالح. نسخة Google Play تتيح استخدام الاشتراكات الموجودة مسبقاً ولا تعرض شراء الاشتراكات داخل التطبيق.

## Data safety draft — verify before submission
The app uses Supabase for authentication, database, and file storage.
- Account information: email address; optional display name and phone number.
- User-generated content: ad titles, descriptions, prices, categories, city, contact phone, and uploaded product photos.
- App functionality: authentication/session data and account identifiers.
- Data is used for account management, displaying ads, publishing and managing ads, customer contact, security, and support.
- Product photos and ad details are visible to other users. A phone number is visible when a user chooses to include it in a public ad.
- No advertising SDK is included.
- The Android Google Play build does not collect payment proofs or provide in-app subscription purchases; payment proof upload is available on the website version.
- Terms of Use are accepted before users can publish.
- Users can report listings and advertisers, block advertisers, and unblock them from their account.
- Admins can review reports, hide listings, or suspend advertisers.
- Account deletion is available in-app and through the external account deletion page.

Review the actual SDK behavior and complete the Play Console Data safety form accurately before submission. Do not copy this draft without verifying each answer.

## User-generated content safeguards
The app hosts public marketplace listings. It includes mandatory Terms of Use acceptance before publishing, separate report actions for listings and advertisers, user blocking and unblocking, and an admin report-review queue. The operator must actively monitor reports and remove prohibited listings or suspend abusive accounts. The policy requires ongoing moderation, not just these UI controls.

## Assets and release steps still required in Play Console
- App icon (512 × 512 PNG) is already in the repository as `icon-512.png`; verify it in the Play Console preview.
- Feature graphic (1024 × 500) still needs to be prepared.
- At least two phone screenshots showing the actual app still need to be captured on a real device or emulator after end-to-end testing.
- Store listing contact email and website.
- Content rating questionnaire, app access instructions, target audience, ads declaration, and Data safety form.
- Upload the signed Android App Bundle and complete Play App Signing enrollment.

- If the Play developer account is a personal account created after 13 November 2023, run a closed test with at least 12 testers continuously opted in for 14 days before applying for production access.
- Upload the signed AAB and enroll in Play App Signing; keep the upload keystore and passwords backed up securely.
- Complete the app content, target audience, content rating, ads declaration, Data safety, app access and contact details in Play Console.
