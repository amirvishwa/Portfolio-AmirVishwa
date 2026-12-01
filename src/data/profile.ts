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
  role: 'Associate Software Developer',
  headlineProfession: 'Software Engineer / Web Developer',
  location: 'Rashidiya, Dubai, UAE',
  email: 'amirvishwa@gmail.com',
  phone: '+971 50 737 0584',
  resumeUrl: '/Sahaya_Amir_Vishwa_Resume.pdf',
  resumeFileName: 'Sahaya_Amir_Vishwa_Resume.pdf',
  summary:
    'Associate Software Developer with experience building and maintaining production SaaS products using React.js, Python, FastAPI, and PostgreSQL. Delivered a RAG (Retrieval-Augmented Generation) chatbot with OpenAI GPT-4o and Qdrant for a live WhatsApp AI automation platform, and shipped production-deployed client websites.',
  aboutNarrative: [
    'Based in Rashidiya, Dubai, UAE, I build full-stack web applications and production SaaS interfaces anchored by React.js, Vite, Tailwind CSS, Python, FastAPI, and PostgreSQL.',
    'At Techjedi Software Company, I engineered a Retrieval-Augmented Generation (RAG) chatbot pipeline using OpenAI GPT-4o and the Qdrant vector database for Sellofy.app, built PostgreSQL-backed CRUD modules for internal CRM and task management workflows, and shipped six responsive production client websites with full hosting, SSL, and DNS configuration.',
  ],
  additionalInfo: {
    nationality: 'Indian',
    languages: 'Tamil, English',
    visa: 'UAE Visit Visa',
    availability: 'Immediate Joiner',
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
    {
      label: 'Email',
      handle: 'amirvishwa@gmail.com',
      url: 'mailto:amirvishwa@gmail.com',
    },
  ],
};
