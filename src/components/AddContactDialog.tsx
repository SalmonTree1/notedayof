import { useState, type FormEvent } from "react";
import { Dialog, DialogHeader } from "./ui/dialog";
import { Input } from "./ui/input";
import { Select, SelectItem } from "./ui/select";
import { Button } from "./ui/button";
import { MONTHS, MONTH_NUMBERS, THIS_YEAR } from "../lib/dates";

export function AddContactDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState({
    name: "",
    month: "",
    day: "",
    year: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent, close: () => void) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          birth_month: Number(form.month),
          birth_day: Number(form.day),
          birth_year: form.year ? Number(form.year) : null,
          notes: form.notes.trim(),
        }),
      });
      const data = await res.json<{ error?: string }>();
      if (!res.ok) throw new Error(data.error ?? "Could not save");
      onSaved("Contact saved");
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog label="New contact" size="lg" onClose={onClose}>
      {(close) => (
        <>
          <DialogHeader label="New contact" onClose={close} />
          <form onSubmit={(e) => submit(e, close)} className="mt-4 space-y-2.5">
            <Input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Select
                value={form.month}
                onValueChange={(month) => setForm({ ...form, month })}
              >
                {MONTH_NUMBERS.map((num, i) => (
                  <SelectItem key={num} value={num}>
                    {MONTHS[i]}
                  </SelectItem>
                ))}
              </Select>
              <Input
                placeholder="Day (1-31)"
                type="number"
                min={1}
                max={31}
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                required
              />
              <Input
                placeholder="Year (optional)"
                type="number"
                min={1900}
                max={THIS_YEAR}
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              />
            </div>
            <Input
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            {error && (
              <p className="font-mono text-[11px] text-danger sm:text-[12px]">
                {error}
              </p>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              <Button type="submit" size="sm" disabled={saving || !form.month}>
                {saving ? "Saving..." : "Save contact"}
              </Button>
            </div>
          </form>
        </>
      )}
    </Dialog>
  );
}
