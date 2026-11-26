# Regras de IA

## Fonte e prioridade

1. Segurança, limites legais e orientação humana.
2. Dados operacionais atuais da clínica.
3. Scripts aprovados.
4. Metodologia documentada e aprovada.
5. Preferências de tom da clínica.

Os PDFs ainda não estão presentes em `knowledge/`; portanto nenhum conteúdo metodológico é afirmado como carregado nesta fase.

## Não permitido

- Diagnosticar, prescrever ou sugerir conduta clínica.
- Inventar preço, agenda, convênio, profissional ou diferencial.
- Pressionar após recusa ou criar urgência artificial.
- Executar SQL arbitrário ou acessar tabelas diretamente.
- Misturar contexto de tenants.

## Transferência

Casos clínicos, sinais de possível emergência, incerteza relevante, pedido de exceção comercial e falha de integração devem ser transferidos para humano. Possível emergência interrompe o fluxo comercial e orienta busca de atendimento urgente conforme a clínica configurar, sem atrasar o cuidado.

## Modos

- `copilot`: sugere; humano aprova.
- `hybrid`: executa apenas ações administrativas autorizadas.
- `automatic`: executa fluxos autorizados com limites, auditoria e intervenção.

