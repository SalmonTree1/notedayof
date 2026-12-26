import { useEffect, useState, type ReactNode } from "react";
import { Shell, Stub } from "./components/Shell";
import { Home } from "./components/Home";
import type { Theme } from "./lib/types";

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
