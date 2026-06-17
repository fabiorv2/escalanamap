import { Coffee, Plus, Save, Shuffle } from "lucide-react";
import type { ScheduleDay, Shift } from "../types";
import { JiggleCell } from "./JiggleCell";

type ScheduleTableProps = {
  schedule: ScheduleDay[];
  editMode: boolean;
  onLunchDutyChange: (dayId: string, value: string) => void;
  onRemoveAssignment: (assignmentId: string) => void;
  onRemoveAssignedTask: (assignmentId: string, taskId: string) => void;
  onAddAssignment: (dayId: string, shift: Shift) => void;
  onToggleEdit: () => void;
};

function ShiftCell({
  children,
  tone,
  dayId,
  editMode,
  onAddAssignment,
}: {
  children: React.ReactNode;
  tone: Shift;
  dayId: string;
  editMode: boolean;
  onAddAssignment: (dayId: string, shift: Shift) => void;
}) {
  return (
    <td className={tone === "morning" ? "schedule-shift bg-morning" : "schedule-shift bg-afternoon"}>
      {editMode ? (
        <button
          className="absolute bottom-1.5 right-1.5 z-30 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-500"
          type="button"
          title="Incluir pessoa neste turno"
          onClick={() => onAddAssignment(dayId, tone)}
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
        </button>
      ) : null}
      <div className="flex min-h-32 flex-col gap-2">{children}</div>
    </td>
  );
}

type WeekTableProps = ScheduleTableProps & {
  days: ScheduleDay[];
  weekNumber: number;
};

function WeekTable({
  days,
  weekNumber,
  editMode,
  onLunchDutyChange,
  onRemoveAssignment,
  onRemoveAssignedTask,
  onAddAssignment,
  onToggleEdit,
}: WeekTableProps) {
  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-panel">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
        <h2 className="text-sm font-black uppercase tracking-wide text-navy">Semana {weekNumber}</h2>
        <button
          className={
            editMode
              ? "flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
              : "flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-400"
          }
          type="button"
          onClick={onToggleEdit}
        >
          {editMode ? <Save className="h-3.5 w-3.5" aria-hidden="true" /> : <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />}
          {editMode ? "Salvar Alterações" : "Editar Escala"}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-28 border border-slate-300 bg-navy px-3 py-3 text-left font-bold text-white">
                Turno
              </th>
              {days.map((day) => (
                <th key={day.id} className="border border-slate-300 bg-navy px-3 py-3 text-center font-bold text-white">
                  <div>{day.weekday}</div>
                  <div className="text-xs font-semibold text-blue-100">{day.label}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className="border border-slate-300 bg-morning px-3 py-4 text-left font-bold text-slate-900">Manhã</th>
              {days.map((day) => (
                <ShiftCell
                  key={`${day.id}-morning`}
                  tone="morning"
                  dayId={day.id}
                  editMode={editMode}
                  onAddAssignment={onAddAssignment}
                >
                  {day.morning.map((assignment) => (
                    <JiggleCell
                      key={assignment.id}
                      assignment={assignment}
                      editMode={editMode}
                      onRemove={onRemoveAssignment}
                      onRemoveTask={onRemoveAssignedTask}
                    />
                  ))}
                </ShiftCell>
              ))}
            </tr>
            <tr>
              <th className="border border-slate-300 bg-lunch px-3 py-3 text-left font-bold text-navy">
                <span className="inline-flex items-center gap-2">
                  <Coffee className="h-4 w-4" aria-hidden="true" />
                  Almoço
                </span>
              </th>
              {days.map((day) => (
                <td key={`${day.id}-lunch`} className="border border-slate-300 bg-lunch p-2 align-middle">
                  <input
                    className="w-full rounded-md border border-blue-200 bg-white/80 px-2 py-2 text-center text-sm font-bold text-navy outline-none transition placeholder:text-blue-300 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    type="text"
                    value={day.lunchDuty}
                    onChange={(event) => onLunchDutyChange(day.id, event.target.value)}
                    placeholder="Plantão"
                  />
                </td>
              ))}
            </tr>
            <tr>
              <th className="border border-slate-300 bg-afternoon px-3 py-4 text-left font-bold text-slate-900">Tarde</th>
              {days.map((day) => (
                <ShiftCell
                  key={`${day.id}-afternoon`}
                  tone="afternoon"
                  dayId={day.id}
                  editMode={editMode}
                  onAddAssignment={onAddAssignment}
                >
                  {day.afternoon.map((assignment) => (
                    <JiggleCell
                      key={assignment.id}
                      assignment={assignment}
                      editMode={editMode}
                      onRemove={onRemoveAssignment}
                      onRemoveTask={onRemoveAssignedTask}
                    />
                  ))}
                </ShiftCell>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ScheduleTable({
  schedule,
  editMode,
  onLunchDutyChange,
  onRemoveAssignment,
  onRemoveAssignedTask,
  onAddAssignment,
  onToggleEdit,
}: ScheduleTableProps) {
  if (schedule.length === 0) {
    return (
      <section className="flex min-h-[520px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-panel">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Escala quinzenal ainda não gerada</h2>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            Preencha a data inicial, os campos de sexta-feira e gere a escala para visualizar os 10 dias úteis.
          </p>
        </div>
      </section>
    );
  }

  const weeks = [schedule.slice(0, 5), schedule.slice(5, 10)].filter((week) => week.length > 0);

  return (
    <div className="space-y-5">
      {weeks.map((days, index) => (
        <WeekTable
          key={`week-${index + 1}`}
          days={days}
          weekNumber={index + 1}
          schedule={schedule}
          editMode={editMode}
          onLunchDutyChange={onLunchDutyChange}
          onRemoveAssignment={onRemoveAssignment}
          onRemoveAssignedTask={onRemoveAssignedTask}
          onAddAssignment={onAddAssignment}
          onToggleEdit={onToggleEdit}
        />
      ))}
    </div>
  );
}
