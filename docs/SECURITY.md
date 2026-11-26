# Segurança e LGPD

- Service role, tokens Meta/Asaas e `ENCRYPTION_KEY` ficam apenas no servidor.
- RLS em todas as tabelas públicas criadas na fundação.
- Não usar `user_metadata` para autorização.
- Uploads futuros: MIME allowlist, limite de tamanho, antivírus, Storage privado e URLs assinadas.
- Logs não devem conter conteúdo clínico desnecessário, tokens ou dados de cartão.
- Consentimentos, finalidade, retenção, exportação e exclusão devem ser registrados por tenant.
- A plataforma não é prontuário eletrônico nem ferramenta de diagnóstico.
- Revisão jurídica e profissional é pendência antes de produção.

