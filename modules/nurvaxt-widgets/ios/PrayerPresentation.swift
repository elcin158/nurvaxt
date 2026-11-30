import Foundation
import ActivityKit

enum PrayerWidgetStore {
    static let group = "group.az.nurvaxt.app"
    static let kind = "NurvaxtPrayerTimes"

    static var scheduleURL: URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group)?
            .appendingPathComponent("prayer-widget-v1.json")
    }
}

@available(iOS 16.2, *)
struct PrayerActivityAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        let location: String
        let title: String
        let clock: String
        let deadline: Date
    }
}
