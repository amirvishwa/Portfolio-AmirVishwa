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
    role: 'Associate Software Engineer',
    company: 'Techjedi Software Company',
    period: 'Aug 2025 - Nov 2026',
    location: 'Chennai, India',
    responsibilities: [
      'UI Design & Frontend — Sellofy.app: Mainly responsible for designing and developing responsive interfaces for chatbot management, contact lists, messaging and CRM workflows, integrating AWS S3 with the frontend for media/file handling.',
      'Backend — Email & CRM: Built email marketing features using AWS SES and developed Contacts / CRM integration, working with REST APIs and PostgreSQL and verifying endpoints in Swagger and Postman; worked with Redis and on Razorpay payment integration.',
      'AI, Microservices & Deployment (contributed): Contributed to the RAG chatbot (Qdrant, OpenAI APIs, chunking, embeddings, semantic retrieval), WhatsApp Business API automated replies, Python/FastAPI microservices and Railway/Firebase deployment, with production error fixing.',
      'Web Development — Techjedi: Designed and developed responsive business websites and event websites from client requirements, with SEO basics, hosting, SSL/DNS, deployment and error fixing (Git/GitHub, Cursor, Claude Code).',
    ],
    technologies: [
      'React',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'Python',
      'FastAPI',
      'REST APIs',
      'PostgreSQL',
      'Redis',
      'Qdrant',
      'OpenAI APIs',
      'WhatsApp Business API',
      'AWS SES',
      'AWS S3',
      'Razorpay',
      'Railway',
      'Firebase Deployment',
      'Swagger',
      'Postman',
      'Git/GitHub',
      'Cursor',
      'Claude Code',
    ],
  },
];
