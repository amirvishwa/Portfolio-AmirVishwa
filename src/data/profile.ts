export interface SocialProfile {
  label: string;
  handle: string;
  url: string;
}

export interface ProfileData {
  name: string;
  shortName: string;
  monogram: string;
  role: string;
  headlineProfession: string;
  location: string;
  email: string;
  phone: string;
  resumeUrl: string;
  resumeFileName: string;
  summary: string;
  aboutNarrative: string[];
  additionalInfo: {
    nationality: string;
    languages: string;
    visa: string;
    availability: string;
  };
  socials: SocialProfile[];
}

export const profileData: ProfileData = {
  name: 'Sahaya Amir Vishwa',
  shortName: 'Amir Vishwa',
  monogram: 'SAV',
  role: 'Software Engineer',
  headlineProfession: 'Software Engineer',
  location: 'Rashidiya, Dubai, UAE',
  email: 'amirvishwa@gmail.com',
  phone: '+971 50 737 0584',
  resumeUrl: '/assets/Sahaya%20Amir%20Vishwa%20-%20Software%20Engineer.pdf',
  resumeFileName: 'Sahaya Amir Vishwa - Software Engineer.pdf',
  summary:
    'Software Engineer with production experience building customer-facing web applications and AI-enabled SaaS features. Specialised in UI design and frontend development with React and JavaScript, with backend development experience in email marketing and CRM integration using FastAPI and PostgreSQL. Contributed to RAG chatbot, WhatsApp automation and deployment workflows, and delivered responsive business and event websites from client requirements through to live release.',
  aboutNarrative: [
    'Software Engineer based in Rashidiya, Dubai, UAE (UAE Visit Visa — Immediate Joiner), with production experience building customer-facing web applications and AI-enabled SaaS features.',
    'Specialised in UI design and frontend development with React and JavaScript, with backend development experience in AWS SES email marketing and Contacts / CRM integration using FastAPI and PostgreSQL, alongside contributions to RAG chatbot (Qdrant, OpenAI APIs), WhatsApp Business API automation, microservices, Razorpay payment integration, AWS S3 media/file handling, and Railway/Firebase deployment workflows.',
    'Also designed, developed, and delivered responsive business and event websites from client requirements through to live release with SEO basics, hosting, SSL, and DNS setup.',
  ],
  additionalInfo: {
    nationality: 'Indian',
    languages: 'English, Tamil',
    visa: 'UAE Visit Visa — Immediate Joiner',
    availability: 'Immediate Joiner',
  },
  socials: [
    {
      label: 'Portfolio',
      handle: 'portfolio-sahaya-amir-vishwa.vercel.app',
      url: 'https://portfolio-sahaya-amir-vishwa.vercel.app',
    },
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/sahaya-amir-vishwa',
      url: 'https://www.linkedin.com/in/sahaya-amir-vishwa',
    },
    {
      label: 'GitHub',
      handle: 'github.com/amirvishwa',
      url: 'https://github.com/amirvishwa',
    },
  ],
};
