import { CalendarDays, Eraser, Save, Shuffle, Wand2 } from "lucide-react";
import type { ScheduleFormState } from "../types";

type HeaderControlsProps = {
  form: ScheduleFormState;
  editMode: boolean;
  hasSchedule: boolean;
  onChange: (form: ScheduleFormState) => void;
  onGenerate: () => void;
  onToggleEdit: () => void;
  onClear: () => void;
};

export function HeaderControls({
  form,
  editMode,
  hasSchedule,
  onChange,
  onGenerate,
  onToggleEdit,
  onClear,
}: HeaderControlsProps) {
  const updateForm = <K extends keyof ScheduleFormState>(key: K, value: ScheduleFormState[K]) => {
    onChange({ ...form, [key]: value });
  };

  return (
    <header className="rounded-lg border border-slate-200 bg-white p-4 shadow-panel">
      <div className="grid gap-4 xl:grid-cols-[180px_minmax(320px,0.85fr)_minmax(430px,1.1fr)_220px] xl:items-stretch">
        <label className="space-y-1">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Data de Início
          </span>
          <input
            className="field"
            type="date"
            value={form.startDate}
            onChange={(event) => updateForm("startDate", event.target.value)}
          />
        </label>

        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
            <h2 className="text-xs font-black uppercase tracking-wide text-slate-600">Ausências por semana</h2>
          </div>
          <table className="w-full border-collapse text-sm">
            <tbody>
              <tr>
                <th className="w-24 border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-slate-600">
                  Semana 1
                </th>
                <td className="border border-slate-200 p-2">
                  <textarea
                    className="w-full resize-none rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    rows={2}
                    placeholder="Ex: Juliana, Michelle"
                    value={form.absencesWeek1}
                    onChange={(event) => updateForm("absencesWeek1", event.target.value)}
                  />
                </td>
              </tr>
              <tr>
                <th className="w-24 border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-slate-600">
                  Semana 2
                </th>
                <td className="border border-slate-200 p-2">
                  <textarea
                    className="w-full resize-none rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    rows={2}
                    placeholder="Ex: Bruno"
                    value={form.absencesWeek2}
                    onChange={(event) => updateForm("absencesWeek2", event.target.value)}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
            <h2 className="text-xs font-black uppercase tracking-wide text-slate-600">Plantonistas de sexta-feira</h2>
          </div>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="w-24 border border-slate-200 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide">
                  Semana
                </th>
                <th className="border border-slate-200 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide">
                  Manhã
                </th>
                <th className="border border-slate-200 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide">
                  Tarde
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-slate-600">
                  Semana 1
                </th>
                <td className="border border-slate-200 p-2">
                  <input
                    className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    type="text"
                    placeholder="Nome"
                    value={form.fridayMorningWeek1}
                    onChange={(event) => updateForm("fridayMorningWeek1", event.target.value)}
                  />
                </td>
                <td className="border border-slate-200 p-2">
                  <input
                    className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    type="text"
                    placeholder="Nome"
                    value={form.fridayAfternoonWeek1}
                    onChange={(event) => updateForm("fridayAfternoonWeek1", event.target.value)}
                  />
                </td>
              </tr>
              <tr>
                <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-slate-600">
                  Semana 2
                </th>
                <td className="border border-slate-200 p-2">
                  <input
                    className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    type="text"
                    placeholder="Nome"
                    value={form.fridayMorningWeek2}
                    onChange={(event) => updateForm("fridayMorningWeek2", event.target.value)}
                  />
                </td>
                <td className="border border-slate-200 p-2">
                  <input
                    className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-2 focus:ring-blue-100"
                    type="text"
                    placeholder="Nome"
                    value={form.fridayAfternoonWeek2}
                    onChange={(event) => updateForm("fridayAfternoonWeek2", event.target.value)}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row xl:flex-col xl:justify-end">
          <button className="btn-primary" type="button" onClick={onGenerate}>
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            Gerar Escala Quinzenal
          </button>
          <button
            className={editMode ? "btn-success" : "btn-warning"}
            type="button"
            onClick={onToggleEdit}
            disabled={!hasSchedule}
          >
            {editMode ? <Save className="h-4 w-4" aria-hidden="true" /> : <Shuffle className="h-4 w-4" aria-hidden="true" />}
            {editMode ? "Salvar Alterações" : "Editar Escala"}
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-sm font-bold text-red-700 shadow-sm transition hover:bg-red-200"
            type="button"
            onClick={() => {
              if (window.confirm("Tem certeza que deseja apagar a escala e o formulário? Isso não poderá ser desfeito.")) {
                onClear();
              }
            }}
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            Limpar
          </button>
        </div>
      </div>
    </header>
  );
}
