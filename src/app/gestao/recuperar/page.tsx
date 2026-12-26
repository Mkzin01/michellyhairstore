import type { Metadata } from "next";
import { EcraAcesso } from "@/componentes/gestao/ecra-acesso";
import { FormularioRecuperar } from "@/componentes/gestao/formularios-acesso";

export const metadata: Metadata = { title: "Recuperar palavra-passe" };

export default function Recuperar() {
  return (
    <EcraAcesso titulo="Recuperar palavra-passe" texto="Enviamos-te um link para escolheres uma nova.">
      <FormularioRecuperar />
    </EcraAcesso>
  );
}
