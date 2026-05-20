import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import type { NewTaskForm, Task } from "../types";

const taskCollection = collection(db, "tasks");

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const taskQuery = query(taskCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      taskQuery,
      (snapshot) => {
        const nextTasks = snapshot.docs.map((taskDoc) => {
          const data = taskDoc.data();

          return {
            id: taskDoc.id,
            name: String(data.name ?? ""),
            recurrence: data.recurrence,
            createdAt: data.createdAt?.toMillis?.(),
          } satisfies Task;
        });

        setTasks(nextTasks);
        setIsLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(snapshotError.message);
        setIsLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const addTask = useCallback(async (task: NewTaskForm) => {
    const trimmedName = task.name.trim();

    if (!trimmedName) {
      return;
    }

    await addDoc(taskCollection, {
      name: trimmedName,
      recurrence: task.recurrence,
      createdAt: serverTimestamp(),
    });
  }, []);

  const deleteTask = useCallback(async (taskId: string) => {
    await deleteDoc(doc(db, "tasks", taskId));
  }, []);

  return useMemo(
    () => ({ tasks, isLoading, error, addTask, deleteTask }),
    [addTask, deleteTask, error, isLoading, tasks],
  );
}
