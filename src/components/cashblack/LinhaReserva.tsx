import { Link } from "react-router-dom";
import { brl } from "@/lib/cashBlack";
import { somaReservas, type ReservaCurso } from "@/lib/reservasCurso";

/** Linha pequena: crédito reservado para curso e quanto falta pagar. */
const LinhaReserva = ({ reservas, className, style }: { reservas: ReservaCurso[] | undefined | null; className?: string; style?: React.CSSProperties }) => {
  const s = somaReservas(reservas);
  if (!s.tem) return null;
  return (
    <Link to="/usar-credito" className={className} style={style}>
      {brl(s.credito)} reservados para o curso, falta pagar {brl(s.dinheiro)} ›
    </Link>
  );
};
export default LinhaReserva;
