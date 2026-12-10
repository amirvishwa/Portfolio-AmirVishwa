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
  monogram: 'AV',
  role: 'Software Engineer',
  headlineProfession: 'Software Engineer // AI SaaS & Full-Stack',
  location: 'Rashidiya, Dubai, UAE',
  email: 'amirvishwa@gmail.com',
  phone: '+971 50 737 0584',
  resumeUrl: '/Sahaya_Amir_Vishwa_Resume.pdf',
  resumeFileName: 'Sahaya_Amir_Vishwa_Resume.pdf',
  summary:
    "Software Engineer based in Rashidiya, Dubai, on a UAE Visit Visa and available to join immediately. Builds production features for Sellofy.app, an AI-powered communication and CRM platform, using React, FastAPI and PostgreSQL, alongside RAG chatbots (Qdrant + OpenAI APIs), WhatsApp Business API workflows, AWS SES email delivery, and production web deployments.",
  aboutNarrative: [
    "Based in Rashidiya, Dubai, UAE, I build production features for AI-powered SaaS communication platforms and multi-tenant web applications using React.js, Vite, Tailwind CSS, Python, FastAPI, and PostgreSQL.",
    "At Techjedi Software Company, I engineered a Retrieval-Augmented Generation (RAG) chatbot pipeline using document chunking, embeddings, and semantic retrieval with Qdrant and OpenAI APIs for grounded WhatsApp Business API automated replies, integrated AWS SES email marketing with user-configured API keys, built Contacts/CRM CRUD APIs, accelerated delivery with Claude Code and Cursor, and deployed responsive, SEO-ready client websites including hosting, SSL, and DNS.",
  ],
  additionalInfo: {
    nationality: 'Indian',
    languages: 'English, Tamil',
    visa: 'UAE Visit Visa',
    availability: 'Available to Join Immediately',
  },
  socials: [
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/sahaya-amir-vishwa',
      url: 'https://linkedin.com/in/sahaya-amir-vishwa',
    },
    {
      label: 'GitHub',
      handle: 'github.com/amirvishwa',
      url: 'https://github.com/amirvishwa',
    },
  ],
};
