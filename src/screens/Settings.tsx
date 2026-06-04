import { useRef, useState } from "react";
import type { AgeBracket, DistanceUnit, Profile, Settings as SettingsType } from "../types";
import { Button, Card, Field, SectionTitle, inputClass } from "../components/ui";
import TimeInput from "../components/TimeInput";
import { useApp } from "../store";
import { clearData, exportJson, parseImport } from "../utils/storage";
import { downloadFile } from "../utils/csvExport";
import { todayIso } from "../utils/date";

const AGE_BRACKETS: AgeBracket[] = ["17-21", "22-26", "27-31", "32-36", "37-41", "42-46", "47-51", "52+"];

export default function Settings() {
  const { data, setProfile, setSettings, replaceAll, resetAll } = useApp();
  const [profile, setLocalProfile] = useState<Profile>(structuredClone(data.profile));
  const [settings, setLocalSettings] = useState<SettingsType>({ ...data.settings });
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const saveProfile = () => {
    setProfile(profile);
    setSettings(settings);
    setMsg("Settings saved.");
  };

  const num = (v: string) => Number(v) || 0;

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImport(String(reader.result));
        replaceAll(imported);
        setLocalProfile(structuredClone(imported.profile));
        setLocalSettings({ ...imported.settings });
        setMsg("Data imported.");
      } catch (err) {
        setMsg(`Import failed: ${(err as Error).message}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-400">Profile, goals, and data.</p>
      </div>

      {/* Profile */}
      <Card className="space-y-3">
        <SectionTitle>Profile</SectionTitle>
        <Field label="Name">
          <input type="text" value={profile.name} onChange={(e) => setLocalProfile({ ...profile, name: e.target.value })} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Age bracket">
            <select value={profile.ageBracket} onChange={(e) => setLocalProfile({ ...profile, ageBracket: e.target.value as AgeBracket })} className={inputClass}>
              {AGE_BRACKETS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </Field>
          <Field label="Body weight (lb)">
            <input type="number" inputMode="numeric" value={profile.bodyWeightLb} onChange={(e) => setLocalProfile({ ...profile, bodyWeightLb: num(e.target.value) })} className={inputClass} />
          </Field>
        </div>
      </Card>

      {/* Training week */}
      <Card className="space-y-3">
        <SectionTitle>Training</SectionTitle>
        <Field label="Training start date">
          <input type="date" value={settings.trainingStartDate} onChange={(e) => setLocalSettings({ ...settings, trainingStartDate: e.target.value })} className={inputClass} />
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={settings.autoWeek} onChange={(e) => setLocalSettings({ ...settings, autoWeek: e.target.checked })} />
          Auto-calculate current week from start date
        </label>
        <Field label="Current week (1-12)">
          <input
            type="number"
            min={1}
            max={12}
            disabled={settings.autoWeek}
            value={settings.currentWeek}
            onChange={(e) => setLocalSettings({ ...settings, currentWeek: Math.min(12, Math.max(1, num(e.target.value))) })}
            className={`${inputClass} disabled:opacity-50`}
          />
        </Field>
        <Field label="Preferred run distance unit">
          <select value={settings.distanceUnit} onChange={(e) => setLocalSettings({ ...settings, distanceUnit: e.target.value as DistanceUnit })} className={inputClass}>
            <option value="mi">Miles</option>
            <option value="km">Kilometers</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={settings.minimumEffectiveMode} onChange={(e) => setLocalSettings({ ...settings, minimumEffectiveMode: e.target.checked })} />
          Use Minimum Effective Week on Today screen
        </label>
      </Card>

      {/* Current metrics */}
      <Card className="space-y-3">
        <SectionTitle>Current Metrics (baseline)</SectionTitle>
        <p className="text-xs text-slate-500">Logged test results override these automatically.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Push-ups max">
            <input type="number" inputMode="numeric" value={profile.currentMetrics.pushupsMax} onChange={(e) => setLocalProfile({ ...profile, currentMetrics: { ...profile.currentMetrics, pushupsMax: num(e.target.value) } })} className={inputClass} />
          </Field>
          <Field label="Deadlift (lb)">
            <input type="number" inputMode="numeric" value={profile.currentMetrics.deadliftLb} onChange={(e) => setLocalProfile({ ...profile, currentMetrics: { ...profile.currentMetrics, deadliftLb: num(e.target.value) } })} className={inputClass} />
          </Field>
        </div>
        <Field label="Plank (min : sec)">
          <TimeInput totalSeconds={profile.currentMetrics.plankSeconds} onChange={(s) => setLocalProfile({ ...profile, currentMetrics: { ...profile.currentMetrics, plankSeconds: s } })} />
        </Field>
        <Field label="Two-mile run (min : sec)">
          <TimeInput totalSeconds={profile.currentMetrics.twoMileSeconds} onChange={(s) => setLocalProfile({ ...profile, currentMetrics: { ...profile.currentMetrics, twoMileSeconds: s } })} />
        </Field>
      </Card>

      {/* Goals */}
      <Card className="space-y-3">
        <SectionTitle>Goals</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Push-ups goal">
            <input type="number" inputMode="numeric" value={profile.goals.pushupsMax} onChange={(e) => setLocalProfile({ ...profile, goals: { ...profile.goals, pushupsMax: num(e.target.value) } })} className={inputClass} />
          </Field>
          <Field label="Deadlift goal (lb)">
            <input type="number" inputMode="numeric" value={profile.goals.deadliftLb} onChange={(e) => setLocalProfile({ ...profile, goals: { ...profile.goals, deadliftLb: num(e.target.value) } })} className={inputClass} />
          </Field>
        </div>
        <Field label="Plank goal (min : sec)">
          <TimeInput totalSeconds={profile.goals.plankSeconds} onChange={(s) => setLocalProfile({ ...profile, goals: { ...profile.goals, plankSeconds: s } })} />
        </Field>
        <Field label="Two-mile goal (min : sec)">
          <TimeInput totalSeconds={profile.goals.twoMileSeconds} onChange={(s) => setLocalProfile({ ...profile, goals: { ...profile.goals, twoMileSeconds: s } })} />
        </Field>
      </Card>

      {msg && <p className="text-sm text-emerald-400">{msg}</p>}
      <Button variant="primary" className="w-full" onClick={saveProfile}>Save Settings</Button>

      {/* Data management */}
      <Card className="space-y-3">
        <SectionTitle>Data</SectionTitle>
        <Button variant="secondary" className="w-full" onClick={() => downloadFile(`acft-backup-${todayIso()}.json`, exportJson(data), "application/json")}>
          Export all data (JSON)
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ""; }}
        />
        <Button variant="secondary" className="w-full" onClick={() => fileRef.current?.click()}>
          Import data (JSON)
        </Button>
        <Button
          variant="danger"
          className="w-full"
          onClick={() => {
            if (confirm("Reset ALL data to defaults? This cannot be undone.")) {
              clearData();
              resetAll();
              setLocalProfile(structuredClone(data.profile));
              setMsg("Data reset to defaults. Reload may be needed for some views.");
              window.location.reload();
            }
          }}
        >
          Reset all data
        </Button>
      </Card>
    </div>
  );
}
