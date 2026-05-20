import { useCallback, useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { ScheduleDay, ScheduleFormState } from "../types";

const appStateDoc = doc(db, "appState", "main");

function todayIso() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export const defaultFormState: ScheduleFormState = {
  startDate: todayIso(),
  absencesWeek1: "",
  absencesWeek2: "",
  fridayMorningWeek1: "",
  fridayAfternoonWeek1: "",
  fridayMorningWeek2: "",
  fridayAfternoonWeek2: "",
};

export function useAppState() {
  const [form, setForm] = useState<ScheduleFormState>(defaultFormState);
  const [schedule, setSchedule] = useState<ScheduleDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const snapshot = await getDoc(appStateDoc);
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.form) {
            setForm(data.form as ScheduleFormState);
          }
          if (data.schedule) {
            setSchedule(data.schedule as ScheduleDay[]);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar estado da aplicação:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  // Debounced saving of form
  useEffect(() => {
    if (isLoading) return;

    const timeoutId = setTimeout(() => {
      setDoc(appStateDoc, { form, updatedAt: serverTimestamp() }, { merge: true }).catch((err) =>
        console.error("Erro ao salvar formulário:", err),
      );
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [form, isLoading]);

  // Save schedule whenever it changes
  const updateSchedule = useCallback((newSchedule: ScheduleDay[] | ((current: ScheduleDay[]) => ScheduleDay[])) => {
    setSchedule((currentSchedule) => {
      const resolvedSchedule = typeof newSchedule === "function" ? newSchedule(currentSchedule) : newSchedule;
      
      setDoc(appStateDoc, { schedule: resolvedSchedule, updatedAt: serverTimestamp() }, { merge: true }).catch((err) =>
        console.error("Erro ao salvar escala:", err),
      );
      
      return resolvedSchedule;
    });
  }, []);

  const clearAll = useCallback(async () => {
    const emptyForm = { ...defaultFormState, startDate: form.startDate };
    setForm(emptyForm);
    setSchedule([]);
    await setDoc(appStateDoc, { form: emptyForm, schedule: [], updatedAt: serverTimestamp() });
  }, [form.startDate]);

  return {
    form,
    schedule,
    isLoading,
    setForm,
    setSchedule: updateSchedule,
    clearAll,
  };
}
