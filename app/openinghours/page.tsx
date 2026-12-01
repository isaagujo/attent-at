import { getWeekHours } from "../Hooks/openingHours";

export const revalidate = 300;

const fmtWeekday = new Intl.DateTimeFormat("sv-SE", {
  weekday: "long",
  timeZone: "Europe/Stockholm",
});
const fmtMonth = new Intl.DateTimeFormat("sv-SE", {
  month: "short",
  timeZone: "Europe/Stockholm",
});
const fmtTime = new Intl.DateTimeFormat("sv-SE", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Stockholm",
});

type Slot = { start: Date; end: Date };

// Slår ihop tider som ligger direkt efter varandra (eller överlappar)
function mergeSlots(slots: Slot[]): Slot[] {
  const sorted = [...slots].sort((a, b) => a.start.getTime() - b.start.getTime());
  const merged: Slot[] = [];

  for (const slot of sorted) {
    const prev = merged[merged.length - 1];
    if (prev && slot.start.getTime() <= prev.end.getTime()) {
      if (slot.end.getTime() > prev.end.getTime()) {
        prev.end = slot.end;
      }
    } else {
      merged.push({ start: slot.start, end: slot.end });
    }
  }

  return merged;
}

// ISO-veckonummer (v48 osv.)
function getISOWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

// "23–29 nov" eller "30 nov–6 dec" om veckan spänner över två månader
function formatRange(start: Date, end: Date) {
  const m1 = fmtMonth.format(start).replace(".", "");
  const m2 = fmtMonth.format(end).replace(".", "");
  return m1 === m2
    ? `${start.getDate()}–${end.getDate()} ${m1}`
    : `${start.getDate()} ${m1}–${end.getDate()} ${m2}`;
}

export default async function OpeningHoursPage() {
  const week = await getWeekHours();
  const today = new Date().toDateString();

  const first = week[0].date;
  const last = week[6].date;

  return (
    <main className="mx-auto max-w-2xl p-6 font-sourceSerif flex flex-col w-full h-screen justify-center">
      <h1 className="text-5xl font-semibold text-foreground">Opening Hours</h1>
      <p className="mb-4 p-3 border-b-2 text-foreground font-semibold">
        v{getISOWeek(first)}, {formatRange(first, last)}
      </p>

      <ul>
        {week.map((day) => {
          const slots = mergeSlots(day.slots);

          return (
            <li
              key={day.date.toISOString()}
              className={`flex justify-between items-start text-foreground gap-6 p-3 ${
                day.date.toDateString() === today
                  ? "bg-highlight text-foreground rounded-lg font-semibold no-grain"
                  : ""
              }`}
            >
              <span className="capitalize">{fmtWeekday.format(day.date)}</span>

              <div className="flex flex-col items-end">
                {slots.length === 0 ? (
                  <span>Closed</span>
                ) : (
                  slots.map((s) => (
                    <span key={s.start.toISOString()}>
                      {fmtTime.format(s.start)}–{fmtTime.format(s.end)}
                    </span>
                  ))
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}