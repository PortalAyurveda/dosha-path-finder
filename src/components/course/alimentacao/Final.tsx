import type { CourseFinalCTAData } from "@/data/courses/courseTypes";
import { BotaoCompra, LinhaPreco, Quebras, SERIF, Secao } from "./ui";

export default function Final({ data, onCta }: { data: CourseFinalCTAData; onCta: () => void }) {
  return (
    <Secao navy>
      <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
        <h2 className="text-2xl md:text-4xl leading-tight text-white mb-8" style={{ fontFamily: SERIF }}>{data.headline}</h2>
        <div className="mb-6 flex justify-center"><LinhaPreco antigo={data.priceOld} novo={data.priceNew} parcelas={[data.installments, data.highlight].filter(Boolean).join(" · ")} claro /></div>
        <BotaoCompra texto={data.ctaText} onClick={onCta} />
        {data.quote && (
          <blockquote className="mt-10 italic text-white/85 text-lg" style={{ fontFamily: SERIF }}>
            <Quebras texto={data.quote} />
            {data.quoteAuthor && <footer className="mt-3 not-italic text-sm text-white/60">{data.quoteAuthor}</footer>}
          </blockquote>
        )}
      </div>
    </Secao>
  );
}
