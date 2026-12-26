import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "./components/ui/button";
import { Dialog, DialogHeader } from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { Select, SelectItem } from "./components/ui/select";

type Contact = {
  id: number;
  name: string;
  birth_month: number;
  birth_day: number;
  birth_year: number | null;
  notes: string | null;
};

type ConfirmTarget = { id: number; name: string };
type Theme = "dark" | "light";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));
const MONTH_NUMBERS = MONTHS.map((_, i) => String(i + 1));
const THIS_YEAR = new Date().getFullYear();

function nextBirthday(month: number, day: number) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let date = new Date(now.getFullYear(), month - 1, day);
  if (date < today) date = new Date(now.getFullYear() + 1, month - 1, day);
  const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  return { days, date, year: date.getFullYear() };
}

function weekday(date: Date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
}

function shortDate(month: number, day: number) {
  return `${SHORT_MONTHS[month - 1] ?? ""} ${day}`;
}

function Shell({
  children,
  publicLink = false,
  theme,
  onToggleTheme,
}: {
  children: ReactNode;
  publicLink?: boolean;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const path = window.location.pathname;
  const linkClass = (active: boolean) =>
    active ? "text-ink" : "text-muted transition-colors hover:text-ink";

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] w-full max-w-[960px] items-center justify-between px-6 sm:h-20">
          <a
            href="/"
            className="text-[23px] font-semibold tracking-tight sm:text-[27px]"
          >
            notedayof
          </a>
          {publicLink ? (
            <span className="text-[17px] text-muted sm:text-[20px]">
              Birthday link
            </span>
          ) : (
            <nav className="flex items-center gap-4 text-[17px] sm:gap-5 sm:text-[20px]">
              <a href="/" className={linkClass(path === "/")}>
                Up Next
              </a>
              <a href="/inbox" className={linkClass(path === "/inbox")}>
                Inbox <span className="font-mono text-faint">03</span>
              </a>
              <a href="/settings" className={linkClass(path === "/settings")}>
                Settings
              </a>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle light and dark mode"
                className="rounded-full bg-field px-3 py-1 font-mono text-[16px] text-muted transition duration-150 hover:scale-[1.04] hover:text-ink sm:text-[19px]"
              >
                {theme === "dark" ? "☀ Light" : "☾ Dark"}
              </button>
            </nav>
          )}
        </div>
      </header>

      <main className="animate-fade mx-auto w-full max-w-[960px] flex-1 px-6 pb-16 pt-11 sm:pt-12">
        {children}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[960px] items-center justify-between px-6 py-5 text-[16px] text-faint sm:text-[19px]">
          <span>notedayof</span>
          <span className="font-mono">Dates worth keeping.</span>
        </div>
      </footer>
    </div>
  );
}

function Stub({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <>
      <p className="font-mono text-[16px] uppercase tracking-wider text-faint sm:text-[19px]">
        {eyebrow}
      </p>
      <h1 className="mt-3 font-pixel text-[52px] leading-[1.05] tracking-tight sm:text-[74px]">
        {title}
      </h1>
      <p className="mt-3 text-[19px] text-muted sm:text-[23px]">{subtitle}</p>
      <p className="mt-10 border-t border-line pt-6 font-mono text-[16px] text-faint sm:text-[19px]">
        Stub — coming in a later slice.
      </p>
    </>
  );
}

function SectionHeader({ label, right }: { label: string; right: string }) {
  return (
    <div className="mt-10 flex items-center justify-between border-b border-line pb-3">
      <span className="font-mono text-[16px] tracking-wider text-faint sm:text-[19px]">
        {label}
      </span>
      <span className="font-mono text-[16px] text-faint sm:text-[19px]">
        {right}
      </span>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="mt-10 space-y-4">
      <div className="h-6 w-36 animate-pulse rounded bg-field" />
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-start gap-6 border-b border-line/60 py-4"
        >
          <div className="h-10 w-20 animate-pulse rounded bg-field" />
          <div className="flex-1 space-y-2">
            <div className="h-6 w-44 animate-pulse rounded bg-field" />
            <div className="h-4 w-32 animate-pulse rounded bg-field/70" />
          </div>
          <div className="h-6 w-24 animate-pulse rounded bg-field" />
        </div>
      ))}
    </div>
  );
}

