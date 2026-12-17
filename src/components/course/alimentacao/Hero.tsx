import type { CourseHeroData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import AulaRapida from "./AulaRapida";
import { APOIO, BotaoCompra, LINHA, NAVY, Preco, SANS, SERIF, Secao, Selo, TERRA } from "./ui";

const CHIPS = ["2 anos de acesso", "Tutor de IA incluso", "Certificado de 40h", "Garantia de 7 dias"];

export default function Hero({ data, logo, onCta }: { data: CourseHeroData; logo: string; onCta: () => void }) {
  const [l1, ...resto] = data.headline.split("\n");
  return (
    <Secao fundo="creme" id="alim-hero" className="!pt-10 !pb-14">
      <img src={logo} alt="Curso de Alimentação Ayurveda" width={240} height={52} className="mx-auto mb-6 block h-auto w-[200px] max-w-[70%] min-[900px]:mb-8 min-[900px]:w-[240px]" />
      <div className="grid gap-x-12 gap-y-6 min-[900px]:grid-cols-2 min-[900px]:items-center">
        <h1 className="min-[900px]:col-start-1 min-[900px]:row-start-1 min-[900px]:self-end text-[34px] min-[900px]:text-[42px] leading-[1.12] tracking-[-0.01em] font-semibold" style={{ fontFamily: SERIF, color: NAVY }}>
          <span className="mb-2 block text-[13px] font-bold uppercase tracking-[0.14em]" style={{ color: TERRA, fontFamily: SANS }}>
            Alimentação Ayurvédica
          </span>
          {l1}
          {resto.length > 0 && (<><br /><span style={{ color: TERRA, fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", lineHeight: "inherit" }}>{resto.join(" ")}</span></>)}
        </h1>
        <AulaRapida {...V.aulas.saudavel} prioritario className="min-[900px]:col-start-2 min-[900px]:row-start-1 min-[900px]:row-span-2" />
        <div className="min-[900px]:col-start-1 min-[900px]:row-start-2 min-[900px]:self-start flex flex-col">
          <p className="order-last mt-6 min-[900px]:order-first min-[900px]:mt-0 min-[900px]:mb-[26px] text-[18px]">{data.description}</p>
          <div className="flex flex-col items-start gap-1">
            <Preco antigo={data.priceOld} novo={data.priceNew} />
            <p className="text-[14px]" style={{ color: APOIO }}>{data.installments}</p>
            <BotaoCompra texto={data.ctaText} onClick={onCta} className="mt-3 w-full min-[480px]:w-auto" />
          </div>
          <div className="mt-[22px] flex flex-wrap gap-2">
            {CHIPS.map((c) => (
              <span key={c} className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[14px] font-medium" style={{ borderColor: LINHA, color: NAVY, fontFamily: SANS }}>
                <Selo pequeno />{c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Secao>
  );
}
