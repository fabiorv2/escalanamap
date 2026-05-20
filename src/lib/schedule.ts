import type { Assignment, ScheduleDay, ScheduleFormState, Shift } from "../types";

const MORNING_TEAM = ["Júnior", "Davi", "Donaldo", "Juliana", "Michelle"];
const AFTERNOON_TEAM = ["Fábio", "Bruno", "Débora", "Sônia", "Gustavo"];
const RESERVE = "Paula";

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const morningBasePlan: Record<number, string[]> = {
  1: ["Juliana", "Júnior"],
  2: ["Juliana", "Donaldo", "Davi"],
  3: ["Júnior", "Davi", "Michelle"],
  4: ["Donaldo", "Michelle"],
};

const afternoonBasePlan: Record<number, string[]> = {
  1: ["Sônia", "Fábio"],
  2: ["Gustavo", "Fábio", "Bruno"],
  3: ["Sônia", "Bruno", "Débora"],
  4: ["Gustavo", "Débora"],
};

const weeklyTargets: Record<string, number> = {
  Júnior: 3,
  Davi: 2,
  Donaldo: 2,
  Juliana: 2,
  Michelle: 2,
  Fábio: 2,
  Bruno: 2,
  Débora: 2,
  Sônia: 2,
  Gustavo: 2,
};

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function parseAbsences(absences: string) {
  return new Set(
    absences
      .split(/[\n,;]+/)
      .map(normalizeName)
      .filter(Boolean),
  );
}

function isAbsent(person: string, absences: Set<string>) {
  return absences.has(normalizeName(person));
}

function formatIso(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDateLabel(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

function getFirstActiveDate(startDate: Date) {
  const firstActiveDate = new Date(startDate);
  const dayOfWeek = firstActiveDate.getDay();

  if (dayOfWeek === 6) {
    firstActiveDate.setDate(firstActiveDate.getDate() + 2);
  }

  if (dayOfWeek === 0) {
    firstActiveDate.setDate(firstActiveDate.getDate() + 1);
  }

  return firstActiveDate;
}

function getWeekMonday(date: Date) {
  const monday = new Date(date);
  const dayOfWeek = monday.getDay();
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  monday.setDate(monday.getDate() + distanceToMonday);
  return monday;
}

function buildTwoCalendarWeeks(startDate: Date) {
  const firstActiveDate = getFirstActiveDate(startDate);
  const cursor = getWeekMonday(firstActiveDate);
  const days: Date[] = [];

  for (let index = 0; index < 10; index += 1) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);

    if (cursor.getDay() === 6) {
      cursor.setDate(cursor.getDate() + 2);
    }
  }

  return { days, firstActiveDate };
}

function isBeforeDate(date: Date, comparisonDate: Date) {
  return formatIso(date) < formatIso(comparisonDate);
}

function targetFor(dayOfWeek: number) {
  return dayOfWeek === 2 || dayOfWeek === 3 ? 3 : 2;
}

function buildAssignment(dayId: string, shift: Shift, index: number, person: string): Assignment {
  return {
    id: `${dayId}-${shift}-${index}`,
    person,
    tasks: [],
  };
}

function fillShift(
  current: string[],
  shift: Shift,
  target: number,
  absences: Set<string>,
  weeklyCounts: Map<string, number>,
  blockedNames = new Set<string>(),
) {
  const primaryTeam = shift === "morning" ? MORNING_TEAM : AFTERNOON_TEAM;
  const secondaryTeam = shift === "morning" ? AFTERNOON_TEAM : MORNING_TEAM;
  const next = [...current];

  const tryAddFrom = (team: string[]) => {
    const candidate = team
      .filter((person) => !next.includes(person))
      .filter((person) => !blockedNames.has(normalizeName(person)))
      .filter((person) => !isAbsent(person, absences))
      .sort((a, b) => {
        const targetA = weeklyTargets[a] ?? 2;
        const targetB = weeklyTargets[b] ?? 2;
        const loadA = weeklyCounts.get(a) ?? 0;
        const loadB = weeklyCounts.get(b) ?? 0;

        return loadA / targetA - loadB / targetB;
      })[0];

    if (candidate) {
      next.push(candidate);
      weeklyCounts.set(candidate, (weeklyCounts.get(candidate) ?? 0) + 1);
      return true;
    }

    return false;
  };

  while (next.length < target) {
    if (tryAddFrom(primaryTeam)) {
      continue;
    }

    if (tryAddFrom(secondaryTeam)) {
      continue;
    }

    if (!next.includes(RESERVE) && !blockedNames.has(normalizeName(RESERVE))) {
      next.push(RESERVE);
    }

    break;
  }

  return next;
}

