const BOARD_KEY = "perfect-angel-pinterest-board";

export function readSavedBoardUrl() {
  try {
    return localStorage.getItem(BOARD_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveBoardUrl(url: string) {
  localStorage.setItem(BOARD_KEY, url);
}

export function normalizeBoardUrl(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();

    if (host === "pin.it") return null;
    if (!/^pinterest\.[a-z.]+$/i.test(host)) return null;

    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    if (parts[0].toLowerCase() === "pin") return null;

    return `https://www.pinterest.com/${parts[0]}/${parts[1]}/`;
  } catch {
    return null;
  }
}
