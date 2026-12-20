"use client";

import { useEffect, useState } from "react";
import { isResale, matchingNumber, type ContractsProject, type ContractsUnit, type PublicationSettings, type UnitPublications } from "@/lib/types/contracts-publication";

type Preview = {
  projects: ContractsProject[];
  units: ContractsUnit[];
  localUnits: { id: string; number: string }[];
  settings: PublicationSettings | null;
  selected: string;
  suggestion: string;
};

const button = "rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50";
const select = "min-h-10 max-w-full rounded-lg border border-slate-300 bg-white px-2 text-sm";

export default function ContractsPublicationPanel({ projectId }: { projectId: string }) {
  const url = `/api/projects/${encodeURIComponent(projectId)}/contracts-publication`;
  const [source, setSource] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [draft, setDraft] = useState<UnitPublications>({});
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(source === null ? url : `${url}?source=${encodeURIComponent(source)}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        if (controller.signal.aborted) return;
        const next: Preview = data;
        const rules: UnitPublications = {};
        const saved = next.settings?.sourceProjectId === next.selected ? next.settings?.units : undefined;
        const byId = new Map(next.units.map((unit) => [unit.id, unit]));
        const used = new Set(Object.values(saved ?? {}).filter((rule) => byId.has(rule.sourceId)).map((rule) => rule.sourceId));
        for (const local of next.localUnits) {
          const previous = saved?.[local.id];
          const remote = previous ? byId.get(previous.sourceId) : undefined;
          if (previous && remote) {
            rules[local.id] = isResale(remote.status) ? previous : { ...previous, show: false, showPrice: false };
            continue;
          }
          const match = matchingNumber(next.units, local.number);
          if (match && !used.has(match.id)) {
            used.add(match.id);
            rules[local.id] = { sourceId: match.id, show: false, showPrice: false };
          }
        }
        setPreview(next);
        setDraft(rules);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "تعذّر الجلب.");
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [reload, source, url]);

  function refresh(next: string | null) {
    setBusy(true);
    setError("");
    setNotice("");
    setSource(next);
    setReload((value) => value + 1);
  }

  async function save() {
    if (!preview?.selected || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(url, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceProjectId: preview.selected, units: draft, revision: preview.settings?.revision ?? null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPreview({ ...preview, settings: { sourceProjectId: preview.selected, revision: data.revision, units: draft } });
      setNotice("حُفظ الربط وإعدادات النشر.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "تعذّر الحفظ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6" aria-busy={busy}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">ربط العقود ونشر إعادة البيع</h2>
          <p className="mt-1 text-sm text-slate-600">راجع مطابقة الشقق واختر الوحدات والأسعار التي تظهر للزوار.</p>
        </div>
        <button type="button" disabled={busy} className={button} onClick={() => refresh(null)}>إعادة الجلب</button>
      </div>
      {busy && <p role="status" className="text-sm">جاري الاتصال…</p>}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}
      {preview && <>
        <label className="grid w-fit gap-1 text-sm font-semibold">
          المشروع في نظام العقود
          <select value={preview.selected} disabled={busy} className={select} onChange={(event) => refresh(event.target.value)}>
            <option value="">اختر المشروع المقابل</option>
            {preview.projects.map((project) => <option key={project.id} value={project.id}>
              {project.number} · {project.name}{project.id === preview.suggestion ? " (مطابقة رقم المشروع)" : ""}
            </option>)}
          </select>
        </label>
        {preview.selected && <>
          {!preview.localUnits.length && <p className="text-sm">أضف وحدات المشروع في الموقع لتتمكن من مطابقتها ونشرها.</p>}
          {preview.localUnits.length > 0 && <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-start text-sm">
              <thead className="bg-slate-50 text-slate-700"><tr>
                {["وحدة الموقع", "وحدة العقود", "الحالة", "السعر المتفق عليه", "عرض للبيع", "إظهار السعر"].map((label) =>
                  <th key={label} scope="col" className="p-2 text-start">{label}</th>)}
              </tr></thead>
              <tbody>{preview.localUnits.map((local) => {
                const rule = draft[local.id];
                const remote = preview.units.find((unit) => unit.id === rule?.sourceId);
                const eligible = !!remote && isResale(remote.status);
                return <tr key={local.id} className="border-b border-slate-100">
                  <th scope="row" className="p-2 text-start">{local.number}</th>
                  <td className="p-2"><select aria-label={`ربط الوحدة ${local.number}`} className={select} disabled={busy}
                    value={rule?.sourceId ?? ""} onChange={(event) => {
                      const id = event.target.value;
                      setDraft((previous) => {
                        const next = { ...previous };
                        if (id) next[local.id] = { sourceId: id, show: false, showPrice: false };
                        else delete next[local.id];
                        return next;
                      });
                    }}>
                    <option value="">غير مرتبطة</option>
                    {preview.units.map((unit) => <option key={unit.id} value={unit.id} disabled={
                      Object.entries(draft).some(([id, settings]) => id !== local.id && settings.sourceId === unit.id)
                    }>{unit.number} {isResale(unit.status) ? "· إعادة بيع" : ""}</option>)}
                  </select></td>
                  <td className="p-2">{eligible ? "إعادة بيع" : remote ? "غير مؤهلة للنشر" : "—"}</td>
                  <td className="p-2">{eligible && remote.price != null ? `${remote.price.toLocaleString("ar-SA")} ر.س` : "—"}</td>
                  <td className="p-2"><input type="checkbox" aria-label={`عرض الوحدة ${local.number} للبيع`} disabled={busy || !eligible}
                    checked={eligible && !!rule?.show} onChange={(event) => {
                      const show = event.target.checked;
                      setDraft((previous) => ({ ...previous, [local.id]: { ...rule, show, showPrice: show && rule.showPrice } }));
                    }} /></td>
                  <td className="p-2"><input type="checkbox" aria-label={`إظهار سعر الوحدة ${local.number}`} disabled={busy || !eligible || !rule?.show || remote.price == null}
                    checked={eligible && !!rule?.show && !!rule.showPrice && remote.price != null}
                    onChange={(event) => {
                      const showPrice = event.target.checked;
                      setDraft((previous) => ({ ...previous, [local.id]: { ...rule, showPrice } }));
                    }} /></td>
                </tr>;
              })}</tbody>
            </table>
          </div>}
          <button type="button" disabled={busy} className={`${button} bg-slate-900 text-white`} onClick={() => void save()}>حفظ الربط والنشر</button>
        </>}
      </>}
    </section>
  );
}
