import { DOSHA_COLOR_SCALE } from "@/components/charts/ClinicalThermometer";

/** Ficha visual da página /assinar (mesma escada do curso de Alimentação, com o salmão e o dourado do Portal). */
export const NAVY = "#352F54";
export const NAVY2 = "#463f6b";
export const SALMAO = "#E8806A";
export const SALMAO_D = "#D26B55";
export const CREME = "#FFF8EE";
export const VERDE = "#4B7A5A";
export const VERDE_BG = "#EAF3EC";
export const OURO = "#B8892E";
export const OURO_BG = "#FBF3DE";
export const OURO_D = "#8C641C";
export const TEXTO = "#3B3650";
export const APOIO = "#6B657D";
export const LINHA = "#E8DFD0";
export const LILAS = "#D4CFE6";
export const SERIF = "'Roboto Serif', Georgia, serif";
export const SANS = "'DM Sans', system-ui, sans-serif";
export const AKASHA_LOGO = "https://api.portalayurveda.com/storage/v1/object/public/portal_images/logo-akasha.svg";
export const LOGO_BRANCO = "https://api.portalayurveda.com/storage/v1/object/public/portal_images/b8f47f-6144676c30ec476dbc1f8c5c8812eb1dmv2-1.png";
const IL = "https://api.portalayurveda.com/storage/v1/object/public/portal_images/assinar-icones/";
export const ilustra = (nome: string) => `${IL}${nome}.png`;

/** Cores dos doshas: as mesmas do Quadro Clínico do Portal. */
export const COR_DOSHA = {
  Vata: DOSHA_COLOR_SCALE.Vata[3],
  Pitta: DOSHA_COLOR_SCALE.Pitta[3],
  Kapha: DOSHA_COLOR_SCALE.Kapha[3],
} as const;

/** Texto com **negrito** vindo dos dados, sem HTML. */
export function negrito(t: string) {
  return t.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? { b: true, t: p.slice(2, -2), k: i } : { b: false, t: p, k: i },
  );
}

/** onError de uma capa: troca para a capa reserva uma vez. */
export const usarReserva = (reserva?: string | null) => (e: { currentTarget: HTMLImageElement }) => {
  const el = e.currentTarget;
  if (reserva && el.src !== reserva) el.src = reserva;
};
