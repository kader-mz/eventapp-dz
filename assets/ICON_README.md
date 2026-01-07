How to provide the source icon for automatic generation

1) Create a high-resolution source PNG:
   - Path: `assets/source-icon.png`
   - Recommended size: 1024x1024 px
   - Format: PNG (transparency allowed)

2) Run the generator (will produce `icon.png`, `adaptive-icon.png`, `favicon.png`, `icon-192.png`, `icon-512.png`):

```bash
npm run generate-icons
```

3) Verify `app.json` references (already configured):
- `expo.icon` -> `./assets/icon.png`
- `expo.android.adaptiveIcon.foregroundImage` -> `./assets/adaptive-icon.png`
- `expo.web.favicon` -> `./assets/favicon.png`

4) Build a standalone app to see the icon on your device (Expo Go won't show your custom icon):

```bash
# using EAS
eas build -p android --profile preview
# or for iOS
eas build -p ios --profile preview
```

Notes:
- If you don't have Node native build tools for `sharp`, follow installation notes at https://sharp.pixelplumbing.com/install
- Alternatively use an online app icon generator and copy files into `assets/`.
