module.exports = {
  productName: 'SentinelTray',
  appId: 'com.sentineltray.app',
  asar: true,
  files: [
    'dist/**/*',
    'resources/**/*',
    'node_modules/**/*',
    'package.json'
  ],
  mac: {
    target: ['dmg', 'zip'],
    arch: ['arm64', 'x64'],
    icon: 'resources/icons/app.icns',
    entitlements: 'resources/entitlements.plist'
  },
  dmg: {
    sign: false
  },
  directories: {
    output: 'release',
    buildResources: 'resources'
  }
};
