const fs = require('fs');
const path = require('path');

const manifestPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at', manifestPath);
  process.exit(1);
}

let manifest = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.CAMERA',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.VIBRATE'
];

for (const perm of permissions) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '<application',
      `    <uses-permission android:name="${perm}" />\n    <application`
    );
  }
}

// Add com.beeptrack.app://auth-callback deep link intent filter for Google Sign-In
const deepLinkFilter = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.beeptrack.app" android:host="auth-callback" />
            </intent-filter>`;

if (!manifest.includes('com.beeptrack.app')) {
  manifest = manifest.replace('</activity>', `${deepLinkFilter}\n        </activity>`);
}

fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('Configured AndroidManifest.xml with Camera, Notifications & Google Sign-In deep link.');

// Copy app icon to mipmap folders if present
const iconSrc = path.join(__dirname, '..', 'www', 'icon-512.png');
const resDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');
if (fs.existsSync(iconSrc) && fs.existsSync(resDir)) {
  for (const dir of fs.readdirSync(resDir)) {
    if (dir.startsWith('mipmap-')) {
      const target = path.join(resDir, dir, 'ic_launcher.png');
      const targetRound = path.join(resDir, dir, 'ic_launcher_round.png');
      try {
        if (fs.existsSync(target)) fs.copyFileSync(iconSrc, target);
        if (fs.existsSync(targetRound)) fs.copyFileSync(iconSrc, targetRound);
      } catch (e) {}
    }
  }
  console.log('Updated Android launcher icons.');
}
