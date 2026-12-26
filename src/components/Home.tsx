import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { AddContactDialog } from "./AddContactDialog";
import { ConfirmDialog } from "./ConfirmDialog";
import { nextBirthday, shortDate, SHORT_MONTHS, weekday } from "../lib/dates";
import type { Contact, ConfirmTarget } from "../lib/types";

function SectionHeader({ label, right }: { label: string; right: string }) {
  return (
    <div className="mt-6 flex items-center justify-between border-b border-line pb-2">
      <span className="font-mono text-[11px] tracking-wider text-faint sm:text-[12px]">
        {label}
      </span>
      <span className="font-mono text-[11px] text-faint sm:text-[12px]">
        {right}
      </span>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="mt-6 space-y-2.5">
      <div className="h-4 w-24 animate-pulse rounded bg-field" />
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-start gap-4 border-b border-line/60 py-2.5"
        >
          <div className="h-6 w-12 animate-pulse rounded bg-field" />
          <div className="flex-1 space-y-1.5">
            <div className="h-4 w-28 animate-pulse rounded bg-field" />
            <div className="h-3 w-20 animate-pulse rounded bg-field/70" />
          </div>
          <div className="h-4 w-16 animate-pulse rounded bg-field" />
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
    <div className="flex items-start gap-4 border-b border-line/60 py-2.5 transition-colors hover:bg-[var(--row-hover)]">
      <div className="w-12 shrink-0 font-mono text-[11px] leading-4 text-faint sm:text-[12px]">
        <div>{shortDate(contact.birth_month, contact.birth_day)}</div>
        <div>{weekday(date)}</div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-medium sm:text-[16px]">
          {contact.name}
        </div>
        <div className="mt-0.5 text-[12px] text-muted sm:text-[13px]">
          Friend{age ? ` · Turns ${age}` : ""}
        </div>
        {contact.notes && (
          <p className="mt-0.5 text-[12px] text-faint sm:text-[13px]">
            {contact.notes}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted sm:text-[12px]">
        <span>In {days}d</span>
        {days <= 14 && (
          <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] text-white sm:text-[11px]">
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

function Toast({ message }: { message: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4">
      <div className="animate-pop rounded-full border border-line bg-panel px-3 py-2 font-mono text-[11px] text-ink shadow-2xl sm:text-[12px]">
        {message}
      </div>
    </div>
  );
}

export function Home() {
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
      <p className="font-mono text-[11px] uppercase tracking-wider text-faint sm:text-[12px]">
        {todayLabel}
      </p>
      <h1 className="mt-2 font-pixel text-[32px] leading-[1.05] tracking-tight sm:text-[44px]">
        Up Next
      </h1>
      <p className="mt-2 text-[13px] text-muted sm:text-[14px]">
        A 30-day look at the birthdays coming up.
      </p>

      <div className="mt-5 flex items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-faint sm:text-[12px]">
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
            <p className="py-4 text-[12px] text-faint sm:text-[13px]">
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
                className="border-b border-line/60 py-3 transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 shrink-0 font-mono text-[11px] leading-4 text-faint sm:text-[12px]">
                    <div>
                      {shortDate(contact.birth_month, contact.birth_day)}
                    </div>
                    <div>{weekday(date)}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[14px] font-medium sm:text-[16px]">
                          {contact.name}
                        </div>
                        <div className="mt-0.5 text-[12px] text-muted sm:text-[13px]">
                          Friend{age ? ` · Turns ${age}` : ""}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted sm:text-[12px]">
                        <span className="inline-block h-1.5 w-1.5 rounded-full border border-ring" />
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
                    <p className="mt-2 text-[13px] text-ink/90 sm:text-[14px]">
                      “{wish}”
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(wish)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center justify-center rounded-full bg-accent px-3 text-[12px] font-medium text-white transition duration-150 hover:scale-[1.04] hover:bg-accent-hover active:scale-[0.98] sm:text-[13px]"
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
            <p className="py-4 text-[12px] text-faint sm:text-[13px]">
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
            <p className="py-4 text-[12px] text-faint sm:text-[13px]">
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

          <div className="flex items-center justify-between pt-4 font-mono text-[11px] text-faint sm:text-[12px]">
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
