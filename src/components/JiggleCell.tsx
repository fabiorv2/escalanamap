import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { X } from "lucide-react";
import { motion } from "framer-motion";
import type { Assignment } from "../types";

type JiggleCellProps = {
  assignment: Assignment;
  editMode: boolean;
  onRemove: (assignmentId: string) => void;
  onRemoveTask: (assignmentId: string, taskId: string) => void;
};

export function JiggleCell({ assignment, editMode, onRemove, onRemoveTask }: JiggleCellProps) {
  const {
    attributes,
    listeners,
    setNodeRef: setDraggableRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `person:${assignment.id}`,
    disabled: !editMode,
    data: {
      kind: "person",
      assignmentId: assignment.id,
    },
  });

  const { isOver, setNodeRef: setDroppableRef } = useDroppable({
    id: `slot:${assignment.id}`,
    disabled: !editMode,
    data: {
      kind: "personSlot",
      assignmentId: assignment.id,
    },
  });

  const setRefs = (node: HTMLDivElement | null) => {
    setDraggableRef(node);
    setDroppableRef(node);
  };

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <motion.div
      ref={setRefs}
      className={[
        "person-tile",
        editMode ? "cursor-grab active:cursor-grabbing" : "",
        isDragging ? "opacity-60 ring-2 ring-navy" : "",
        isOver ? "ring-2 ring-rose-500" : "",
      ].join(" ")}
      style={style}
      animate={
        editMode
          ? {
              rotate: [-0.7, 0.8, -0.5],
              x: [-0.4, 0.6, -0.2],
              y: [0.3, -0.5, 0.2],
            }
          : { rotate: 0, x: 0, y: 0 }
      }
      transition={
        editMode
          ? {
              duration: 0.22,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
              delay: (assignment.id.length % 5) * 0.025,
            }
          : { duration: 0.15 }
      }
      {...listeners}
      {...attributes}
    >
      {editMode ? (
        <button
          className="absolute right-1 top-1 rounded-full bg-red-600 p-0.5 text-white shadow-sm transition hover:bg-red-700"
          type="button"
          title="Excluir nome da escala"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onRemove(assignment.id);
          }}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
      <div className="px-3 text-sm font-bold text-slate-900">{assignment.person}</div>
      {assignment.tasks.map((task) => (
        <div
          key={task.id}
          className="mt-1 inline-flex items-center justify-center gap-1 text-xs font-semibold italic text-red-800"
        >
          <span>{task.name}</span>
          {editMode ? (
            <button
              className="rounded-full p-0.5 text-red-700 transition hover:bg-red-100 hover:text-red-900"
              type="button"
              title="Remover tarefa deste servidor"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onRemoveTask(assignment.id, task.id);
              }}
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ))}
    </motion.div>
  );
}
