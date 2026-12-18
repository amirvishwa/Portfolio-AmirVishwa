export interface SkillGroup {
  index: string;
  category: string;
  descriptor: string;
  items: string[];
}

export const skillsData: SkillGroup[] = [
  {
    index: '01',
    category: 'Frontend',
    descriptor:
      'Responsive UI design and customer-facing frontend development with React, JavaScript, Vite, and Tailwind CSS.',
    items: [
      'React',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'HTML5',
      'CSS3',
      'Responsive UI Design',
      'Web Development',
      'SEO Basics',
    ],
  },
  {
    index: '02',
    category: 'Backend',
    descriptor:
      'FastAPI REST APIs, PostgreSQL, MySQL, SQL, Redis, and contributed Python microservices.',
    items: [
      'Python',
      'FastAPI',
      'REST APIs',
      'PostgreSQL',
      'MySQL',
      'SQL',
      'Redis',
      'Microservices (contributed)',
    ],
  },
  {
    index: '03',
    category: 'AI & Integrations',
    descriptor:
      'RAG retrieval pipelines, WhatsApp Business API automation, AWS SES email marketing, AWS S3 media handling, and Razorpay integration.',
    items: [
      'RAG',
      'Qdrant',
      'OpenAI APIs',
      'WhatsApp Business API',
      'AWS SES Email Marketing',
      'AWS S3 Frontend Media/File Handling',
      'Razorpay Payment Integration',
    ],
  },
  {
    index: '04',
    category: 'Tools & Deployment',
    descriptor:
      'Version control, API verification, AI-assisted development tools, and production hosting, SSL, DNS, and cloud release.',
    items: [
      'Git',
      'GitHub',
      'Railway',
      'Firebase Deployment',
      'Swagger',
      'Postman',
      'Hosting',
      'SSL',
      'DNS',
      'Cursor',
      'Claude Code',
    ],
  },
];
