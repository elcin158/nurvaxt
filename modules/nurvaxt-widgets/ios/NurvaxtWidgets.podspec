Pod::Spec.new do |s|
  s.name = 'NurvaxtWidgets'
  s.version = '1.0.0'
  s.summary = 'NurVaxt prayer widgets and Live Activities'
  s.homepage = 'https://github.com/elcin158/nurvaxt'
  s.author = 'NurVaxt'
  s.license = { :type => 'UNLICENSED' }
  s.source = { :git => 'https://github.com/elcin158/nurvaxt.git' }
  s.platform = :ios, '15.1'
  s.swift_version = '5.0'
  s.static_framework = true
  s.source_files = '*.swift'
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'WidgetKit'
  s.weak_frameworks = 'ActivityKit'
end
