import ical from "node-ical";

export type DayHours = {
  date: Date;
  slots: { start: Date; end: Date; label?: string }[];
};

function startOfWeek(d: Date) {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // mån = 0
  date.setDate(date.getDate() - day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export async function getWeekHours(): Promise<DayHours[]> {
  const url = process.env.ICAL_URL!;
  const data = await ical.async.fromURL(url);

  const weekStart = startOfWeek(new Date());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const days: DayHours[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return { date: d, slots: [] };
  });

  const addSlot = (start: Date, end: Date, label?: string) => {
    if (end <= weekStart || start >= weekEnd) return;
    const idx = Math.floor(
      (new Date(start).setHours(0, 0, 0, 0) - weekStart.getTime()) / 86400000
    );
    if (days[idx]) days[idx].slots.push({ start, end, label });
  };

  for (const ev of Object.values(data)) {
    if (!ev || ev.type !== "VEVENT") continue;
    const event = ev as ical.VEvent;
    if (!event.start || !event.end) continue;

    const duration = event.end.getTime() - event.start.getTime();

    if (event.rrule) {
      const occurrences = event.rrule.between(weekStart, weekEnd, true);
      for (const occ of occurrences) {
        const label = typeof event.summary === "string" ? event.summary : event.summary?.val;
        addSlot(occ, new Date(occ.getTime() + duration), label);
      }
    } else {
      const label = typeof event.summary === "string" ? event.summary : event.summary?.val;
      addSlot(event.start, event.end, label);
    }
  }

  days.forEach((d) => d.slots.sort((a, b) => a.start.getTime() - b.start.getTime()));
  return days;
}