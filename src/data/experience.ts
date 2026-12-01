export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  responsibilities: string[];
  technologies: string[];
}

export const experienceData: ExperienceEntry[] = [
  {
    id: 'techjedi-software-company',
    role: 'Associate Software Developer (Full Stack)',
    company: 'Techjedi Software Company',
    period: 'Aug 2025 – November 2026',
    location: 'Chennai, India',
    responsibilities: [
      'Build and maintain full stack features for SaaS products using React.js, Vite, Tailwind CSS on the frontend and Python/FastAPI on the backend.',
      'Developed the RAG-based chatbot for automated customer replies using OpenAI GPT-4o and the Qdrant vector database, covering embeddings, retrieval, and answer generation.',
      'Designed and integrated REST APIs between the React frontend and FastAPI services so chatbot responses and application data reach users reliably.',
      'Built CRUD modules backed by PostgreSQL for internal applications, including CRM and task management screens.',
      'Tested APIs with Swagger and Postman, resolved integration bugs, and collaborated through Git/GitHub workflows.',
      'Deployed and maintained production client websites, including hosting, SSL, and DNS configuration.',
    ],
    technologies: [
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Python',
      'FastAPI',
      'OpenAI GPT-4o',
      'Qdrant',
      'PostgreSQL',
      'REST APIs',
      'Swagger',
      'Postman',
      'Git/GitHub',
    ],
  },
];
