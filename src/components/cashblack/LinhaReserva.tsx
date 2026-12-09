import { Link } from "react-router-dom";
import { brl } from "@/lib/cashBlack";
import { type ReservaCurso } from "@/lib/reservasCurso";

/** Linha pequena: crédito reservado para curso e quanto falta pagar. */
const LinhaReserva = ({ reservas, className, style }: { reservas: ReservaCurso[] | undefined | null; className?: string; style?: React.CSSProperties }) => {
  if (!reservas?.length) return null;
  return (
    <Link to="/usar-credito" className={className} style={style}>
      {reservas.map((r) => <span key={r.id} className="block" style={style}>{brl(Number(r.valor_credito))} reservados para o curso {r.curso_titulo}. Falta pagar {brl(Number(r.valor_dinheiro))} ›</span>)}
    </Link>
  );
};
export default LinhaReserva;
