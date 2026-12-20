# Vernola в Apple: підпис для сайту + Mac App Store

Потрібен твій MacBook і Apple ID з двофакторним захистом.
Один акаунт розробника дає дві речі:
1. **Підпис Developer ID**: `.dmg` із сайту відкривається без попереджень, автооновлення на Mac працює повністю.
2. **Mac App Store**: Vernola в магазині Apple.

---

## Крок 1. Apple Developer Program ($99 на рік)

1. Відкрий **developer.apple.com/programs/enroll** → Start your enrollment.
2. Тип: **Individual / Sole Proprietor**. Ім'я має збігатися з документом. Його бачитимуть люди в App Store як продавця.
3. Оплати $99. Підтвердження зазвичай займає від кількох годин до 2 днів.

Поки не прийде лист «Welcome to the Apple Developer Program», далі не підеш.

---

## Крок 2. Сертифікати (на MacBook, ~15 хв)

1. Відкрий **Keychain Access** (Зв'язка ключів) → меню Keychain Access → Certificate Assistant → **Request a Certificate From a Certificate Authority**.
   Email: твоя пошта, Common Name: Vernola, «Saved to disk» → збережи файл `CertificateSigningRequest.certSigningRequest`.
2. Відкрий **developer.apple.com/account/resources/certificates** → «+». Створи три сертифікати, кожен з тим самим CSR-файлом:
   - **Developer ID Application**: для `.dmg` на сайті;
   - **Apple Distribution**: для Mac App Store;
   - **Mac Installer Distribution**: для Mac App Store.
3. Завантаж кожен `.cer` і двічі клікни: він додасться в Keychain.

### Експорт для GitHub
4. У Keychain Access → My Certificates:
   - виділи **Developer ID Application: …** → правий клік → Export → `developer-id.p12`, придумай пароль;
   - виділи разом (Cmd) **Apple Distribution: …** і **3rd Party Mac Developer Installer / Mac Installer Distribution: …** → Export 2 items → `mas.p12`, пароль.
5. Перетвори файли на текст. Відкрий Термінал у папці з ними:
   ```
   base64 -i developer-id.p12 | pbcopy
   ```
   (текст скопіюється в буфер; для `mas.p12` так само).

---

## Крок 3. App ID і профіль для Mac App Store

1. developer.apple.com → Identifiers → «+» → App IDs → App:
   - Description: Vernola
   - Bundle ID: **Explicit** → `com.j13.vernola`
2. Profiles → «+» → **Mac App Store Connect** (Distribution) → App ID `com.j13.vernola` → сертифікат Apple Distribution → назва «Vernola MAS» → Download.
3. У Терміналі:
   ```
   base64 -i Vernola_MAS.provisionprofile | pbcopy
   ```

---

## Крок 4. Пароль для нотаризації

1. **account.apple.com** → Sign-In and Security → **App-Specific Passwords** → «+» → назва «Vernola notarize» → скопіюй пароль.
2. Team ID: developer.apple.com/account → Membership details → **Team ID** (10 символів).

---

## Крок 5. Секрети в GitHub (секрети в чат НЕ кидай)

github.com/rkpvrkddsb-sketch/vernola → **Settings → Secrets and variables → Actions → New repository secret**:

| Назва | Що вставити |
|---|---|
| `MAC_CERT_P12` | base64 з `developer-id.p12` |
| `MAC_CERT_PASSWORD` | пароль від `developer-id.p12` |
| `APPLE_ID` | пошта твого Apple ID |
| `APPLE_APP_SPECIFIC_PASSWORD` | пароль з кроку 4 |
| `APPLE_TEAM_ID` | Team ID |
| `MAS_CERTS_P12` | base64 з `mas.p12` |
| `MAS_CERTS_PASSWORD` | пароль від `mas.p12` |
| `MAS_PROVISION_PROFILE` | base64 з профілю |

Напиши мені «секрети додав». Я запущу збірку:
- нова версія для сайту буде підписана й нотаризована, без попереджень;
- з'явиться файл `Vernola-MacAppStore.pkg` для Mac App Store.

---

## Крок 6. App Store Connect

1. **appstoreconnect.apple.com** → Apps → «+» → New App:
   - Platform: **macOS**
   - Name: **Vernola**
   - Primary language: English (U.S.)
   - Bundle ID: `com.j13.vernola`
   - SKU: `vernola-mac`
2. Заповни сторінку (тексти з `LISTING.md`, скріншоти з `screens-mac`, 2880×1800):
   - Category: Productivity
   - Price: Free
   - Privacy Policy URL: https://rkpvrkddsb-sketch.github.io/vernola/privacy.html
   - Support URL: https://rkpvrkddsb-sketch.github.io/vernola/
   - App Privacy: **Data Not Collected**
   - Age Rating: відповіді «None» → 4+
3. Завантаж `Vernola-MacAppStore.pkg` програмою **Transporter** (безкоштовна, з Mac App Store): увійди Apple ID → перетягни `.pkg` → Deliver.
4. Через 10–30 хв збірка з'явиться в App Store Connect → обери її у версії → **Add for Review → Submit**.

Перевірка Apple зазвичай займає 1–3 дні. Якщо відхилять, скинь мені текст: виправимо.