function BirthdayRow({
  contact,
  date,
  days,
  year,
  onDelete,
}: {
  contact: Contact;
  date: Date;
  days: number;
  year: number;
  onDelete: () => void;
}) {
  const age = contact.birth_year ? year - contact.birth_year : null;
  return (
    <div className="flex items-start gap-6 border-b border-line/60 py-4 transition-colors hover:bg-[var(--row-hover)]">
      <div className="w-20 shrink-0 font-mono text-[16px] leading-6 text-faint sm:text-[19px]">
        <div>{shortDate(contact.birth_month, contact.birth_day)}</div>
        <div>{weekday(date)}</div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[21px] font-medium sm:text-[24px]">
          {contact.name}
        </div>
        <div className="mt-0.5 text-[17px] text-muted sm:text-[20px]">
          Friend{age ? ` · Turns ${age}` : ""}
        </div>
        {contact.notes && (
          <p className="mt-1 text-[17px] text-faint sm:text-[20px]">
            {contact.notes}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 font-mono text-[16px] text-muted sm:text-[19px]">
        <span>In {days}d</span>
        {days <= 14 && (
          <span className="rounded bg-accent px-2 py-1 text-[15px] text-white sm:text-[18px]">
            Order Gift
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="hover:text-danger"
          onClick={onDelete}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

function AddContactDialog({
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
          <form onSubmit={(e) => submit(e, close)} className="mt-6 space-y-4">
            <Input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              <p className="font-mono text-[16px] text-danger sm:text-[19px]">
                {error}
              </p>
            )}
            <div className="flex items-center gap-3 pt-1">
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

function ConfirmDialog({
  target,
  onClose,
  onConfirm,
}: {
  target: ConfirmTarget;
  onClose: () => void;
  onConfirm: (close: () => void) => void;
}) {
  return (
    <Dialog label={`Delete ${target.name}`} size="sm" onClose={onClose}>
      {(close) => (
        <>
          <DialogHeader label="Confirm" onClose={close} />
          <h2 className="mt-4 text-[21px] font-medium sm:text-[24px]">
            Delete {target.name}?
          </h2>
          <p className="mt-2 text-[17px] text-muted sm:text-[20px]">
            This removes the contact from your list.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Button size="sm" onClick={close}>
              Cancel
            </Button>
            <Button variant="accent" size="sm" onClick={() => onConfirm(close)}>
              Delete
            </Button>
          </div>
        </>
      )}
    </Dialog>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-6">
      <div className="animate-pop rounded-full border border-line bg-panel px-5 py-3 font-mono text-[16px] text-ink shadow-2xl sm:text-[19px]">
        {message}
      </div>
    </div>
  );
}

function Home() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ConfirmTarget | null>(
    null,
  );
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/contacts");
      if (!res.ok) throw new Error("Could not load contacts");
      const data = await res.json<{ contacts?: Contact[] }>();
      setContacts(data.contacts ?? []);
    } catch {
      setToast("Could not load contacts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function removeContact(target: ConfirmTarget, close: () => void) {
    try {
      const res = await fetch(`/api/contacts/${target.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete contact");
      close();
      setToast(`Deleted ${target.name}`);
      await load();
    } catch {
      close();
      setToast("Could not delete contact");
    }
  }

  const withDates = contacts.map((contact) => ({
    contact,
    ...nextBirthday(contact.birth_month, contact.birth_day),
  }));
  const todayList = withDates.filter((item) => item.days === 0);
  const soonList = withDates
    .filter((item) => item.days > 0 && item.days <= 30)
    .sort((a, b) => a.days - b.days);
  const laterList = withDates
    .filter((item) => item.days > 30)
    .sort((a, b) => a.days - b.days);
  const todayLabel = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date())
    .toUpperCase();

  function askDelete(contact: Contact) {
    setConfirmDelete({ id: contact.id, name: contact.name });
  }

  return (
    <>
      <p className="font-mono text-[16px] uppercase tracking-wider text-faint sm:text-[19px]">
        {todayLabel}
      </p>
      <h1 className="mt-3 font-pixel text-[52px] leading-[1.05] tracking-tight sm:text-[74px]">
        Up Next
      </h1>
      <p className="mt-3 text-[19px] text-muted sm:text-[23px]">
        A 30-day look at the birthdays coming up.
      </p>

      <div className="mt-8 flex items-center gap-3">
        <span className="font-mono text-[16px] uppercase tracking-wider text-faint sm:text-[19px]">
          Contacts
        </span>
        <Button size="sm" onClick={() => setShowForm(true)}>
          + Add contact
        </Button>
      </div>

      {loading && <FeedSkeleton />}

      {!loading && (
        <>
          <SectionHeader
            label="01 / Today"
            right={`${todayList.length} ${todayList.length === 1 ? "birthday" : "birthdays"}`}
          />

          {todayList.length === 0 && (
            <p className="py-6 text-[18px] text-faint sm:text-[20px]">
              No birthdays today.
            </p>
          )}

          {todayList.map(({ contact, date, year }) => {
            const age = contact.birth_year ? year - contact.birth_year : null;
            const first = contact.name.split(" ")[0] ?? contact.name;
            const wish = `Happy birthday, ${first}! Hope your day is a good one.`;
            return (
              <div
                key={contact.id}
                className="border-b border-line/60 py-5 transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-start gap-6">
                  <div className="w-20 shrink-0 font-mono text-[16px] leading-6 text-faint sm:text-[19px]">
                    <div>
                      {shortDate(contact.birth_month, contact.birth_day)}
                    </div>
                    <div>{weekday(date)}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[21px] font-medium sm:text-[24px]">
                          {contact.name}
                        </div>
                        <div className="mt-0.5 text-[17px] text-muted sm:text-[20px]">
                          Friend{age ? ` · Turns ${age}` : ""}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 font-mono text-[16px] text-muted sm:text-[19px]">
                        <span className="inline-block h-2.5 w-2.5 rounded-full border border-ring" />
                        Today
                        <Button
                          variant="ghost"
                          size="sm"
                          className="hover:text-danger"
                          onClick={() => askDelete(contact)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                    <p className="mt-3 text-[18px] text-ink/90 sm:text-[21px]">
                      “{wish}”
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(wish)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-[17px] font-medium text-white transition duration-150 hover:scale-[1.04] hover:bg-accent-hover active:scale-[0.98] sm:h-12 sm:text-[20px]"
                      >
                        Open in WhatsApp ↗
                      </a>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(wish);
                          setToast("Wish copied");
                        }}
                      >
                        Copy wish
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <SectionHeader label="02 / Coming up" right="Next 30 days" />

          {soonList.length === 0 && (
            <p className="py-6 text-[18px] text-faint sm:text-[20px]">
              No birthdays in the next 30 days.
            </p>
          )}

          {soonList.map(({ contact, date, days, year }) => (
            <BirthdayRow
              key={contact.id}
              contact={contact}
              date={date}
              days={days}
              year={year}
              onDelete={() => askDelete(contact)}
            />
          ))}

          <SectionHeader
            label="03 / Later"
            right={`${laterList.length} ${laterList.length === 1 ? "birthday" : "birthdays"}`}
          />

          {laterList.length === 0 && (
            <p className="py-6 text-[18px] text-faint sm:text-[20px]">
              No more birthdays ahead.
            </p>
          )}

          {laterList.map(({ contact, date, days, year }) => (
            <BirthdayRow
              key={contact.id}
              contact={contact}
              date={date}
              days={days}
              year={year}
              onDelete={() => askDelete(contact)}
            />
          ))}

          <div className="flex items-center justify-between pt-7 font-mono text-[16px] text-faint sm:text-[19px]">
            <span>
              {SHORT_MONTHS[new Date().getMonth()]} {new Date().getDate()} -{" "}
              {shortDate(
                laterList.at(-1)?.contact.birth_month ??
                  soonList.at(-1)?.contact.birth_month ??
                  new Date().getMonth() + 1,
                laterList.at(-1)?.contact.birth_day ??
                  soonList.at(-1)?.contact.birth_day ??
                  new Date().getDate(),
              )}
            </span>
            <span>{withDates.length} birthdays</span>
          </div>
        </>
      )}

      {showForm && (
        <AddContactDialog
          onClose={() => setShowForm(false)}
          onSaved={(msg) => setToast(msg)}
        />
      )}
      {confirmDelete && (
        <ConfirmDialog
          target={confirmDelete}
          onClose={() => setConfirmDelete(null)}
          onConfirm={(close) => removeContact(confirmDelete, close)}
        />
      )}
      {toast && <Toast message={toast} />}
    </>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem("notedayof-theme") === "light" ? "light" : "dark",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("notedayof-theme", theme);
  }, [theme]);

  const path = window.location.pathname;
  const slug = path.startsWith("/u/") ? path.slice(3) : null;

  let content: ReactNode;
  if (slug) {
    content = (
      <Stub
        eyebrow={`/u/${slug}`}
        title="Share your birthday"
        subtitle="No account or birth year needed."
      />
    );
  } else if (path === "/inbox") {
    content = (
      <Stub
        eyebrow="/inbox"
        title="Pending Inbox"
        subtitle="Review shared birthdays before adding them to your tracker."
      />
    );
  } else if (path === "/settings") {
    content = (
      <Stub
        eyebrow="Your preferences"
        title="Settings & Sync"
        subtitle="Set how dates are handled and where they show up."
      />
    );
  } else {
    content = <Home />;
  }

  return (
    <Shell
      publicLink={slug !== null}
      theme={theme}
      onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {content}
    </Shell>
  );
}
