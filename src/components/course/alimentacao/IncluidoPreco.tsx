import type { CourseBonusData, CoursePricingData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import { APOIO, BotaoCompra, Cartao, FOLHA_VERDE, Ilustracao, LILAS, NAVY, NAVY2, NomeItem, Preco, RAIO, RV, RV_CLS, Rotulo, Secao, Selo, Titulo } from "./ui";

export default function IncluidoPreco({ bonus, pricing, onCta }: { bonus: CourseBonusData; pricing: CoursePricingData; onCta: () => void }) {
  const [rotuloG, ...restoG] = pricing.guarantee.split(":");
  return (
    <Secao fundo="branco" id="pricing">
      <div className="grid items-start gap-12 min-[900px]:grid-cols-[1.1fr_.9fr]">
        <div>
          <Titulo esquerda className="!m-0">{bonus.title}</Titulo>
          <ul className="m-0 mt-7 grid list-none gap-4 p-0">
            {bonus.included.map((it) => <li key={it} className="flex gap-3.5"><Selo />{it}</li>)}
          </ul>
        </div>
        <div id="alim-cartao-preco" {...RV} className={`${RV_CLS} px-6 py-10 min-[400px]:px-8 text-center text-white min-[900px]:sticky min-[900px]:top-6`} style={{ background: NAVY, borderRadius: RAIO }}>
          <Rotulo cor={FOLHA_VERDE}>{V.rotulos.investimento}</Rotulo>
          <p className="font-medium" style={{ color: FOLHA_VERDE }}>{pricing.highlight}</p>
          <div className="mb-1 mt-3.5"><Preco antigo={pricing.priceOld} novo={pricing.priceNew} claro centro /></div>
          <p className="text-[14px]" style={{ color: LILAS }}>{pricing.installments}</p>
          <BotaoCompra texto={pricing.ctaText} onClick={onCta} className="my-[22px] w-full min-[480px]:w-auto" />
          {pricing.context && <p className="text-[14px]" style={{ color: LILAS }}>{pricing.context}</p>}
          <div className="mt-5 flex items-center gap-3.5 p-4 text-left text-[14px] text-[#E4E0F0]" style={{ background: NAVY2, borderRadius: RAIO }}>
            <img src={V.seloGarantia} alt="" loading="lazy" width={64} height={64} className="h-16 w-auto shrink-0 rounded-xl bg-[#FAF6F0] p-1.5" />
            <div><b className="text-white">{rotuloG}:</b>{restoG.join(":")}</div>
          </div>
        </div>
      </div>
      <div className="mt-10">
        <Rotulo>{V.rotulos.bonus}</Rotulo>
        <div className="grid gap-5 min-[900px]:grid-cols-3">
          {bonus.bonuses.map((b, i) => (
            <Cartao key={b.title} emBranco className="flex flex-col gap-3">
              <Ilustracao src={V.ilustracao(V.bonus[i])} />
              <NomeItem className="mt-3 mb-2">{b.title}</NomeItem>
              {b.description && <p className="text-[15px]" style={{ color: APOIO }}>{b.description}</p>}
            </Cartao>
          ))}
        </div>
      </div>
    </Secao>
  );
}
