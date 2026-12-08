import type { Metadata } from "next"
import { Header } from "@/components/header"

export const metadata: Metadata = {
  title: "Retize | Termos de Adesão — Plano de Jogo 2027",
  description: "Termos de adesão ao programa Plano de Jogo 2027 da Retize.",
}

export default function TermosPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-white px-5 pb-24 pt-28">
        <article className="mx-auto max-w-[760px] text-[#141123]">
          <p className="text-[12px] font-bold tracking-[0.04em] text-[#4700d1]">PLANO DE JOGO 2027</p>
          <h1 className="mt-3 text-[32px] font-bold leading-tight">Termos de Adesão — prévia</h1>
          <p className="mt-3 rounded-lg border border-[#ffce00]/60 bg-[#fffbea] px-4 py-3 text-[13px] leading-relaxed text-[#6b5a00]">
            Documento em elaboração. Este texto é <strong>provisório</strong> e será substituído pela versão oficial
            aprovada pelo Jurídico. Versão: <strong>2027.1</strong>.
          </p>

          <div className="mt-8 flex flex-col gap-6 text-[15px] leading-relaxed text-[#3a3646]">
            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">1. Objeto</h2>
              <p className="mt-2">
                Estes termos regem a adesão da agência ao programa Plano de Jogo 2027 da Retize, que permite antecipar
                investimentos de mídia dos seus anunciantes, convertendo-os em créditos para utilização em projetos de
                mídia e ativações no esporte ao longo de 2027.
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">2. Adesão</h2>
              <p className="mt-2">
                A adesão é gratuita e não implica contratação de investimento. O aporte financeiro é feito
                posteriormente, em condições comerciais específicas. A adesão depende do aceite explícito destes termos
                pelo responsável da agência.
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">3. Investimento e créditos</h2>
              <p className="mt-2">
                O modelo é pré-pago. Os recursos aportados são convertidos em créditos vinculados ao respectivo
                anunciante e não são transferíveis livremente entre anunciantes. Condições de aporte inicial, recarga e
                investimento mínimo por campanha seguem a tabela vigente do programa.
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">4. Bonificações</h2>
              <p className="mt-2">
                A bonificação promocional de lançamento e a Bonificação por Volume (BV) da agência são condições
                comerciais distintas e não se confundem com o saldo de créditos de mídia. A bonificação de lançamento é
                temporária e a BV é apurada pelo investimento financeiro acumulado.
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">5. Validade</h2>
              <p className="mt-2">
                Para os aportes de lançamento, aplicam-se as regras de validade e redução progressiva dos créditos
                conforme os marcos de 31/07/2027, 01/08/2027 e 01/01/2028. Diferentes aportes podem ter condições
                comerciais distintas.
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">6. Benefícios e BV</h2>
              <p className="mt-2">
                O investimento acumulado desbloqueia benefícios de inteligência, capacitação e novos negócios, além de
                patamares progressivos de BV, conforme regras comerciais vigentes.
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">7. Privacidade</h2>
              <p className="mt-2">
                Os dados informados são tratados para a gestão da adesão e do relacionamento comercial, conforme a
                Política de Privacidade da Retize e a legislação aplicável (LGPD).
              </p>
            </section>

            <section>
              <h2 className="text-[20px] font-bold text-[#141123]">8. Contato</h2>
              <p className="mt-2">Dúvidas sobre estes termos podem ser enviadas para contato@retize.com.br.</p>
            </section>
          </div>
        </article>
      </main>
    </>
  )
}
