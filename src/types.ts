export type Recurrence = "Semanal" | "Mensal" | "Trimestral" | "Esporádico";

export type Shift = "morning" | "afternoon";

export type Task = {
  id: string;
  name: string;
  recurrence: Recurrence;
  createdAt?: number;
};

export type AssignedTask = {
  id: string;
  name: string;
  recurrence: Recurrence;
};

export type Assignment = {
  id: string;
  person: string;
  tasks: AssignedTask[];
};

export type ScheduleDay = {
  id: string;
  isoDate: string;
  label: string;
  weekday: string;
  lunchDuty: string;
  morning: Assignment[];
  afternoon: Assignment[];
};

export type ScheduleFormState = {
  startDate: string;
  absencesWeek1: string;
  absencesWeek2: string;
  fridayMorningWeek1: string;
  fridayAfternoonWeek1: string;
  fridayMorningWeek2: string;
  fridayAfternoonWeek2: string;
};

export type NewTaskForm = {
  name: string;
  recurrence: Recurrence;
};
