/** Regras puras da página Usar meu crédito (pós-campanha). */
export const WHATSAPP_AJUDA = "5511998076111";
export const linkAjudaCredito = () =>
  `https://wa.me/${WHATSAPP_AJUDA}?text=${encodeURIComponent("Olá! Preciso de ajuda com meu crédito.")}`;

const so = (s: string) => (s ?? "").replace(/\D/g, "");

export function cpfValido(cpf: string) {
  const d = so(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (const n of [9, 10]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    const dv = ((s * 10) % 11) % 10;
    if (dv !== Number(d[n])) return false;
  }
  return true;
}

export const whatsComDDD = (t: string) => { const d = so(t); return d.length === 10 || d.length === 11; };
export const nomeCompleto = (n: string) => (n ?? "").trim().split(/\s+/).filter((p) => p.length > 1).length >= 2;

/** Os que cabem no limite vêm primeiro, mantendo a ordem original em cada grupo. */
export function cabemPrimeiro<T extends { preco: number }>(itens: T[], limite: number): T[] {
  return [...itens.filter((i) => i.preco <= limite), ...itens.filter((i) => i.preco > limite)];
}

export type Pendencias = {
  algoEscolhido: boolean; temProdutos: boolean; cep: string; rua: string; numero: string; bairro?: string; cidade?: string; uf?: string;
  frete: boolean; nome: string; cpf: string; whats: string;
};
/** Lista do que falta para o botão "Usar meu crédito" ligar. */
export function faltaParaContinuar(p: Pendencias): string[] {
  if (!p.algoEscolhido || !p.temProdutos) return [];
  const f: string[] = [];
  if (so(p.cep).length !== 8) f.push("CEP");
  if (!p.rua.trim()) f.push("rua");
  if (!p.numero.trim()) f.push("número");
  if (p.bairro !== undefined && !p.bairro.trim()) f.push("bairro");
  if (p.cidade !== undefined && !p.cidade.trim()) f.push("cidade");
  if (p.uf !== undefined && !p.uf.trim()) f.push("UF");
  else if (p.uf !== undefined && !ufValida(p.uf)) f.push("UF válida");
  if (!p.frete) f.push("opção de frete");
  if (!nomeCompleto(p.nome)) f.push("nome completo");
  if (!cpfValido(p.cpf)) f.push("CPF válido");
  if (!whatsComDDD(p.whats)) f.push("WhatsApp com DDD");
  return f;
}

/** Os campos cuja falta faz a barra fixa mostrar "Preencher entrega". */
export const CAMPOS_ENTREGA = ["CEP", "rua", "número", "bairro", "cidade", "UF", "UF válida", "opção de frete", "nome completo", "CPF válido", "WhatsApp com DDD"];
export const faltaEntregaCredito = (falta: string[]) => falta.some((f) => CAMPOS_ENTREGA.includes(f));

export type ItemCarrinhoCredito = { key: string; slug: string; quantidade: number; escolhas?: Record<string, number> };
/** Marca, na ordem do carrinho, cada item que ainda couber no crédito (as unidades que couberem). */
export function marcarDoCarrinho(
  carrinho: ItemCarrinhoCredito[],
  precos: Record<string, number>,
  limite: number,
) {
  const marcados: Record<string, { qtd: number; escolhas?: Record<string, number>; key: string }> = {};
  let resta = limite;
  for (const c of carrinho) {
    const preco = precos[c.slug];
    if (preco == null || preco <= 0 || marcados[c.slug]) continue;
    const qtd = Math.min(c.quantidade, Math.floor((resta + 1e-9) / preco));
    if (qtd < 1) continue;
    marcados[c.slug] = { qtd, escolhas: c.escolhas, key: c.key };
    resta -= qtd * preco;
  }
  return marcados;
}

export const CARRINHO_CREDITO_KEY = "credito:carrinho";

export const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
export const ufValida = (uf: string) => UFS.includes((uf ?? "").trim().toUpperCase());
