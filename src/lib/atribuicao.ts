// Origem do anúncio (primeira visita vence, guardada por 90 dias).
const CHAVE = "pa_atribuicao";
const DIAS = 90;
const CAMPOS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"] as const;

export type Atribuicao = Partial<Record<(typeof CAMPOS)[number] | "fbp" | "fbc" | "landing_page" | "referrer" | "primeira_em", string>>;
type Guardado = { dados: Atribuicao; expira_em: number };

function lerCookie(nome: string): string | undefined {
  try {
    const m = document.cookie.match(new RegExp("(?:^|; )" + nome + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : undefined;
  } catch { return undefined; }
}

function lerGuardado(agora: number): Guardado | null {
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) || "null") as Guardado | null;
    if (g && typeof g.expira_em === "number" && g.expira_em > agora && g.dados) return g;
  } catch { /* ignore */ }
  return null;
}

/** Chamado na entrada: grava a origem só se ainda não houver uma válida. */
export function capturarAtribuicao(url: string = window.location.href, agora = Date.now()): void {
  if (lerGuardado(agora)) return;
  let params: URLSearchParams;
  try { params = new URL(url).searchParams; } catch { return; }
  const dados: Atribuicao = {};
  for (const c of CAMPOS) { const v = params.get(c); if (v) dados[c] = v.slice(0, 500); }
  if (!Object.keys(dados).length) return; // sem origem de anúncio, não fixa nada
  dados.primeira_em = new Date(agora).toISOString();
  try { dados.landing_page = new URL(url).pathname; } catch { /* ignore */ }
  if (document.referrer) dados.referrer = document.referrer.slice(0, 500);
  try { localStorage.setItem(CHAVE, JSON.stringify({ dados, expira_em: agora + DIAS * 86400000 })); } catch { /* ignore */ }
}

/** Objeto `atribuicao` enviado nas compras; cookies do Pixel lidos na hora. */
export function getAtribuicao(agora = Date.now()): Atribuicao {
  const dados: Atribuicao = { ...(lerGuardado(agora)?.dados ?? {}) };
  const fbp = lerCookie("_fbp");
  let fbc = lerCookie("_fbc");
  if (!fbc && dados.fbclid) fbc = `fb.1.${Date.parse(dados.primeira_em ?? "") || agora}.${dados.fbclid}`;
  if (fbp) dados.fbp = fbp;
  if (fbc) dados.fbc = fbc;
  return dados;
}
