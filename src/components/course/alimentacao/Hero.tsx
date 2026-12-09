import type { CourseHeroData } from "@/data/courses/courseTypes";
import AulaRapida from "./AulaRapida";
import { BotaoCompra, LARANJA, LinhaPreco, NAVY, Rotulo, SERIF, Secao, TERRA, TEXTO } from "./ui";

const SELOS = ["2 anos de acesso", "Tutor de IA incluso", "Certificado de 40h", "Garantia de 7 dias"];

export default function Hero({ data, logo, onCta }: { data: CourseHeroData; logo: string; fotos?: string[]; onCta: () => void }) {
  const [l1, ...resto] = data.headline.split("\n");
  return (
    <Secao creme>
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-5 md:items-center">
        <div className="md:col-start-1 md:row-start-1 md:self-end">
          <img src={logo} alt="Curso de Alimentação Ayurveda" width={280} height={60} className="h-12 md:h-14 w-auto mb-6" />
          <Rotulo>Curso de Alimentação Ayurvédica</Rotulo>
          <h1 className="text-3xl md:text-5xl leading-tight font-semibold mb-5" style={{ fontFamily: SERIF, color: NAVY }}>
            {l1}
            {resto.length > 0 && (<><br /><span style={{ color: TERRA, fontFamily: SERIF, fontSize: "inherit", fontWeight: "inherit", lineHeight: "inherit" }}>{resto.join(" ")}</span></>)}
          </h1>
        </div>
        <AulaRapida
          titulo="Aula rápida: a síndrome do saudável"
          video="https://api.portalayurveda.com/storage/v1/object/public/portal_images/landing-alimentacao/aula-rapida-1-saudavel.mp4"
          capa="https://api.portalayurveda.com/storage/v1/object/public/portal_images/landing-alimentacao/aula-rapida-1-saudavel.webp"
          evento="aula_rapida_1"
          className="md:col-start-2 md:row-start-1 md:row-span-2 md:w-[calc(100%+32px)] md:max-w-[587px] md:-mr-0 md:justify-self-end"
        />
        <div className="md:col-start-1 md:row-start-2 md:self-start flex flex-col">
          <p className="order-last md:order-first mt-6 md:mt-0 text-base md:text-lg mb-6" style={{ color: TEXTO }}>{data.description}</p>
          <div className="mb-4 md:mb-6"><LinhaPreco antigo={data.priceOld} novo={data.priceNew} parcelas={data.installments} /></div>
          <div><BotaoCompra texto={data.ctaText} onClick={onCta} /></div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ color: TEXTO }}>
            {SELOS.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: LARANJA }} />{s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Secao>
  );
}
