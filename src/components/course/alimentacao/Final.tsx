import type { CourseFinalCTAData } from "@/data/courses/courseTypes";
import { BotaoCompra, CREME, FOLHA_VERDE, LILAS, Preco, Quebras, Secao, Titulo } from "./ui";

export default function Final({ data, logo, onCta }: { data: CourseFinalCTAData; logo: string; onCta: () => void }) {
  return (
    <Secao fundo="navy" id="alim-final" className="text-center">
      <div className="mb-9 inline-block max-w-full rounded-full px-9 py-4" style={{ background: CREME }}>
        <img src={logo} alt="Curso de Alimentação Ayurveda" loading="lazy" width={240} height={64} className="block h-12 w-auto max-w-full min-[400px]:h-16" />
      </div>
      <Titulo cor="#fff" className="!mb-7 !max-w-[820px]">{data.headline}</Titulo>
      <div className="mb-9 flex flex-col items-center gap-1">
        <Preco antigo={data.priceOld} novo={data.priceNew} claro centro />
        <p className="text-[14px]" style={{ color: LILAS }}>{[data.installments, data.highlight].filter(Boolean).join(" · ")}</p>
        <BotaoCompra texto={data.ctaText} onClick={onCta} className="mt-3.5 w-full min-[480px]:w-auto" />
      </div>
      {data.quote && (
        <blockquote className="mx-auto max-w-[520px] border-t border-[#5a5380] pt-8 text-[16px] leading-[1.7] text-[#D4CFE6]">
          <Quebras texto={data.quote} />
          {data.quoteAuthor && <b className="mt-2.5 block text-[14px]" style={{ color: FOLHA_VERDE }}>{data.quoteAuthor}</b>}
        </blockquote>
      )}
    </Secao>
  );
}
