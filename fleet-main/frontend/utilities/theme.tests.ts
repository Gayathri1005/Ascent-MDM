import { initTheme, setThemeMode } from "./theme";

describe("theme - setThemeMode", () => {
  beforeEach(() => {
    document.body.className = "";
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("does not add theme-transition when picking a mode that resolves to the current state", () => {
    // Body starts without `dark-mode`, i.e. currently light. Picking
    // Light shouldn't trigger the transition class — the App's hero
    // gradient flickers when `transition: background-image` re-runs
    // even between two visually identical gradients.
    setThemeMode("light");

    expect(document.body.classList.contains("theme-transition")).toBe(false);
  });

  it("adds theme-transition when the resolved dark state actually flips", () => {
    // Body starts light → picking Dark is a real transition.
    setThemeMode("dark");

    expect(document.body.classList.contains("theme-transition")).toBe(true);
    expect(document.body.classList.contains("dark-mode")).toBe(true);
  });

  it("removes theme-transition after the 300ms transition window", () => {
    setThemeMode("dark");
    expect(document.body.classList.contains("theme-transition")).toBe(true);

    jest.advanceTimersByTime(300);

    expect(document.body.classList.contains("theme-transition")).toBe(false);
  });

  it("dispatches fleet-theme-change on every applied mode change, including no-op picks", () => {
    // Both the animated path (real flip) and the no-op path (picking
    // a mode that resolves to the current dark state) must dispatch
    // the event, so subscribers like AccountSidePanel can re-read
    // getThemeMode() and keep the radio in sync with the picked mode
    // even when nothing visual changes.
    const handler = jest.fn();
    window.addEventListener("fleet-theme-change", handler);

    setThemeMode("light"); // no-op: body starts without dark-mode
    setThemeMode("dark"); // real flip
    setThemeMode("light"); // real flip back

    expect(handler).toHaveBeenCalledTimes(3);
    expect(handler.mock.calls[0][0].detail).toEqual({ dark: false });
    expect(handler.mock.calls[1][0].detail).toEqual({ dark: true });
    expect(handler.mock.calls[2][0].detail).toEqual({ dark: false });

    window.removeEventListener("fleet-theme-change", handler);
  });

  it("persists explicit modes to localStorage and clears the key for system", () => {
    setThemeMode("dark");
    expect(localStorage.getItem("fleet-theme")).toBe("dark");

    setThemeMode("system");
    expect(localStorage.getItem("fleet-theme")).toBeNull();
  });
});

describe("theme - system mode", () => {
  const originalMatchMedia = window.matchMedia;
  let mediaQuery: MediaQueryList;

  const setSystemPreference = (dark: boolean) => {
    Object.defineProperty(mediaQuery, "matches", { value: dark });
    const event = Object.assign(new Event("change"), { matches: dark });
    mediaQuery.dispatchEvent(event);
  };

  beforeEach(() => {
    document.body.className = "";
    localStorage.clear();

    mediaQuery = Object.assign(new EventTarget(), {
      matches: false,
      media: "(prefers-color-scheme: dark)",
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }) as MediaQueryList;
    window.matchMedia = () => mediaQuery;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("applies the system preference and follows operating system changes", () => {
    localStorage.setItem("fleet-theme", "system");
    document.body.classList.add("dark-mode");

    initTheme();

    expect(document.body.classList.contains("dark-mode")).toBe(false);

    setSystemPreference(true);
    expect(document.body.classList.contains("dark-mode")).toBe(true);

    setSystemPreference(false);
    expect(document.body.classList.contains("dark-mode")).toBe(false);
  });

  it("initializes dark when the operating system is in dark mode", () => {
    localStorage.setItem("fleet-theme", "system");
    Object.defineProperty(mediaQuery, "matches", { value: true });

    initTheme();

    expect(document.body.classList.contains("dark-mode")).toBe(true);
  });

  it("keeps an explicit theme when the operating system preference changes", () => {
    localStorage.setItem("fleet-theme", "dark");

    initTheme();
    expect(document.body.classList.contains("dark-mode")).toBe(true);

    setSystemPreference(false);
    expect(document.body.classList.contains("dark-mode")).toBe(true);
  });
});
