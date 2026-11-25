import { Suspense } from "react";
import FormularioReserva from "@/components/FormularioReserva";

export default function PaginaReserva() {
  return (
    <Suspense fallback={<p className="text-xl">Carregando...</p>}>
      <FormularioReserva />
    </Suspense>
  );
}
