"use client";

import { useEffect, useState } from "react";
import { brParaISO, formatarData, mascararData } from "@/lib/datas";

interface Props {
  id: string;
  rotulo: string;
  valor: string; // AAAA-MM-DD ou ""
  onChange: (iso: string) => void; // devolve AAAA-MM-DD, ou "" enquanto incompleta/inválida
}

/** Campo de data digitado como dd/mm/aaaa (a barra entra sozinha), independente do idioma do navegador. */
export default function CampoData({ id, rotulo, valor, onChange }: Props) {
  const [texto, setTexto] = useState(formatarData(valor));

  // Se a data vier de fora (ex.: carregou a reserva para editar), mostra no campo.
  useEffect(() => {
    if (valor && valor !== brParaISO(texto)) setTexto(formatarData(valor));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  const preenchidoInvalido = texto.length === 10 && !brParaISO(texto);

  return (
    <div>
      <label htmlFor={id} className="rotulo">{rotulo}</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/aaaa"
        maxLength={10}
        className="campo"
        aria-invalid={preenchidoInvalido}
        value={texto}
        onChange={(e) => {
          const t = mascararData(e.target.value);
          setTexto(t);
          onChange(brParaISO(t));
        }}
      />
      {preenchidoInvalido && <p className="mt-1 text-lg font-bold text-red-900">Essa data não existe. Use o formato dd/mm/aaaa.</p>}
    </div>
  );
}
