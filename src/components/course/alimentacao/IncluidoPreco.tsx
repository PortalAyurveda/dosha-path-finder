import type { CourseBonusData, CoursePricingData } from "@/data/courses/courseTypes";
import { BotaoCompra, CREME, Cartao, FOLHA, LinhaPreco, NAVY, Rotulo, SERIF, Secao, TERRA, TEXTO, Titulo } from "./ui";

export default function IncluidoPreco({ bonus, pricing, onCta }: { bonus: CourseBonusData; pricing: CoursePricingData; onCta: () => void }) {
  return (
    <Secao id="pricing">
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <Titulo className="mb-6">{bonus.title}</Titulo>
          <ul className="space-y-3 mb-10">
            {bonus.included.map((it) => (
              <li key={it} className="flex gap-3 items-start" style={{ color: NAVY }}>
                <span className="h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: "#CFEDC2", color: "#4F8A3A" }}>✓</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
          <Rotulo>Bônus exclusivos</Rotulo>
          <div className="space-y-3">
            {bonus.bonuses.map((b) => (
              <Cartao key={b.title} className="p-5">
                <h3 className="font-semibold mb-1" style={{ fontFamily: SERIF, color: NAVY, fontSize: 17 }}>{b.title}</h3>
                {b.description && <p className="text-sm" style={{ color: TEXTO }}>{b.description}</p>}
              </Cartao>
            ))}
          </div>
        </div>
        <div className="md:sticky md:top-24">
          <Cartao className="p-7 md:p-8" >
            <Rotulo>Investimento</Rotulo>
            <p className="text-lg mb-4" style={{ fontFamily: SERIF, color: TERRA }}>{pricing.highlight}</p>
            <div className="mb-6"><LinhaPreco antigo={pricing.priceOld} novo={pricing.priceNew} parcelas={pricing.installments} /></div>
            <BotaoCompra texto={pricing.ctaText} onClick={onCta} />
            {pricing.context && <p className="mt-5 text-sm" style={{ color: TEXTO }}>{pricing.context}</p>}
            <p className="mt-5 p-4 text-sm" style={{ background: CREME, borderRadius: FOLHA, color: TEXTO }}>{pricing.guarantee}</p>
          </Cartao>
        </div>
      </div>
    </Secao>
  );
}
