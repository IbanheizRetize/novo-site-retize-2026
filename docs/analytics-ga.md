# Mapa de Coleta — Google Analytics 4

**Measurement ID:** `G-8NX7K07YH0`
**GTM:** `GTM-MNXFS5B`

A inicialização fica em [app/layout.tsx](../app/layout.tsx) (via `next/script`, `afterInteractive`) e os eventos são centralizados em [lib/gtag.ts](../lib/gtag.ts).

- `event(action, params)` dispara `window.gtag("event", action, params)`.
- Se o gtag ainda não carregou, o evento é **enfileirado** e enviado assim que `window.gtag` existir (até ~12s).
- `page_view` é automático pelo `gtag('config', ...)`.

> No GA, para usar os parâmetros como dimensões nos relatórios, registre-os em **Admin → Custom definitions** (`page`, `section_id`, `cta_id`, `funnel`, `step`, `step_name`, `found`, `accepted`, `status`, `error`, `percent`).

---

## Intenção & navegação

| Evento | Quando dispara | Parâmetros |
|--------|----------------|------------|
| `scroll_depth` | 25/50/75/90/100% de scroll em `/para-agencias` | `page`, `percent` |
| `section_view` | uma seção alcança 30% no viewport | `page`, `section_id` |
| `cta_click` | clique em CTA | `cta_id`, `cta_text` |
| `external_link_click` | clique em link externo (WhatsApp, agenda, redes, privacidade) | `link_url`, `link_text` |
| `language_change` | troca de idioma | `from_locale`, `to_locale` |

**`section_id` (ScrollTracker em `/para-agencias`):** `hero`, `possibilidades`, `network`, `esporte`, `cases`, `investimento`, `vantagens`, `adesao`.
Implementação: [components/analytics/scroll-tracker.tsx](../components/analytics/scroll-tracker.tsx).

> O GA4 já tem o evento automático `scroll` (`percent_scrolled`, ex. 90). O `scroll_depth` é o nosso, mais granular (5 marcos).

---

## Funil de adesão (`funnel = "plano_adesao"`)

| Evento | Quando dispara | Parâmetros |
|--------|----------------|------------|
| `funnel_step` | ao entrar em cada etapa | `funnel`, `step` (1–5), `step_name` |
| `funnel_lookup` | após verificar o CNPJ | `funnel`, `found` (`"true"`/`"false"`) |
| `funnel_terms_read` | rolou os termos até o fim (habilita o aceite) | `funnel` |
| `funnel_terms_accept` | marcou/desmarcou o checkbox de aceite | `funnel`, `accepted` (`"true"`/`"false"`) |
| `funnel_submit` | confirmação da adesão | `funnel`, `status` |

**`step_name`:**

| `step` | `step_name` |
|--------|-------------|
| 1 | `email_cnpj` |
| 2 | `confirmar_vinculo` |
| 3 | `dados_agencia` |
| 4 | `termos` |
| 5 | `concluido` |

**`funnel_submit.status`:** `success` · `error` · `blocked_terms_not_read` · `blocked_terms_not_accepted`.
Implementação: [components/plano-de-jogo/plano-flow.tsx](../components/plano-de-jogo/plano-flow.tsx).

---

## Extrato & consultores

| Evento | Quando dispara | Parâmetros |
|--------|----------------|------------|
| `extrato_open` | abre o modal "Já faço parte do programa" (pedido de extrato) | — |
| `extrato_submit` | envia o pedido de extrato | `status` (`success`/`error`), `error` (código) |
| `consultants_open` | abre o modal de consultores | — |

Implementação: [participant-modal.tsx](../components/plano-de-jogo/participant-modal.tsx), [consultants-link.tsx](../components/plano-de-jogo/consultants-link.tsx).

---

## Formulários & leads

| Evento | Quando dispara | Parâmetros |
|--------|----------------|------------|
| `contact_form_submit` | envio do formulário de contato | `form_id` |
| `generate_lead` | captura de lead (modal de PDF) | `form_id` |
| `file_download` | abertura do PDF após o lead | `file_name`, `link_text` |

---

## Mídia & engajamento

| Evento | Quando dispara | Parâmetros |
|--------|----------------|------------|
| `video_start` | início de reprodução de vídeo | `video_id` |
| `carousel_navigate` | navegação em carrossel | `carousel_id`, `slide_index`, `direction` |

---

## Onde validar

- **GA4 → Realtime / DebugView / Admin → Events**: nomes dos eventos acima.
- **Aba Network (navegador):** requisições para `analytics.google.com/g/collect` (e `stats.g.doubleclick.net`). O nome do evento vai no **corpo** do POST em `en=` (ou na URL, quando GET), e os parâmetros em `ep.<param>` / `epn.<param>`.

## Notas de teste

- `funnel_terms_read`, `funnel_terms_accept`, `funnel_submit` e `extrato_submit` são instrumentados; em testes de fumaça não são disparados para evitar escrita/e-mail. Aparecem na primeira jornada real.
- O `ScrollTracker` está aplicado em `/para-agencias`; pode ser reutilizado em outras páginas passando `page` + `sections`.
