import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

export type FontSizeLevel = "small" | "medium" | "large" | "x-large";

interface FontSizeContextValue {
  fontSize: FontSizeLevel;
  setFontSize: (level: FontSizeLevel) => void;
}

const STORAGE_KEY = "treasure-hunt-font-size";

const FONT_SIZE_MAP: Record<FontSizeLevel, string> = {
  small: "14px",
  medium: "16px",
  large: "18px",
  "x-large": "20px",
};

export const FONT_SIZE_OPTIONS: { value: FontSizeLevel; label: string }[] = [
  { value: "small", label: "A" },
  { value: "medium", label: "A" },
  { value: "large", label: "A" },
  { value: "x-large", label: "A" },
];

const FontSizeContext = createContext<FontSizeContextValue>({
  fontSize: "medium",
  setFontSize: () => {},
});

function loadFontSize(): FontSizeLevel {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in FONT_SIZE_MAP) return stored as FontSizeLevel;
  } catch {
    // ignore
  }
  return "medium";
}

export function FontSizeProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSizeLevel>(loadFontSize);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZE_MAP[fontSize];
    localStorage.setItem(STORAGE_KEY, fontSize);
  }, [fontSize]);

  const setFontSize = (level: FontSizeLevel) => {
    setFontSizeState(level);
  };

  return (
    <FontSizeContext.Provider value={{ fontSize, setFontSize }}>
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontSize() {
  return useContext(FontSizeContext);
}
