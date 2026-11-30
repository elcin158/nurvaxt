const fs = require('fs');
const path = require('path');
const plist = require('@expo/plist').default;
const { withXcodeProject } = require('expo/config-plugins');

const targetName = 'NurvaxtPrayerWidgets';
const groupKey = 'com.apple.security.application-groups';
const appGroup = 'group.az.nurvaxt.app';
const extensionEntitlements = { [groupKey]: [appGroup] };

function configureTarget(project, bundleIdentifier) {
  const targets = Object.values(project.pbxNativeTargetSection());
  if (targets.some((target) => target.name?.replaceAll('"', '') === targetName)) return;
  // node-xcode attaches a dependency only if both sections exist in a single-target project.
  const objects = project.hash.project.objects;
  objects.PBXContainerItemProxy ??= {};
  objects.PBXTargetDependency ??= {};
  const extension = project.addTarget(targetName, 'app_extension', targetName, bundleIdentifier);
  const product = objects.PBXFileReference[extension.pbxNativeTarget.productReference];
  delete product.fileEncoding;
  delete product.lastKnownFileType;

  // Embed before scripts that process the completed application bundle.
  const phases = project.getFirstTarget().firstTarget.buildPhases;
  const embed = phases.pop();
  const resources = phases.findIndex((phase) => phase.comment === 'Resources');
  phases.splice(resources + 1, 0, embed);
  const embeddedProduct = objects.PBXCopyFilesBuildPhase[embed.value].files[0];
  objects.PBXBuildFile[embeddedProduct.value].settings = { ATTRIBUTES: ['RemoveHeadersOnCopy'] };

  project.addBuildPhase([], 'PBXSourcesBuildPhase', 'Sources', extension.uuid);

  const sources = project.addPbxGroup([], targetName, '../modules/nurvaxt-widgets');
  project.addToPbxGroup(sources.uuid, project.getFirstProject().firstProject.mainGroup);
  for (const file of [
    'ios/PrayerPresentation.swift',
    'extension/PrayerWidget.swift',
    'extension/PrayerLiveActivity.swift',
  ]) {
    const source = project.addSourceFile(file, { target: extension.uuid }, sources.uuid);
    delete objects.PBXFileReference[source.fileRef].explicitFileType;
  }

  const configs =
    project.pbxXCConfigurationList()[extension.pbxNativeTarget.buildConfigurationList];
  for (const { value } of configs.buildConfigurations) {
    Object.assign(project.pbxXCBuildConfigurationSection()[value].buildSettings, {
      APPLICATION_EXTENSION_API_ONLY: 'YES',
      CODE_SIGN_ENTITLEMENTS: targetName + '/Widgets.entitlements',
      INFOPLIST_FILE: targetName + '/Info.plist',
      IPHONEOS_DEPLOYMENT_TARGET: '16.2',
      SWIFT_VERSION: '5.0',
      TARGETED_DEVICE_FAMILY: '"1"',
    });
  }
}

function writeExtensionPlists(iosRoot, version, buildNumber) {
  const dir = path.join(iosRoot, targetName);
  fs.mkdirSync(dir, { recursive: true });
  const info = {
    CFBundleDisplayName: 'NurVaxt',
    CFBundleExecutable: '$(EXECUTABLE_NAME)',
    CFBundleIdentifier: '$(PRODUCT_BUNDLE_IDENTIFIER)',
    CFBundleInfoDictionaryVersion: '6.0',
    CFBundleName: '$(PRODUCT_NAME)',
    CFBundlePackageType: 'XPC!',
    CFBundleShortVersionString: version,
    CFBundleVersion: buildNumber,
    NSExtension: { NSExtensionPointIdentifier: 'com.apple.widgetkit-extension' },
  };
  fs.writeFileSync(path.join(dir, 'Info.plist'), plist.build(info));
  fs.writeFileSync(path.join(dir, 'Widgets.entitlements'), plist.build(extensionEntitlements));
}

module.exports = function withNurvaxtIosWidgets(config) {
  const ios = config.ios;
  const bundleIdentifier = ios.bundleIdentifier + '.widgets';
  ios.infoPlist = { ...ios.infoPlist, NSSupportsLiveActivities: true };
  ios.entitlements = {
    ...ios.entitlements,
    [groupKey]: [...new Set([...(ios.entitlements?.[groupKey] ?? []), appGroup])],
  };

  config.extra ??= {};
  const eas = (config.extra.eas ??= {});
  const build = (eas.build ??= {});
  const experimental = (build.experimental ??= {});
  const easIos = (experimental.ios ??= {});
  easIos.appExtensions = [
    ...(easIos.appExtensions ?? []).filter((item) => item.targetName !== targetName),
    { targetName, bundleIdentifier, entitlements: extensionEntitlements },
  ];
  return withXcodeProject(config, (mod) => {
    configureTarget(mod.modResults, bundleIdentifier);
    writeExtensionPlists(
      mod.modRequest.platformProjectRoot,
      ios.version ?? config.version,
      ios.buildNumber ?? '1',
    );
    return mod;
  });
};
