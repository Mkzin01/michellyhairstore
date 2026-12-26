import type { Metadata } from "next";
import { linkWhatsApp, salao } from "@/lib/salao";

export const metadata: Metadata = { title: "Privacidade" };

export default function Privacidade() {
  return (
    <div className="contentor max-w-3xl pt-7 leading-relaxed sm:pt-12 [&_h2]:mt-8 [&_h2]:font-semibold [&_p]:mt-2">
      <h1 className="font-titulo text-3xl sm:text-4xl">Privacidade</h1>
      <h2>Que dados guardamos</h2>
      <p>Quando envias um pedido, guardamos o nome que escreves, a nota, os produtos e o total. Servem só para preparar o teu pedido. Só a gestão do salão os vê.</p>
      <p>A conversa e o teu número ficam no WhatsApp, sujeitos às regras do próprio WhatsApp.</p>
      <h2>No teu telemóvel ou computador</h2>
      <p>O saco e o último pedido ficam guardados no teu browser, para não os perderes. Não usamos cookies de publicidade nem de estatística.</p>
      <h2>Proteção contra abusos</h2>
      <p>Para travar pedidos falsos em série, guardamos durante cerca de um dia um código criado a partir do teu endereço de internet. O endereço em si não fica guardado.</p>
      <h2>Os teus direitos</h2>
      <p>
        Podes pedir para ver, corrigir ou apagar os teus dados{" "}
        <a className="underline underline-offset-4" target="_blank" rel="noopener"
          href={linkWhatsApp("Olá Michelly! Quero falar sobre os meus dados na loja.")}>por WhatsApp</a>
        {salao.email && ` ou para ${salao.email}`}. Também podes reclamar à CNPD.
      </p>
      {salao.nomeFiscal && <p>Responsável pelos dados: {salao.nomeFiscal}{salao.nif && `, NIF ${salao.nif}`}.</p>}
    </div>
  );
}
