export interface SkillGroup {
  index: string;
  category: string;
  descriptor: string;
  items: string[];
}

export const skillsData: SkillGroup[] = [
  {
    index: '01',
    category: 'AI & Integrations',
    descriptor:
      'Retrieval-Augmented Generation pipelines, vector storage, LLM semantic retrieval, and messaging/email APIs.',
    items: ['RAG', 'Qdrant', 'OpenAI APIs', 'WhatsApp Business API', 'AWS SES'],
  },
  {
    index: '02',
    category: 'Backend',
    descriptor:
      'High-performance Python API services, multi-tenant CRM CRUD workflows, and PostgreSQL state management.',
    items: ['Python', 'FastAPI', 'PostgreSQL'],
  },
  {
    index: '03',
    category: 'Frontend',
    descriptor:
      'Responsive, SEO-ready React interfaces, reusable component architecture, and fast Vite builds.',
    items: ['React', 'JavaScript', 'Tailwind CSS', 'Vite'],
  },
  {
    index: '04',
    category: 'AI-Assisted Development',
    descriptor:
      'Modern AI-accelerated engineering workflows used to ship and verify production SaaS features rapidly.',
    items: ['Claude Code', 'Cursor'],
  },
  {
    index: '05',
    category: 'Tools & Deployment',
    descriptor:
      'Version control, API specification & testing, and end-to-end production hosting infrastructure.',
    items: ['Git/GitHub', 'Swagger', 'Postman', 'Hosting', 'SSL', 'DNS'],
  },
];
