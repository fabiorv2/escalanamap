import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToWindowEdges } from "@dnd-kit/modifiers";
import { Building2 } from "lucide-react";
import { useMemo, useState } from "react";
import { HeaderControls } from "./components/HeaderControls";
import { ScheduleTable } from "./components/ScheduleTable";
import { TaskSidebar } from "./components/TaskSidebar";
import { useAppState } from "./hooks/useAppState";
import { useTasks } from "./hooks/useTasks";
import { generateSchedule } from "./lib/schedule";
import type { AssignedTask, Assignment, ScheduleDay, ScheduleFormState, Shift, Task } from "./types";

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function findAssignment(schedule: ScheduleDay[], assignmentId: string): Assignment | undefined {
  for (const day of schedule) {
    const found = [...day.morning, ...day.afternoon].find((assignment) => assignment.id === assignmentId);

    if (found) {
      return found;
    }
  }

  return undefined;
}

function findDayByAssignmentId(schedule: ScheduleDay[], assignmentId: string): ScheduleDay | undefined {
  return schedule.find((day) =>
    [...day.morning, ...day.afternoon].some((assignment) => assignment.id === assignmentId),
  );
}

function shiftHasName(day: ScheduleDay, shift: Shift, person: string, ignoredAssignmentId?: string) {
  const normalizedPerson = normalizeName(person);

  if (!normalizedPerson) {
    return false;
  }

  const assignedPeople = day[shift].filter(
    (assignment) => assignment.id !== ignoredAssignmentId,
  );

  return assignedPeople.some((assignment) => normalizeName(assignment.person) === normalizedPerson);
}

function findShiftByAssignmentId(day: ScheduleDay, assignmentId: string): Shift | undefined {
  if (day.morning.some((a) => a.id === assignmentId)) return "morning";
  if (day.afternoon.some((a) => a.id === assignmentId)) return "afternoon";
  return undefined;
}

function mapAssignments(
  schedule: ScheduleDay[],
  mapper: (assignment: Assignment) => Assignment,
): ScheduleDay[] {
  return schedule.map((day) => ({
    ...day,
    morning: day.morning.map(mapper),
    afternoon: day.afternoon.map(mapper),
  }));
}

function swapAssignments(schedule: ScheduleDay[], sourceId: string, targetId: string): ScheduleDay[] {
  if (sourceId === targetId) {
    return schedule;
  }

  const source = findAssignment(schedule, sourceId);
  const target = findAssignment(schedule, targetId);
  const sourceDay = findDayByAssignmentId(schedule, sourceId);
  const targetDay = findDayByAssignmentId(schedule, targetId);

  if (!source || !target || !sourceDay || !targetDay) {
    return schedule;
  }

  const sourceShift = findShiftByAssignmentId(sourceDay, sourceId);
  const targetShift = findShiftByAssignmentId(targetDay, targetId);

  if (!sourceShift || !targetShift) {
    return schedule;
  }

  const sourceWouldDuplicate = shiftHasName(sourceDay, sourceShift, target.person, sourceId);
  const targetWouldDuplicate = shiftHasName(targetDay, targetShift, source.person, targetId);

  if (sourceWouldDuplicate || targetWouldDuplicate) {
    window.alert("Esse movimento criaria um nome repetido no mesmo turno.");
    return schedule;
  }

  return mapAssignments(schedule, (assignment) => {
    if (assignment.id === sourceId) {
      return { ...assignment, person: target.person, tasks: target.tasks };
    }

    if (assignment.id === targetId) {
      return { ...assignment, person: source.person, tasks: source.tasks };
    }

    return assignment;
  });
}

function assignTask(schedule: ScheduleDay[], targetId: string, task: Task): ScheduleDay[] {
  const assignedTask: AssignedTask = {
    id: task.id,
    name: task.name,
    recurrence: task.recurrence,
  };

  return mapAssignments(schedule, (assignment) => {
    if (assignment.id !== targetId) {
      return assignment;
    }

    if (assignment.tasks.some((currentTask) => currentTask.id === task.id)) {
      return assignment;
    }

    return {
      ...assignment,
      tasks: [...assignment.tasks, assignedTask],
    };
  });
}

function removeAssignment(schedule: ScheduleDay[], assignmentId: string): ScheduleDay[] {
  return schedule.map((day) => ({
    ...day,
    morning: day.morning.filter((assignment) => assignment.id !== assignmentId),
    afternoon: day.afternoon.filter((assignment) => assignment.id !== assignmentId),
  }));
}

