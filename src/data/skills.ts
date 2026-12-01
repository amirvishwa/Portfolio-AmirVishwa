export interface SkillGroup {
  index: string;
  category: string;
  descriptor: string;
  items: string[];
}

export const skillsData: SkillGroup[] = [
  {
    index: '01',
    category: 'Programming Languages',
    descriptor: 'Core application, scripting, query, and semantic web markup languages.',
    items: ['Python', 'JavaScript (ES6+)', 'SQL', 'HTML5', 'CSS3'],
  },
  {
    index: '02',
    category: 'Frontend Development',
    descriptor: 'Component-driven responsive user interfaces and REST API client integration.',
    items: [
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Responsive Design',
      'Reusable Components',
      'REST API Integration',
    ],
  },
  {
    index: '03',
    category: 'Backend & AI / Data',
    descriptor: 'FastAPI services, vector retrieval pipelines, and LLM integration.',
    items: [
      'FastAPI',
      'RESTful APIs',
      'CRUD Operations',
      'API Authentication',
      'RAG Pipelines',
      'OpenAI GPT-4o',
      'Embeddings',
      'Qdrant (Vector Database)',
      'LLM Integration',
    ],
  },
  {
    index: '04',
    category: 'Databases',
    descriptor: 'Relational schema design, CRUD persistence, and structured querying.',
    items: ['PostgreSQL', 'MySQL'],
  },
  {
    index: '05',
    category: 'DevOps, Tools & Concepts',
    descriptor: 'Production deployment, API validation, cloud hosting, and architectural foundations.',
    items: [
      'Git',
      'GitHub',
      'Railway',
      'Hosting',
      'SSL',
      'DNS',
      'Swagger/OpenAPI',
      'Postman',
      'VS Code',
      'OOP',
      'SaaS Architecture',
      'Client–Server Architecture',
      'Debugging',
      'Agile Collaboration',
    ],
  },
];