function buildStandardShift(
  basePlan: string[],
  shift: Shift,
  dayOfWeek: number,
  absences: Set<string>,
  weeklyCounts: Map<string, number>,
  blockedNames = new Set<string>(),
) {
  const availableBase = basePlan
    .filter((person) => !isAbsent(person, absences))
    .filter((person) => !blockedNames.has(normalizeName(person)));

  for (const person of availableBase) {
    weeklyCounts.set(person, (weeklyCounts.get(person) ?? 0) + 1);
  }

  return fillShift(availableBase, shift, targetFor(dayOfWeek), absences, weeklyCounts, blockedNames);
}

function buildFridayShift(
  people: string[],
  dayId: string,
  shift: Shift,
  weeklyCounts: Map<string, number>,
) {
  return people
    .map((person) => person.trim())
    .filter(Boolean)
    .map((person, index) => {
      weeklyCounts.set(person, (weeklyCounts.get(person) ?? 0) + 1);
      return buildAssignment(dayId, shift, index, person);
    });
}

function addUniquePerson(people: string[], person: string, usedNames: Set<string>, fallback?: string) {
  const trimmedPerson = person.trim();
  const candidate = trimmedPerson || fallback?.trim();

  if (!candidate) {
    return;
  }

  const normalizedCandidate = normalizeName(candidate);

  if (!usedNames.has(normalizedCandidate)) {
    people.push(candidate);
    usedNames.add(normalizedCandidate);
    return;
  }

  const fallbackName = fallback?.trim();

  if (fallbackName && !usedNames.has(normalizeName(fallbackName))) {
    people.push(fallbackName);
    usedNames.add(normalizeName(fallbackName));
  }
}

export function generateSchedule(form: ScheduleFormState): ScheduleDay[] {
  const initialDate = form.startDate ? new Date(`${form.startDate}T12:00:00`) : new Date();
  const { days, firstActiveDate } = buildTwoCalendarWeeks(initialDate);
  const absencesByWeek = [parseAbsences(form.absencesWeek1), parseAbsences(form.absencesWeek2)];
  const weeklyCounts = new Map<string, number>();

  return days.map((date, dayIndex) => {
    const isoDate = formatIso(date);
    const dayId = `day-${isoDate}`;
    const dayOfWeek = date.getDay();
    const isFriday = dayOfWeek === 5;
    const isEmptyBeforeStart = isBeforeDate(date, firstActiveDate);
    const weekIndex = dayIndex >= 5 ? 1 : 0;
    const absences = absencesByWeek[weekIndex];
    const usedNames = new Set<string>();

    if (dayIndex % 5 === 0) {
      weeklyCounts.clear();
    }

    if (isEmptyBeforeStart) {
      return {
        id: dayId,
        isoDate,
        label: formatDateLabel(date),
        weekday: WEEKDAY_LABELS[dayOfWeek],
        lunchDuty: "",
        morning: [],
        afternoon: [],
      };
    }

    if (isFriday) {
      const morningPeople: string[] = [];
      const afternoonPeople: string[] = [];
      const isSecondWeek = dayIndex >= 5;
      const fridayMorning = isSecondWeek ? form.fridayMorningWeek2 : form.fridayMorningWeek1;
      const fridayAfternoon = isSecondWeek ? form.fridayAfternoonWeek2 : form.fridayAfternoonWeek1;

      addUniquePerson(morningPeople, "Júnior", usedNames);
      addUniquePerson(morningPeople, fridayMorning, usedNames);
      addUniquePerson(afternoonPeople, fridayAfternoon, usedNames);

      return {
        id: dayId,
        isoDate,
        label: formatDateLabel(date),
        weekday: WEEKDAY_LABELS[dayOfWeek],
        lunchDuty: "",
        morning: buildFridayShift(morningPeople, dayId, "morning", weeklyCounts),
        afternoon: buildFridayShift(afternoonPeople, dayId, "afternoon", weeklyCounts),
      };
    }

    const morningPeople = buildStandardShift(
      morningBasePlan[dayOfWeek] ?? [],
      "morning",
      dayOfWeek,
      absences,
      weeklyCounts,
    );

    for (const person of morningPeople) {
      usedNames.add(normalizeName(person));
    }

    const afternoonPeople = buildStandardShift(
      afternoonBasePlan[dayOfWeek] ?? [],
      "afternoon",
      dayOfWeek,
      absences,
      weeklyCounts,
      usedNames,
    );

    return {
      id: dayId,
      isoDate,
      label: formatDateLabel(date),
      weekday: WEEKDAY_LABELS[dayOfWeek],
      lunchDuty: "",
      morning: morningPeople.map((person, index) => buildAssignment(dayId, "morning", index, person)),
      afternoon: afternoonPeople.map((person, index) => buildAssignment(dayId, "afternoon", index, person)),
    };
  });
}
