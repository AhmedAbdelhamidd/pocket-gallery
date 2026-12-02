// hooks/useSettings.tsx – the settings state for the whole app.
// Pattern from lesson 7: control -> state -> style.
//   control: a Switch on the Settings screen
//   state:   highContrast / dataSaver in this hook
//   style:   the theme (colours) and whether list pictures load
// Every change is also saved in the database, so it survives a restart.
import { createContext, ReactNode, useContext, useState } from "react";
import { getSetting, setSetting } from "../db/settings";
import { highContrastTheme, normalTheme, Theme } from "../theme/theme";

type SettingsValue = {
  highContrast: boolean;
  dataSaver: boolean;
  setHighContrast: (on: boolean) => void;
  setDataSaver: (on: boolean) => void;
  theme: Theme;
};

const SettingsContext = createContext<SettingsValue | null>(null);

// Defaults are "off": a new user gets normal colours and pictures (D11).
function readFlag(key: string): boolean {
  try {
    return getSetting(key) === "1";
  } catch {
    return false; // database problem: fall back to the default
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHC] = useState(() => readFlag("highContrast"));
  const [dataSaver, setDS] = useState(() => readFlag("dataSaver"));

  const setHighContrast = (on: boolean) => {
    setHC(on);
    setSetting("highContrast", on ? "1" : "0");
  };
  const setDataSaver = (on: boolean) => {
    setDS(on);
    setSetting("dataSaver", on ? "1" : "0");
  };

  const theme = highContrast ? highContrastTheme : normalTheme;

  return (
    <SettingsContext.Provider
      value={{ highContrast, dataSaver, setHighContrast, setDataSaver, theme }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettings must be used inside SettingsProvider");
  return value;
}

// Most components only need the colours and sizes.
export function useTheme(): Theme {
  return useSettings().theme;
}
