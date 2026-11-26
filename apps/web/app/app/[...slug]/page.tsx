import { ModuleWorkspace } from "@/components/module-workspace";

const pages: Record<string, { title: string; description: string }> = {
  atendimentos: { title: "Atendimentos", description: "Inbox omnichannel, fila de conversas e contexto do contato." }, crm: { title: "CRM comercial", description: "Pipeline de oportunidades, próximas ações e histórico de conversão." }, agenda: { title: "Agenda inteligente", description: "Calendário, disponibilidade e confirmações sem conflito." }, pacientes: { title: "Pacientes", description: "Cadastro operacional e histórico de relacionamento." }, "follow-up": { title: "Follow-up", description: "Acompanhe retornos no tempo certo, com autorização e contexto." }, ia: { title: "Central de IA", description: "Configure o modo de operação, limites e regras de transferência." }, conhecimento: { title: "Base de conhecimento", description: "Documentos aprovados, versões e referências por página." }, scripts: { title: "Scripts inteligentes", description: "Biblioteca editável de scripts com variáveis e aprovação." }, auditoria: { title: "Auditoria de atendimento", description: "Critérios de qualidade, evidências e evolução da equipe." }, academia: { title: "Academia", description: "Conteúdos, exercícios e progresso de aprendizagem." }, relatorios: { title: "Relatórios", description: "Leituras operacionais, comerciais e de qualidade." }, equipe: { title: "Equipe", description: "Membros, papéis e convites com acesso por tenant." }, integracoes: { title: "Integrações", description: "WhatsApp oficial, Google Calendar e cobrança Asaas." }, assinatura: { title: "Minha assinatura", description: "Plano, limites e status financeiro da clínica." }, configuracoes: { title: "Configurações", description: "Preferências da clínica, IA, notificações e segurança." }, };

export default async function ModulePage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const key = slug.join("/");
  if (!pages[key]) return <ModuleWorkspace moduleKey="atendimentos" />;
  return <ModuleWorkspace moduleKey={key} />;
}

