// Envia um evento ao Google Analytics e ao Meta Pixel (evento personalizado), sem quebrar se não carregaram.
export function registrarEvento(nome: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  try { if (typeof w.gtag === "function") w.gtag("event", nome, params); } catch { /* ignore */ }
  try { if (typeof w.fbq === "function") w.fbq("trackCustom", nome, params); } catch { /* ignore */ }
}