function removeAssignedTask(schedule: ScheduleDay[], assignmentId: string, taskId: string): ScheduleDay[] {
  return mapAssignments(schedule, (assignment) => {
    if (assignment.id !== assignmentId) {
      return assignment;
    }

    return {
      ...assignment,
      tasks: assignment.tasks.filter((task) => task.id !== taskId),
    };
  });
}

function updateLunchDuty(schedule: ScheduleDay[], dayId: string, lunchDuty: string): ScheduleDay[] {
  const trimmedLunchDuty = lunchDuty.trim();

  return schedule.map((day) => {
    if (day.id !== dayId) {
      return day;
    }

    return { ...day, lunchDuty };
  });
}

function addManualAssignment(schedule: ScheduleDay[], dayId: string, shift: Shift, person: string): ScheduleDay[] {
  const trimmedPerson = person.trim();

  if (!trimmedPerson) {
    return schedule;
  }

  return schedule.map((day) => {
    if (day.id !== dayId) {
      return day;
    }

    if (shiftHasName(day, shift, trimmedPerson)) {
      window.alert("Esse nome já está alocado neste turno.");
      return day;
    }

    const assignment: Assignment = {
      id: `${day.id}-${shift}-manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      person: trimmedPerson,
      tasks: [],
    };

    return {
      ...day,
      [shift]: [...day[shift], assignment],
    };
  });
}

function getSlotId(overData: Record<string, unknown> | undefined) {
  if (overData?.kind !== "personSlot") {
    return null;
  }

  return typeof overData.assignmentId === "string" ? overData.assignmentId : null;
}

function App() {
  const { form, schedule, isLoading: isAppLoading, setForm, setSchedule, clearAll } = useAppState();
  const [editMode, setEditMode] = useState(false);
  const { tasks, isLoading: isTasksLoading, error, addTask, deleteTask } = useTasks();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  const statusText = useMemo(() => {
    if (isAppLoading) {
      return "Carregando dados do servidor...";
    }
    if (schedule.length === 0) {
      return "Aguardando geração da escala";
    }

    return editMode ? "Modo edição ativo" : "Escala congelada";
  }, [editMode, schedule.length, isAppLoading]);

  const handleGenerate = () => {
    setSchedule(generateSchedule(form));
    setEditMode(false);
  };

  const handleAddManualAssignment = (dayId: string, shift: Shift) => {
    const person = window.prompt("Nome da pessoa para incluir neste turno:");

    if (!person) {
      return;
    }

    setSchedule((current) => addManualAssignment(current, dayId, shift, person));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const activeData = event.active.data.current as Record<string, unknown> | undefined;
    const overData = event.over?.data.current as Record<string, unknown> | undefined;
    const targetId = getSlotId(overData);

    if (!targetId) {
      return;
    }

    if (activeData?.kind === "person" && typeof activeData.assignmentId === "string") {
      setSchedule((current) => swapAssignments(current, activeData.assignmentId as string, targetId));
      return;
    }

    if (activeData?.kind === "task" && activeData.task) {
      setSchedule((current) => assignTask(current, targetId, activeData.task as Task));
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToWindowEdges]}
      onDragEnd={handleDragEnd}
    >
      <main className="min-h-screen bg-slate-100 p-3 text-ink sm:p-5">
        <div className="mx-auto max-w-[1800px] space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-navy">
                <Building2 className="h-7 w-7" aria-hidden="true" />
                <h1 className="text-2xl font-black tracking-normal text-slate-950">Escala de Trabalho NAMAP</h1>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-500">{statusText}</p>
            </div>
          </div>

          <HeaderControls
            form={form}
            editMode={editMode}
            hasSchedule={schedule.length > 0}
            onChange={setForm}
            onGenerate={handleGenerate}
            onToggleEdit={() => setEditMode((current) => !current)}
            onClear={clearAll}
          />

          <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(320px,1fr)]">
            <ScheduleTable
              schedule={schedule}
              editMode={editMode}
              onLunchDutyChange={(dayId, value) => setSchedule((current) => updateLunchDuty(current, dayId, value))}
              onRemoveAssignment={(assignmentId) => setSchedule((current) => removeAssignment(current, assignmentId))}
              onRemoveAssignedTask={(assignmentId, taskId) =>
                setSchedule((current) => removeAssignedTask(current, assignmentId, taskId))
              }
              onAddAssignment={handleAddManualAssignment}
              onToggleEdit={() => setEditMode((current) => !current)}
            />
            <TaskSidebar
              tasks={tasks}
              editMode={editMode}
              isLoading={isTasksLoading}
              error={error}
              onAddTask={addTask}
              onDeleteTask={deleteTask}
            />
          </div>
        </div>
      </main>
    </DndContext>
  );
}

export default App;
