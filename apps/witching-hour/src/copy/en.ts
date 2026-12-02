import type { Catalog, ReviewStatus } from "@vigil/core";

const r = (text: string, status: ReviewStatus = "reviewed") => ({ text, status });

// Plain language, short sentences. No reassurance, no diagnosis words, no dose amounts.
export const en: Catalog = {
  "app.title": r("Witching Hour"),
  "app.tagline": r("A quiet night log for new parents."),

  // First run and About
  "app.does": r("Logs feeds, diapers, sleep, crying, temperature and medicine times. Shows what happened and when. Blocks a medicine entry that comes too soon after the last one, using the gap you copied from the label."),
  "app.doesNot": r("It does not diagnose, give advice, or say what a dose should be. Alerts work only while the app is open. Your log stays on this phone."),
  "app.seekCare": r("If in doubt, seek care now."),
  "firstrun.does.1": r("Log a feed, diaper or sleep in one or two taps."),
  "firstrun.does.2": r("Show time since the last feed, with a ghost that grows clearer as time passes."),
  "firstrun.does.3": r("Stop a medicine entry that comes too soon, using the gap from your label."),
  "firstrun.does.4": r("Make a short summary to hand over to the next person."),
  "firstrun.doesNot.1": r("It does not diagnose or give medical advice."),
  "firstrun.doesNot.2": r("It does not say what dose to give."),
  "firstrun.doesNot.3": r("Alerts work only while the app is open."),

  // Event types
  "wh.type.feed_left": r("Left"),
  "wh.type.feed_right": r("Right"),
  "wh.type.feed_bottle": r("Bottle"),
  "wh.type.feed_end": r("Feed done"),
  "wh.type.diaper_wet": r("Wet"),
  "wh.type.diaper_dirty": r("Dirty"),
  "wh.type.sleep_start": r("Sleep"),
  "wh.type.sleep_end": r("Woke"),
  "wh.type.cry_start": r("Crying"),
  "wh.type.cry_end": r("Calm again"),
  "wh.type.temp": r("Temperature"),
  "wh.type.profile": r("Baby"),
  "wh.type.note": r("Note"),
  "wh.field.amount": r("Amount you measured"),
  "wh.field.unit": r("Unit"),
  "wh.field.unit.ml": r("ml"),
  "wh.field.unit.oz": r("oz"),
  "wh.unit.amount": r("as measured"),
  "wh.field.tenthsC": r("Temperature in tenths of a degree C"),
  "wh.unit.tenthsC": r("tenths of a degree C"),
  "wh.field.method": r("How it was taken"),
  "wh.field.method.oral": r("Mouth"),
  "wh.field.method.ear": r("Ear"),
  "wh.field.method.armpit": r("Armpit"),
  "wh.field.method.forehead": r("Forehead"),
  "wh.field.method.rectal": r("Bottom"),
  "wh.field.method.other": r("Other"),
  "wh.field.ageBand": r("Is the baby under 3 months old?"),
  "wh.field.ageBand.under3m": r("Yes, or not sure"),
  "wh.field.ageBand.not_under3m": r("No"),
  "wh.field.weeksOld": r("Age in weeks"),

  // Home and tabs
  "wh.home.since_feed": r("Since the last feed"),
  "wh.home.since_diaper": r("Since the last diaper"),
  "wh.home.since_sleep": r("Since the last sleep"),
  "wh.home.no_feed": r("No feed logged yet"),
  "wh.home.more": r("More"),
  "wh.tab.night": r("Night"),
  "wh.tab.crying": r("Crying"),
  "wh.night.title": r("Tonight"),
  "wh.night.empty": r("Nothing logged yet."),
  "wh.signature.alt": r("A small ghost. It shows more clearly as time since the last feed grows."),

  // Medicine plan and dose
  "wh.plan.title": r("Medicine plan"),
  "wh.plan.fromLabel": r("From your prescription/label"),
  "wh.plan.check": r("Check with your doctor or pharmacist."),
  "wh.dose.blocked": r("Too soon. {who} gave a dose at {when}. Next dose allowed at {next}."),
  "wh.dose.override": r("Log it anyway"),
  "wh.dose.reason": r("Why are you logging it anyway?"),
  "wh.dose.merged": r("Two doses were logged closer than the gap. Check with your doctor or pharmacist."),

  // Handoff
  "wh.handoff.title": r("Changing of the guard"),
  "wh.handoff.confirm": r("Hand over"),

  // Help (Get help now)
  "help.button": r("Get help now"),
  "help.title": r("Get help now"),
  "help.fallback": r("Call your local emergency number."),
  "help.notfull": r("This is not a full list. If in doubt, seek care now."),
  "wh.lead.nhs": r("A health service (NHS) says:"),
  "wh.lead.rch": r("A children's hospital (RCH) says:"),

  // Rules
  "wh.rule.fever_under_3m.msg": r("This temperature needs urgent medical advice for a baby under 3 months. Tap Get help now."),
  "wh.rule.wet_diaper_min.msg": r("Fewer wet diapers than the cited guidance in the last 24 hours."),

  // Demo
  "wh.demo.title": r("Week six, 3 a.m."),
};
