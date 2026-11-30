import ActivityKit
import SwiftUI
import WidgetKit

struct PrayerLiveActivity: Widget {
    typealias Context = ActivityViewContext<PrayerActivityAttributes>

    @ViewBuilder private func countdown(_ context: Context) -> some View {
        if context.isStale {
            Text(context.state.clock)
        } else {
            let deadline = context.state.deadline
            Text(timerInterval: deadline.addingTimeInterval(-86400)...deadline, countsDown: true)
        }
    }

    var body: some WidgetConfiguration {
        ActivityConfiguration(for: PrayerActivityAttributes.self) { context in
            HStack(spacing: 12) {
                Image(systemName: "moon.stars.fill").foregroundStyle(.blue)
                VStack(alignment: .leading, spacing: 3) {
                    Text(context.state.location).font(.caption).foregroundStyle(.secondary)
                    Text(context.state.title).font(.headline)
                    if context.isStale { Text("Vaxt çatdı").font(.caption) }
                }
                Spacer()
                countdown(context).font(.title2.monospacedDigit())
                    .frame(maxWidth: 108, alignment: .trailing).multilineTextAlignment(.trailing)
            }
            .padding()
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label(context.state.location, systemImage: "moon.stars.fill").font(.caption)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(context.state.clock).font(.caption.monospacedDigit())
                }
                DynamicIslandExpandedRegion(.bottom) {
                    HStack {
                        Text(context.state.title)
                        Spacer()
                        countdown(context).monospacedDigit().multilineTextAlignment(.trailing)
                    }
                }
            } compactLeading: {
                Image(systemName: "moon.stars.fill")
            } compactTrailing: {
                countdown(context).font(.caption.monospacedDigit()).frame(maxWidth: 58)
            } minimal: {
                Image(systemName: "moon.stars.fill")
            }
        }
    }
}
