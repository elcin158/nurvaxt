import ActivityKit
import ExpoModulesCore
import UIKit
import WidgetKit

struct LivePrayerRecord: Record {
    @Field var location: String = ""
    @Field var title: String = ""
    @Field var clock: String = ""
    @Field var timestamp: Double = 0
}

public final class NurvaxtWidgetsModule: Module {
    public func definition() -> ModuleDefinition {
        Name("NurvaxtWidgets")

        Constant("supportsLiveActivities") {
            if #available(iOS 16.2, *) { return true }
            return false
        }

        Function("liveActivitiesAllowed") {
            if #available(iOS 16.2, *) { return ActivityAuthorizationInfo().areActivitiesEnabled }
            return false
        }

        AsyncFunction("replaceWidgetPlan") { (json: String) in
            guard let url = PrayerWidgetStore.scheduleURL else {
                throw NSError(domain: "NurvaxtWidgets", code: 1, userInfo: [
                    NSLocalizedDescriptionKey: "Widget üçün ortaq yaddaş açılmadı."
                ])
            }
            let data = Data(json.utf8)
            guard (try? Data(contentsOf: url)) != data else { return }
            try data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            WidgetCenter.shared.reloadTimelines(ofKind: PrayerWidgetStore.kind)
        }

        AsyncFunction("setLivePrayer") { (prayer: LivePrayerRecord?) async throws in
            if #available(iOS 16.2, *) {
                try await Self.setLivePrayer(prayer)
            }
        }
    }

    @available(iOS 16.2, *)
    @MainActor
    private static func setLivePrayer(_ prayer: LivePrayerRecord?) async throws {
        let activities = Activity<PrayerActivityAttributes>.activities
        guard let prayer, prayer.timestamp / 1000 > Date().timeIntervalSince1970,
              ActivityAuthorizationInfo().areActivitiesEnabled else {
            for activity in activities { await activity.end(nil, dismissalPolicy: .immediate) }
            return
        }

        let deadline = Date(timeIntervalSince1970: prayer.timestamp / 1000)
        let state = PrayerActivityAttributes.ContentState(
            location: prayer.location, title: prayer.title, clock: prayer.clock, deadline: deadline
        )
        let content = ActivityContent(state: state, staleDate: deadline)
        if let existing = activities.first {
            if existing.content.state != state { await existing.update(content) }
            for extra in activities.dropFirst() { await extra.end(nil, dismissalPolicy: .immediate) }
        } else if UIApplication.shared.applicationState == .active {
            _ = try Activity.request(attributes: PrayerActivityAttributes(), content: content, pushType: nil)
        }
    }
}
