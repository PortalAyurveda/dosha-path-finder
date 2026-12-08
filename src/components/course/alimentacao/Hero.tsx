import type { CourseHeroData } from "@/data/courses/courseTypes";
import { BotaoCompra, Foto, LARANJA, LinhaPreco, NAVY, Rotulo, SERIF, Secao, TERRA, TEXTO } from "./ui";

const SELOS = ["2 anos de acesso", "Tutor de IA incluso", "Certificado de 40h", "Garantia de 7 dias"];

export default function Hero({ data, logo, fotos, onCta }: { data: CourseHeroData; logo: string; fotos: string[]; onCta: () => void }) {
  const [l1, ...resto] = data.headline.split("\n");
  return (
    <Secao creme>
      <div className="grid md:grid-cols-2 gap-10 items-center">
        <div className="order-last md:order-first">
          <img src={logo} alt="Curso de Alimentação Ayurveda" width={280} height={60} className="h-12 md:h-14 w-auto mb-6" />
          <Rotulo>Curso de Alimentação Ayurvédica</Rotulo>
          <h1 className="text-3xl md:text-5xl leading-tight font-semibold mb-5" style={{ fontFamily: SERIF, color: NAVY }}>
            {l1}
            {resto.length > 0 && (<><br /><span style={{ color: TERRA, fontFamily: SERIF, fontSize: "inherit", fontWeight: "inherit", lineHeight: "inherit" }}>{resto.join(" ")}</span></>)}
          </h1>
          <p className="text-base md:text-lg mb-6" style={{ color: TEXTO }}>{data.description}</p>
          <div className="mb-6"><LinhaPreco antigo={data.priceOld} novo={data.priceNew} parcelas={data.installments} /></div>
          <BotaoCompra texto={data.ctaText} onClick={onCta} />
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ color: TEXTO }}>
            {SELOS.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: LARANJA }} />{s}
              </li>
            ))}
          </ul>
        </div>
        <div className="order-first md:order-last grid grid-cols-2 grid-rows-2 gap-3 h-[260px] md:h-[440px]">
          <Foto src={fotos[0]} alt="Kitchari ayurvédico" lazy={false} className="row-span-2 h-full" />
          <Foto src={fotos[1]} alt="Chai com leite especiado" lazy={false} className="h-full" />
          <Foto src={fotos[2]} alt="Sopa de abóbora com coentro" lazy={false} className="h-full" />
        </div>
      </div>
    </Secao>
  );
}
