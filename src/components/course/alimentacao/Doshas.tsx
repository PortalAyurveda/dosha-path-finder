import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import { APOIO, Cartao, FOLHA_FUNDO, Ilustracao, NomeItem, Rotulo, Secao, Sub, TERRA_ESCURO, TEXTO, Titulo, VERDE_ESCURO } from "./ui";

const Etiqueta = ({ ok, children }: { ok?: boolean; children: string }) => (
  <span className="mb-2 inline-block rounded-full px-3 py-[5px] text-[12px] font-bold uppercase tracking-[0.1em]" style={ok ? { background: FOLHA_FUNDO, color: VERDE_ESCURO } : { background: "#FBE7E1", color: TERRA_ESCURO }}>{children}</span>
);

export default function Doshas() {
  const d = V.doshas;
  return (
    <Secao fundo="branco">
      <Rotulo>{V.rotulos.doshas}</Rotulo>
      <Titulo>{d.titulo}</Titulo>
      <Sub>{d.sub}</Sub>
      <div className="grid gap-5 min-[900px]:grid-cols-3">
        {d.itens.map((x) => (
          <Cartao key={x.nome} className="flex flex-col gap-3">
            <div className="flex items-center gap-3.5">
              <Ilustracao src={V.ilustracao(x.img)} tamanho="pequena" />
              <div>
                <NomeItem>{x.nome}</NomeItem>
                <span className="block text-[12px] font-bold uppercase tracking-[0.12em]" style={{ color: APOIO }}>{x.elementos}</span>
              </div>
            </div>
            <div><Etiqueta ok>O que ajuda</Etiqueta><p className="text-[14px] leading-[1.5]" style={{ color: TEXTO }}>{x.ajuda}</p></div>
            <div><Etiqueta>Onde costuma errar</Etiqueta><p className="text-[14px] leading-[1.5]" style={{ color: TEXTO }}>{x.erra}</p></div>
          </Cartao>
        ))}
      </div>
    </Secao>
  );
}
