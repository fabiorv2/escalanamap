import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ListPlus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { NewTaskForm, Recurrence, Task } from "../types";

const recurrenceOptions: Recurrence[] = ["Semanal", "Mensal", "Trimestral", "Esporádico"];

type TaskSidebarProps = {
  tasks: Task[];
  editMode: boolean;
  isLoading: boolean;
  error: string | null;
  onAddTask: (task: NewTaskForm) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
};

type TaskCardProps = {
  task: Task;
  editMode: boolean;
  onDeleteTask: (taskId: string) => Promise<void>;
};

function TaskCard({ task, editMode, onDeleteTask }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task:${task.id}`,
    disabled: !editMode,
    data: {
      kind: "task",
      task,
    },
  });

  return (
    <motion.div
      ref={setNodeRef}
      className={[
        "group flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm",
        editMode ? "cursor-grab active:cursor-grabbing" : "",
        isDragging ? "opacity-60 ring-2 ring-navy" : "",
      ].join(" ")}
      style={{ transform: CSS.Translate.toString(transform) }}
      animate={
        editMode
          ? {
              rotate: [-0.8, 0.7, -0.4],
              x: [0.3, -0.5, 0.2],
              y: [-0.2, 0.4, -0.3],
            }
          : { rotate: 0, x: 0, y: 0 }
      }
      transition={
        editMode
          ? {
              duration: 0.24,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
              delay: (task.id.length % 6) * 0.02,
            }
          : { duration: 0.15 }
      }
      {...listeners}
      {...attributes}
    >
      <span className="text-sm font-semibold text-slate-800">{task.name}</span>
      <button
        className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-700"
        type="button"
        title="Apagar tarefa"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => void onDeleteTask(task.id)}
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function TaskSidebar({ tasks, editMode, isLoading, error, onAddTask, onDeleteTask }: TaskSidebarProps) {
  const [newTask, setNewTask] = useState<NewTaskForm>({ name: "", recurrence: "Semanal" });
  const [openGroups, setOpenGroups] = useState<Record<Recurrence, boolean>>({
    Semanal: true,
    Mensal: true,
    Trimestral: true,
    Esporádico: true,
  });

  const groupedTasks = useMemo(() => {
    return recurrenceOptions.reduce<Record<Recurrence, Task[]>>(
      (groups, recurrence) => {
        groups[recurrence] = tasks.filter((task) => task.recurrence === recurrence);
        return groups;
      },
      {
        Semanal: [],
        Mensal: [],
        Trimestral: [],
        Esporádico: [],
      },
    );
  }, [tasks]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onAddTask(newTask);
    setNewTask({ name: "", recurrence: newTask.recurrence });
  };

  return (
    <aside className="sticky top-5 self-start max-h-[calc(100vh-2.5rem)] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4 shadow-panel">
      <div>
        <h2 className="text-base font-bold text-slate-900">Tarefas</h2>
        <p className="mt-1 text-xs text-slate-500">Cards salvos na coleção tasks do Firestore.</p>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
          Firebase: {error}
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        {recurrenceOptions.map((recurrence) => {
          const isOpen = openGroups[recurrence];
          const items = groupedTasks[recurrence];

          return (
            <section key={recurrence} className="rounded-lg border border-slate-200 bg-white">
              <button
                className="flex w-full items-center justify-between px-3 py-2 text-left"
                type="button"
                onClick={() => setOpenGroups((current) => ({ ...current, [recurrence]: !current[recurrence] }))}
              >
                <span className="text-sm font-bold text-slate-800">{recurrence}</span>
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  {items.length}
                  <ChevronDown className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </span>
              </button>

              {isOpen ? (
                <div className="space-y-2 border-t border-slate-100 p-2">
                  {isLoading ? <p className="px-1 py-2 text-xs text-slate-500">Carregando tarefas...</p> : null}
                  {!isLoading && items.length === 0 ? (
                    <p className="px-1 py-2 text-xs text-slate-400">Nenhuma tarefa nesta recorrência.</p>
                  ) : null}
                  {items.map((task) => (
                    <TaskCard key={task.id} task={task} editMode={editMode} onDeleteTask={onDeleteTask} />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <form className="mt-5 space-y-3 rounded-lg border border-slate-200 bg-white p-3" onSubmit={handleSubmit}>
        <h3 className="text-sm font-bold text-slate-900">Adicionar tarefa</h3>
        <label className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Nome da Tarefa</span>
          <input
            className="field bg-white"
            type="text"
            value={newTask.name}
            onChange={(event) => setNewTask((current) => ({ ...current, name: event.target.value }))}
            placeholder="Publicação semanal"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Recorrência</span>
          <select
            className="field bg-white"
            value={newTask.recurrence}
            onChange={(event) =>
              setNewTask((current) => ({ ...current, recurrence: event.target.value as Recurrence }))
            }
          >
            {recurrenceOptions.map((recurrence) => (
              <option key={recurrence} value={recurrence}>
                {recurrence}
              </option>
            ))}
          </select>
        </label>

        <button className="btn-primary w-full" type="submit">
          <ListPlus className="h-4 w-4" aria-hidden="true" />
          Adicionar Tarefa
        </button>
      </form>
    </aside>
  );
}
