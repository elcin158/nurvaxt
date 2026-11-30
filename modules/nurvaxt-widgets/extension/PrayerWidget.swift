import SwiftUI
import WidgetKit

private struct Prayer: Decodable, Identifiable {
    let field: String
    let name: String
    let time: String
    let timestamp: Double

    var id: String { field }
    var date: Date { Date(timeIntervalSince1970: timestamp / 1000) }

    func clock(_ format: String) -> String {
        guard format == "12", let hour = Int(time.prefix(2)) else { return time }
        return "\(hour % 12 == 0 ? 12 : hour % 12):\(time.suffix(2)) \(hour < 12 ? "g.ə." : "g.s.")"
    }
}

private struct Schedule: Decodable {
    struct Day: Decodable {
        let date: String
        let prayers: [Prayer]
    }

    let location: String
    let timeFormat: String
    let days: [Day]

    static func load() -> Self? {
        guard let url = PrayerWidgetStore.scheduleURL, let data = try? Data(contentsOf: url) else {
            return nil
        }
        return try? JSONDecoder().decode(Self.self, from: data)
    }
}

private struct Entry: TimelineEntry {
    let date: Date
    var location: String?
    var format = "24"
    var prayers: [Prayer] = []
    var next: Prayer?
}

private struct PrayerProvider: TimelineProvider {
    // Calendar rows and overnight transitions use the same time zone as the installed timetable.
    private var calendar: Calendar {
        var value = Calendar(identifier: .gregorian)
        value.timeZone = TimeZone(identifier: "Asia/Baku")!
        return value
    }

    func placeholder(in context: Context) -> Entry {
        let now = Date()
        let prayer = Prayer(field: "dhuhr", name: "Zöhr", time: "12:30",
                            timestamp: now.addingTimeInterval(1800).timeIntervalSince1970 * 1000)
        return Entry(date: now, location: "Bakı", prayers: [prayer], next: prayer)
    }

    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
        if context.isPreview { completion(placeholder(in: context)); return }
        completion(entries(now: Date(), schedule: Schedule.load()).first!)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let now = Date()
        let timelineEntries = entries(now: now, schedule: Schedule.load())
        completion(Timeline(entries: timelineEntries, policy: .after(
            calendar.date(byAdding: .day, value: 1, to: calendar.startOfDay(for: now))!
        )))
    }

    private func entries(now: Date, schedule: Schedule?) -> [Entry] {
        guard let schedule else { return [Entry(date: now)] }
        let cal = calendar
        let midnight = cal.startOfDay(for: now)
        let tomorrow = cal.date(byAdding: .day, value: 1, to: midnight)!
        let afterTomorrow = cal.date(byAdding: .day, value: 2, to: midnight)!
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.calendar = cal
        formatter.timeZone = cal.timeZone
        formatter.dateFormat = "yyyy-MM-dd"
        let byDay = Dictionary(grouping: schedule.days, by: { $0.date })
        func prayers(_ date: Date) -> [Prayer] {
            byDay[formatter.string(from: date)]?.first?.prayers ?? []
        }
        let dates = Set(([now, tomorrow, afterTomorrow] + (prayers(now) + prayers(tomorrow)).map(\.date))
            .filter { $0 >= now }).sorted()
        return dates.map { date in
            let today = prayers(date)
            let following = cal.date(byAdding: .day, value: 1, to: date)!
            let next = (today + prayers(following)).first { $0.date > date }
            return Entry(date: date, location: schedule.location, format: schedule.timeFormat,
                         prayers: today, next: next)
        }
    }
}

private struct PrayerWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: Entry

    @ViewBuilder private var content: some View {
        VStack(alignment: .leading, spacing: 5) {
            Label(entry.location ?? "NurVaxt", systemImage: entry.location == nil ? "moon.stars.fill" : "location.fill")
                .font(.caption.weight(.medium)).foregroundStyle(.secondary)
            if let prayer = entry.next {
                HStack(alignment: .firstTextBaseline) {
                    Text(prayer.name).font(.headline)
                    Spacer(minLength: 3)
                    Text(prayer.clock(entry.format)).font(.subheadline.monospacedDigit())
                }
                Text(timerInterval: entry.date...prayer.date, countsDown: true)
                    .font(.title2.weight(.semibold).monospacedDigit())
                    .foregroundStyle(.blue)
            } else {
                Text(entry.location == nil ? "NurVaxtı açıb şəhəri seçin" : "Namaz vaxtı tapılmadı")
                    .font(.headline).lineLimit(2)
            }
            if family != .systemSmall && !entry.prayers.isEmpty {
                Divider()
                if family == .systemLarge {
                    ForEach(entry.prayers) { prayer in
                        HStack {
                            Text(prayer.name)
                            Spacer()
                            Text(prayer.clock(entry.format)).monospacedDigit()
                        }
                        .font(.subheadline)
                        .padding(.vertical, 2)
                    }
                } else {
                    HStack {
                        ForEach(entry.prayers) { prayer in
                            VStack(spacing: 2) {
                                Text(prayer.name)
                                Text(prayer.clock(entry.format)).monospacedDigit()
                            }
                            .frame(maxWidth: .infinity)
                        }
                    }.font(.caption2)
                }
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.75)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    var body: some View {
        if #available(iOSApplicationExtension 17.0, *) {
            content.containerBackground(.background, for: .widget)
        } else {
            content.padding().background(Color(uiColor: .systemBackground))
        }
    }
}

struct PrayerTimesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: PrayerWidgetStore.kind, provider: PrayerProvider()) { entry in
            PrayerWidgetView(entry: entry)
        }
        .configurationDisplayName("Namaz vaxtları")
        .description("Seçilmiş şəhər üçün namaz cədvəli və növbəti namaza qalan vaxt.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

@main
struct NurvaxtWidgetBundle: WidgetBundle {
    var body: some Widget {
        PrayerTimesWidget()
        PrayerLiveActivity()
    }
}
