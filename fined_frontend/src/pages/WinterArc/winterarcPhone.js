// WinterArc mobile numbers: the check the server makes (routes/winterarc.py
// normalize_phone), the once-a-day popup memory, and a signal so every part
// of the page (hub strip, dashboard card, popup) knows the moment one is saved.

/** "+91 98765-43210", "09876543210", "9876543210" -> "9876543210", else null. */
export function cleanPhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export const PHONE_ERROR = "Please enter a 10-digit Indian mobile number.";
export const PHONE_WHY = "We use it to send your prize if you win and to add you to the WinterArc WhatsApp group. Only the FinEd team sees it.";

const SAVED_EVENT = "wa-phone-saved";
const CLOSED_KEY = "wa_phone_prompt_closed"; // the IST date the popup was last closed
let savedHere = false; // saved in this page load (status reads can lag a minute)

const istDate = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

export function markPhoneSaved() {
  savedHere = true;
  window.dispatchEvent(new Event(SAVED_EVENT));
}

export const phoneSavedHere = () => savedHere;

export function onPhoneSaved(fn) {
  window.addEventListener(SAVED_EVENT, fn);
  return () => window.removeEventListener(SAVED_EVENT, fn);
}

/** Closed today already? Then the popup waits until tomorrow (IST). */
export function promptClosedToday() {
  try {
    return localStorage.getItem(CLOSED_KEY) === istDate();
  } catch {
    return false;
  }
}

export function markPromptClosed() {
  try {
    localStorage.setItem(CLOSED_KEY, istDate());
  } catch {
    /* no storage: it just shows again next time */
  }
}
