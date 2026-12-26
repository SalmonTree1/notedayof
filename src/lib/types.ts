export type Contact = {
  id: number;
  name: string;
  birth_month: number;
  birth_day: number;
  birth_year: number | null;
  notes: string | null;
};

export type ConfirmTarget = { id: number; name: string };
export type Theme = "dark" | "light";
