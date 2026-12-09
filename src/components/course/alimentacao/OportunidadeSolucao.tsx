import type { CourseOpportunityData, CourseSolutionData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import AulaRapida from "./AulaRapida";
import ChatTutor from "./ChatTutor";
import { APOIO, FOLHA_FUNDO, Ilustracao, NAVY, NomeItem, RAIO, RV, RV_CLS, Rotulo, Secao, Titulo } from "./ui";

export default function OportunidadeSolucao({ oportunidade, solucao }: { oportunidade?: CourseOpportunityData; solucao: CourseSolutionData }) {
  const [intro, destaque] = solucao.description.split("\n\n");
  return (
    <Secao fundo="creme">
      {oportunidade && (
        <div {...RV} className={`${RV_CLS} mx-auto mb-12 max-w-[720px] text-center`}>
          <Rotulo>{V.rotulos.oportunidade}</Rotulo>
          <Titulo>{oportunidade.title.replace("\n", " ")}</Titulo>
          {oportunidade.paragraphs.map((p) => <p key={p} className="mt-3.5" style={{ color: APOIO }}>{p}</p>)}
          {oportunidade.highlight && <p className="mt-3.5"><strong style={{ color: NAVY }}>{oportunidade.highlight}</strong></p>}
          <AulaRapida {...V.aulas.vovo} className="mt-8 text-left" />
        </div>
      )}
      <div className="grid gap-12 min-[900px]:grid-cols-[1.05fr_.95fr] min-[900px]:items-center min-[900px]:gap-16">
        <div>
          <Rotulo esquerda>{V.rotulos.solucao}</Rotulo>
          <Titulo esquerda className="!mb-4">{solucao.title}</Titulo>
          <p>{intro}</p>
          {destaque && <p className="mt-3"><b style={{ color: NAVY }}>{destaque}</b></p>}
          <div className="mt-[30px] grid gap-[26px]">
            {solucao.benefits.map((b, i) => (
              <div key={b.title} className={`flex gap-[18px] ${i === 1 ? "p-[18px] -mx-[18px]" : ""}`} style={i === 1 ? { background: FOLHA_FUNDO, borderRadius: RAIO } : undefined}>
                <Ilustracao src={V.ilustracao(V.pilares[i])} tamanho="pequena" className="-mt-1" />
                <div>
                  <NomeItem>{b.title}</NomeItem>
                  <p className="mt-1 text-[15px]" style={{ color: APOIO }}>{b.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <ChatTutor />
          <p className="mt-3.5 text-center text-[14px]" style={{ color: APOIO }}>{V.tutor.nota}</p>
        </div>
      </div>
    </Secao>
  );
}
