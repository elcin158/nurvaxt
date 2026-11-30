# Notification implementation and limits

References checked on 9 October 2026:

- [Android alarm scheduling](https://developer.android.com/develop/background-work/services/alarms)
- [Android 14 exact alarm access](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms)
- [Foreground service types and specialUse](https://developer.android.com/develop/background-work/services/fgs/service-types)
- [Foreground service background start restrictions](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)
- [Notification chronometer and small-icon APIs](https://developer.android.com/reference/androidx/core/app/NotificationCompat.Builder)
- [Decorated custom notifications and layout limits](https://developer.android.com/develop/ui/views/notifications/custom-notification)
- [RemoteViews system chronometer](<https://developer.android.com/reference/android/widget/RemoteViews#setChronometer(int,long,java.lang.String,boolean)>)
- [Google Play restricted permission policies](https://support.google.com/googleplay/android-developer/answer/16558241)
- [Expo SDK 55 notifications](https://docs.expo.dev/versions/v55.0.0/sdk/notifications/)
- [Apple local notification guidance](https://developer.apple.com/documentation/usernotifications)
- [Apple legacy pending-limit documentation](https://developer.apple.com/documentation/UIKit/UILocalNotification)

## Android

When reminders are enabled, all five daily prayers receive an at-time notification by default,
even when no advance offset is selected. The `Namaz vaxtı bildirişi` switch controls this.
İmsak remains a separate opt-in event. Quiet hours and global notification disable still apply.
Existing stored preferences gain the new switches without losing city, sound or offset choices.
The onboarding 5/10/15-minute choices are independent toggles and can all be selected
together. They apply to all five daily prayers while preserving İmsak and other saved
offsets. Each selected offset schedules a distinct reminder time, alongside the at-time alert.
The reminders screen retains independent multiple selections for each prayer.

The shared **Kərahətdən əvvəl** setting adds optional 5/10/15/30-minute warnings before
all three estimated kərahət starts. Multiple offsets can be selected together; no offsets are
selected by default, including on existing installations. Sunrise starts at the published
sunrise time; noon starts the saved noon duration before Zöhr, and evening starts the saved
evening duration before actual sunset, independently of Məğrib. A zero-duration period creates
no warning. These reminders use the shared sound, vibration, quiet hours, notification permission,
global enable switch and platform queue limits. Their selection is independent of the display
toggle and persistent countdown. Android receives them through the existing durable alarm queue;
iOS receives them through the same Expo date-trigger reconciliation as prayer reminders.
Changing offsets, city or durations replaces/cancels the corresponding requests.

Local module `modules/nurvaxt-alarm` uses PendingIntent-based AlarmManager requests.
`SCHEDULE_EXACT_ALARM` is declared for user-selected precisely timed religious reminders.
It is special app access, checked through `canScheduleExactAlarms()`, with an explicit settings
shortcut following an explanation. New installations may not have it. `USE_EXACT_ALARM`
is blocked: eligibility for restricted alarm/calendar categories is not presumed. Public Play
submission still requires policy review; successful compilation is not Play approval.

With exact access, use `setExactAndAllowWhileIdle`; without it use `setAndAllowWhileIdle`
and show that delivery may be delayed. POST_NOTIFICATIONS is requested contextually on
Android 13+. Prayer reminder delivery remains independent of the countdown foreground service.

Reminders update a single dismissible card (ID `7404`). It shares the `nurvaxt-countdown`
group with the ongoing countdown (ID `7401`), so SystemUI shows one status-bar icon.
The two cards remain individually readable inside the expandable group. The silent owner
summary (`7402`) mirrors the countdown's current icon, including its minute/second count;
without an active countdown it uses the application mark. After the last reminder is removed,
the summary remains while it owns the countdown; SystemUI renders the remaining countdown
as a single card. Removing both cards drops the summary. Existing `nurvaxt-reminders` cards migrate
silently into the shared group with their history intact. Each new delivery
adds its messages to the reminder card; the compact view shows the latest message and the
expanded view lists messages newest first with Asia/Baku times. Up to 50 recent messages are
retained to bound the notification payload. History lives in the active notification's extras,
so it survives an app process restart, while swiping the card away or opening it clears that
history. The next delivery starts a fresh card. Simultaneous due events are combined too.
Existing timestamp-ID cards from older APKs are consolidated silently when the plan refills.

Only actual new deliveries can alert: reusing the reminder ID intentionally does not set
`setOnlyAlertOnce`; migration and the app-owned group summary remain silent. Without an owned
group Android force-groups the app's panel
entries under an aggregate summary of its own — `g:Aggregate_NormalNotificationSection`, visible in
`live-updates/s21-fe-investigation/active-notifications.txt` — and the ongoing countdown card keeps
that aggregate populated at every prayer time. `GroupHelper` recomputes the aggregate summary's
icon, colour, visibility and channel from the remaining children when one is removed and re-posts
it; that summary sits on the reminder channel, and on One UI the re-post alerts, which is why the
reminder sound played a second time when an entry was swiped out of the panel. Measured on the
connected SM-G990E (Android 16), swiping one reminder away:

```
16:22:45.490 notification_canceled [reminder, reason=2]
16:22:45.498 notification_enqueue  [g:Aggregate_… GROUP_SUMMARY|AUTOGROUP_SUMMARY]
16:22:45.703 notification_alert    [summary, beep=1, mute_reason=0]
```

`setOnlyAlertOnce` alone did not stop it: the flag belonged to the app's reminder, while the
record that alerts is the system's summary. Owning the group prevents the aggregate from being
built at all — `GroupHelper.onNotificationPosted` leaves `isAppGroup()` notifications alone, and
sparse-group forcing only starts at six such groups. The app's summary sits on the silent countdown
channel, carries `GROUP_ALERT_CHILDREN` and updates silently, so the same swipe now
logs only `notification_canceled`. The reminder's delete intent drops the summary once neither
card is left; plan replacement and the countdown tick keep its icon current as a backstop. Delivery itself is not
duplicated: `AlarmQueue.deliver` consumes the due events before presenting them.

### Persistent countdown

The ordinary expandable card uses the [minimal progress layout](progress-notification/README.md).
Both sizes show native per-second prayer and upcoming/active kərahət countdowns, plus a horizontal track
marking real kərahət intervals in red. Both sizes show scheduled prayer and kərahət start times
beside the event names. The kərahət row counts down to entry while the interval approaches within the current prayer range, then switches to its end while active; unrelated future intervals stay hidden. Prayer digits use system text colors; kərahət digits use crimson/coral.

`Daimi vaxt göstəricisi` defaults on once notifications are enabled, and switching it off posts
nothing at all — no panel entry and no status-bar slot. While on, a native
`CountdownService` shows a silent, default-importance ongoing notification and a status icon.
It retains `setOngoing(true)` and foreground-service ownership. These flags do not guarantee
that every phone's Clear all action will retain it: the connected Samsung Android 16 removed
notification `7401` with cancellation reason `3` (Clear all), even with `ONGOING_EVENT`,
`NO_CLEAR` and `FOREGROUND_SERVICE` present. Both the ordinary card and startup acknowledgement
now have a delete intent that immediately restores only the enabled, already-running countdown,
silently and with the same ID. It does not restore a stopped/disabled countdown, blocked channel,
expired timetable or dismissed reminder history. Live Update dismissal keeps its existing
demotion behavior. The system may briefly remove the ordinary card before its restoration;
an ordinary third-party countdown cannot promise to prohibit every system dismissal.
The updated build was checked with the user's actual Samsung Clear action: the countdown
was canceled with reason `3` and re-enqueued 45 ms later with no sound alert. See
`countdown-clear-recovery/` for device events and test results.
See [Android's ongoing-notification dismissal change](https://developer.android.com/about/versions/14/behavior-changes-all#non-dismissable-notifications).
At one hour or more, the countdown status icon shows the full NurVaxt mark, including the
crescent above its lettering. Below one hour it stacks that same mark above the remaining-minute
count, switching to a second count below one minute.
The cutoffs use the actual remaining time; numeric counts retain their upward rounding.
Text is fitted to the slot width. The brief startup notification uses the same application mark,
decoded locally and sent as bitmap bytes while the plan loads.
The native marks are measured from the source bitmap's opaque box — generate-assets.ts pads the
artwork with a transparent border, and fitting a wider-than-tall mark into a square adds more
padding above and below — and are then scaled until they touch their target edges. The standalone
mark fills the whole 96 px bitmap, which is the largest the fixed slot can draw it without
distorting the artwork: its height then follows the mark's own aspect ratio. The stacked countdown
fills a 44 px row, leaving the rest of the slot to its count. On the connected Samsung that renders
the standalone mark 38×34 px instead of the previous 34×31 px.
Startup, native reminders and Live Updates use the standalone mark too.
Android controls the square slot
dimensions; increasing bitmap resolution cannot enlarge it.
When Android automatically groups notifications with different small icons, it can select the
adaptive launcher's monochrome layer for the group summary. That layer now contains the full
NurVaxt lettering and crescent too; the former crescent-only layer explains why only a moon
could sometimes appear despite the ordinary notification using the wordmark. The full mark
fits inside the adaptive safe circle. See Android's
[group-summary icon selection](https://android.googlesource.com/platform/frameworks/base/+/master/services/core/java/com/android/server/notification/GroupHelper.java)
and the local verification in `crescent-notifications/`.
The earlier side-by-side implementation measured 13 px for each shape on the connected Samsung
and was rejected as too small; its screenshots are retained as historical evidence.

On Android 16 QPR2 (full SDK 36.1)+, the whole countdown to the next verified prayer can request a public
Android Live Update. The native `ProgressStyle` tracks the interval since the previous prayer
through normal/amber/coral segments (the last two cover the final 30 and 15 minutes) without a
custom tracker icon; with no previous prayer it covers the final 30 minutes. SystemUI prefers a
chronometer over `shortCriticalText` but leaves the chip icon-only for countdowns above one hour,
so there the chronometer is removed and the chip shows minute-rounded-up hours:minutes text,
refreshed by the minute service tick and an exact one-hour boundary alarm; the final hour uses the
SystemUI minutes:seconds chronometer.
The promoted card keeps the full mark small icon because the chip already shows the time;
the stacked mark/minute icon is used only by the ordinary fallback card. The notification validates `hasPromotableCharacteristics()` before choosing the native card and declares
`POST_PROMOTED_NOTIFICATIONS`, requests `android.requestPromotedOngoing`, stays ongoing and
contains no custom RemoteViews. Promotion also requires `canPostPromotedNotifications()`;
Android and the manufacturer determine whether the eligible notification is actually promoted.
The setup UI checks `FLAG_PROMOTED_ONGOING` on the posted notification instead of interpreting
permission alone as a visible Live Update.

**Canlı nişanı yığ** demotes the current prayer to the modern ordinary card. The delete intent
handles system dismissal the same way, persisting that prayer timestamp so minute updates,
app reconciliation and service restarts do not immediately re-promote it. A later prayer starts
a new imminent interval. Independent prayer reminders are unaffected.

The app has no Live Updates settings UI (no screen, onboarding card or hint).
`POST_PROMOTED_NOTIFICATIONS` is granted by default on public-API systems; if the user turns
Live Updates off in Android settings, `canPostPromotedNotifications()` returns false and the
ordinary countdown card is posted instead.
Samsung SDK 36.0 and other unsupported phones keep the ordinary system-expandable card.
The optional Samsung developer-test path has been removed at the user's request. The app no
longer reads its secure switch, emits private ongoing-activity extras or opens Developer options.
Unsupported phones have no Live Updates setup invitation; the ordinary countdown continues.
Public SDK 36.1+ retains the permission check and dismissal suppression.

Official references: [Live Updates](https://developer.android.com/develop/ui/views/notifications/live-update)
and [ProgressStyle](https://developer.android.com/reference/android/app/Notification.ProgressStyle).
Android's promoted card is expanded and uncollapsible; the ordinary custom card retains the
system expander. The earlier Samsung developer-test screenshots in `docs/modern-notifications`
are historical design evidence, not proof of public Live Update support on that phone. The
reverted Samsung experiment is described in `docs/dual-live-updates` as historical work.

The `notification_icon` asset and native prayer reminders use the supplied NurVaxt
lettering and crescent. Asset generation fits the full monochrome mark without masking out
the moon, and Expo prebuild preserves that notification artwork. The ongoing countdown shows the mark
at one hour or more and stacks it above its remaining-minute/second count in the final hour.
Startup and independent reminders use the same full mark. It sends the artwork as bitmap bytes
to SystemUI, so the small icon does not depend on resolving an app resource in another process.
Launcher icons retain the app artwork.
The notification panel uses `DecoratedCustomViewStyle`, preserving Android's header and expander.
The standalone **qalıb** caption and **Ayarlar** action are omitted.
Its custom layouts may contain only `@RemoteView` classes — `LinearLayout`,
`FrameLayout`, `TextView`, `ImageView`, `ProgressBar`, `Chronometer` and the like. A plain
`android.view.View`, even as a hairline divider, fails SystemUI inflation and crashes the app with
`BadForegroundServiceNotificationException`, so dividers are 1 dp `ImageView`s with a background. Its compact content fits the 48 dp system limit and shows a 26 sp live countdown
beside the prayer/time. Expanded content groups the prayer and time beside an optional 36 dp urgency badge,
with a right-aligned 32 sp countdown, urgency text and a slim rounded progress track.
The badge is hidden above 30 minutes, shows a circle at 30 minutes and a diamond at 15 minutes;
blue/amber/coral colors have separate light/dark resources. Only that one urgency accent is
colored: the badge, tracks, dividers and secondary meters use neutral light/dark resources, and
notification text inherits Android's notification styles instead of a fixed background/text
palette. The app's countdown card also
uses amber/coral colors and text labels. The prayer time follows the selected clock format.
The channel has no sound/vibration and updates alert only once. Default importance helps keep
the timer visible among other notifications without heads-up banners. Android still controls icon
order and available status-bar slots; user settings can hide status icons.

The primary countdown timetable contains the selected city's verified İmsak, five daily prayer
starts and Sübh's sunrise deadline, independently of advance reminder offsets. After İşa, both
the app card and ongoing panel count down to the next day's İmsak, then switch to Sübh at the
exact İmsak time. Overnight progress keeps the previous day's İşa anchor across midnight and
resets at İmsak for the interval until Sübh. Missing İmsak falls back to Sübh without inventing
a time. From the exact Sübh start until sunrise, both the app card and ongoing panel
count down to sunrise, with **Günçıxma** beside the deadline time. The app card has no
İmsak/Sübh helper caption or urgency text under the digits; the countdown and progress track
retain their urgency colors. At sunrise they
advance to Zöhr. This end event requires both endpoints in the same verified record; it creates
no reminder and does not request Live Update promotion. Missing sunrise omits the end event.
Older native events without `phase` still decode as prayer starts; reconciliation supplies the
updated plan. The countdown considers today/tomorrow in Asia/Baku and stops when no verified
event exists. It never bridges a missing date to a distant future record.
The separate İşa-to-sunrise row and night meter remain removed. The durable solar plan supplies
the verified kərahət intervals. Kərahət is off by default. When enabled, the panel shows the
approximate interval only while it runs, with a chronometer to its end. Optional advance
reminders are configured separately in **Kərahətdən əvvəl**. Each of the three period lengths
is configurable from 0 to 120 minutes and defaults to
45, 10 and 45. Zero leaves that period out of the plan. Disabling kərahət removes all kərahət
entries from the native plan. The compact panel uses a brief kərahət status line when one applies; the next prayer remains
the main countdown in both layouts. These displays are silent; optional kərahət alerts use the
separate reminder plan.
Disabling the countdown removes its service/notification/boundary alarm without canceling prayer
reminders. Global disable, denied notification permission and a blocked countdown channel stop it.

The foreground service uses `specialUse` with an explicit manifest subtype and its required
permissions. Google Play submission requires a foreground-service declaration/review of this use
case; local compilation does not establish approval. It starts on user-enabled reconciliation and
restores from the durable plan after supported boot/time/package broadcasts and sticky process
restart. Android force-stop/Task Manager stop and OEM restrictions can still stop it until launch.

Every service start first calls `ServiceCompat.startForeground()` with a fresh ordinary startup
notification that uses the application mark as bitmap bytes and no custom layouts. Cached custom cards are never reused
for foreground acknowledgement. Plan decoding, bitmap/RemoteViews preparation and Live
Update checks run after that acknowledgement. Disabled, exhausted or invalid plans still remove
the notification and stop the service. Preparation failures are saved in countdown diagnostics
and logged with the `NurvaxtCountdown` tag. This avoids leaving Android's foreground-start
deadline dependent on card preparation; see [foreground-service startup troubleshooting](https://developer.android.com/develop/background-work/services/fgs/troubleshooting#internal_exception_foregroundservicedidnotstartintimeexception).

Before posting the custom countdown, the app inflates both `RemoteViews` and executes their
actions locally. If layout/resource resolution or an action fails, it posts the standard system
countdown with the same prayer, location and deadline. The failure is logged and
stored as `notificationViewError` in native countdown preferences. A surrounding service
`try/catch` alone cannot catch the asynchronous SystemUI foreground-notification crash.
Package replacement removes the old countdown notification before restoring the durable plan;
debug and release APKs may assign different numeric IDs to the same layout. Local preflight
does not reproduce every OEM/SystemUI resource-cache failure, so APK replacement still needs
verification on the affected phone.

Native instrumentation tests under `modules/nurvaxt-alarm/android/src/androidTest` cover
parcelled compact/expanded cards in light/dark mode, İmsak labels, prayer-start/Sübh-end phases, urgency
thresholds, kərahət states, missing root/nested layouts and invalid actions. Run
`./gradlew :nurvaxt-alarm:assembleDebugAndroidTest` from `android`, install its test APK on a
disposable emulator and run `adb shell am instrument -w
az.nurvaxt.alarm.test/az.nurvaxt.alarm.CountdownTestRunner`. Run
`python3 scripts/verify-countdown-resources.py path/to.apk` to verify the final packaged XML,
view IDs and drawable references after resource shrinking.

Minute icon updates use a native Handler, not a React timer or wake lock. Screen-on/unlock
recalculates immediately. Only the next prayer urgency or solar display boundary is registered separately
with AlarmManager to refresh after device sleep, using the existing exact-access/inexact fallback.
The `RemoteViews` chronometers use an elapsed-realtime base and render seconds in SystemUI;
updates are silent and do not repeat sound/vibration. The header's smaller timer is hidden to
avoid duplicating the main countdown. Standard title/body metadata remains for accessibility
and other notification surfaces. Visual QA must include compact/expanded views, hour-long
countdowns, both urgency thresholds, night mode and enlarged system fonts.
These boundary requests also share Android's idle alarm rate limits. Physical-device battery and
Doze QA remain required.

The native queue persists the complete available future plan and registers only 32 upcoming
timestamps, not a year of individual alarms. AlarmReceiver consumes due requests and refills.
RestoreReceiver handles boot, package replacement, wall-clock/timezone changes and exact
access grants. Events delayed over ten minutes are dropped to avoid misleading stale reminders.
Doze rate limits can still coalesce/defer close 5/10/15-minute alarms; OEM battery restrictions,
reboots before unlock, special-access revocation and device power-off can prevent delivery.
Receivers are not a guarantee against OS restrictions. No battery-exemption permission is requested.

Normal task swipe-away and explicit force-stop are different. Force-stop suppresses receivers
and alarms until a user launch; launch reconciliation restores future reminders. Some vendors
treat task removal more aggressively. Reboot handling only resumes requests within the bundled
verified date range. Exhausted data must be updated, not extrapolated.

Channels encode sound (silent/default/short tone/soft tone/bell/melody) and vibration. System channel
settings override application choices. No unlicensed azan audio is bundled. The foreground
native notification is handled by the Android system independently of Expo's JS handler.

The reminder sound list plays a short preview when selected, with a separate play/stop button
for listening without changing the saved choice. Web also previews on hover; if browser autoplay
blocks it, the user can click the play button. New previews stop the previous sound. Leaving the
screen, backgrounding the app, choosing silent, and hovering out stop playback. Android's default
preview uses `RingtoneManager` in `NurvaxtAlarm`, so Android resolves the system URI/cache and
can use its remote ringtone player when direct media access is restricted. It uses the notification
volume, reports an unset/muted system sound, and only shows playback after the native player starts.
Native cleanup stops it on background/module destruction and after at most four seconds; the UI
also observes natural completion. iOS and web only preview the bundled tones;
the system default remains selectable and is explained in the UI.

The four original PCM WAV files live in `assets/`, `android/app/src/main/res/raw/`, and the iOS
app's Resources build phase. Regenerate them with `node --import tsx scripts/generate-sounds.ts`;
`npm run assets:generate` also regenerates them. Expo notification configuration and the Android
config plugin retain these resources on prebuild. Bundled-tone previews use `expo-audio` on native and
an HTML audio element on web, without microphone permission or background playback. A new
native build is required after adding the module or notification resources.

To add another tone, add its ID and metadata to `src/features/notifications/sounds.ts`, a static
asset require to `previewSources.ts`, its filename to `app.config.js`, and its ID to Android's
`ReminderSounds.kt`. Add or generate the PCM WAV, then run Expo prebuild to copy it into the native
projects before building. Keep the sound below iOS's 30-second notification sound limit. The
preference schema accepts the shared ID list; planned notifications and reconciliation retain
the selected sound. The sound tests check preference restoration, preview cancellation, and
matching resource copies for native delivery.

## iOS

At-time prayer notifications and in-app urgency labels also apply on iOS. On iOS 16.2 and
later, **Canlı geri sayım** starts a Live Activity when NurVaxt is open and onboarding is
complete. The Lock Screen and supported Dynamic Island models show the countdown to the
current prayer deadline. iOS renders the timer while the phone is locked. When the app
is active again, it selects the next deadline from the saved city's timetable.
Small, medium and large Home Screen widgets share the city's timetable and use WidgetKit
timelines to show the next prayer.

Expo uses native UNUserNotificationCenter local date triggers. The app schedules the earliest
60 requests, conservatively reserving room below Apple's historically documented 64-request
limit; this historical limit is not claimed as a newly documented UN API guarantee. Stable
identifiers/fingerprints support diff reconciliation. Start, resume, city/settings/data changes
replenish the queue. No background-task replenishment guarantee is made.

Several reminders for each prayer can exhaust 60 requests in a few days. Users must reopen
the app periodically; **indefinite unattended iOS reminders are not supported**. Focus, silent
mode, notification settings and power-off can affect presentation/sound. Per-notification
vibration is controlled by iOS settings. Bundled custom sounds last 1–1.8 seconds; full background azan is
not implemented. Normal terminated-app delivery is native for already scheduled requests,
but has not been physically verified in this Linux environment.

Permission denial never blocks the timetable, does not repeatedly prompt on resume, and
provides an OS settings shortcut. Test notification is scheduled five seconds ahead; Android
uses the same durable native AlarmManager queue as prayer reminders, including the inexact
fallback when exact access is unavailable. Hidden diagnostics
show permission, city, timezone, current time, next event, registered/queued counts, last operation,
last error, exact access and reconciliation status.
