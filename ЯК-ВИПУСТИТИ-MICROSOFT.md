# Vernola в Microsoft Store

Безкоштовно для приватних розробників. Microsoft сам підписує програму, тож попередження «Windows захистив ваш ПК» зникне.

## Крок 1. Акаунт розробника (~15 хв)
1. **storedeveloper.microsoft.com** → **Get started for free** → **Individual developer**.
2. Увійди Microsoft-акаунтом, підтверди особу документом і селфі.

## Крок 2. Зарезервувати назву
Partner Center (**partner.microsoft.com/dashboard**) → Apps and games → **New product** → **MSIX or PWA app** → назва **Vernola** → Reserve.

## Крок 3. Дані для пакета (надіслати мені)
Продукт Vernola → Product management → **Product identity**. Скопіюй і надішли мені 3 рядки (це не секрети):
- `Package/Identity/Name`
- `Package/Identity/Publisher` (починається з `CN=`)
- `Package/Properties/PublisherDisplayName`

Я впишу їх і за ~15 хв дам файл `Vernola-Store.appx`.

## Крок 4. Заповнити подачу (Start your submission)
- **Pricing and availability:** Free, усі ринки.
- **Properties:** Category: Productivity. Privacy policy URL: https://rkpvrkddsb-sketch.github.io/vernola/privacy.html. Website: https://rkpvrkddsb-sketch.github.io/vernola/. Support: посилання на Discord або пошта Vernola.
- **Age ratings:** анкета IARC: жодного насильства, контенту користувачів чи покупок → 3+.
- **Packages:** перетягни `Vernola-Store.appx`.
- **Store listings:** додай мови English (United States) і Ukrainian, тексти з `LISTING.md`, скріншоти з папки `screens` (`en-*`, `uk-*`), логотип `store-logo-300.png`.
- **Submission options → Notes for certification:**
  > Vernola is a free offline knowledge-map app. No account or sign-in is needed. Optional AI features require the user's own API key from a third-party service and are not needed to test the app.

## Крок 5. Submit to the Store
Перевірка Microsoft зазвичай триває від кількох годин до 3 днів.
