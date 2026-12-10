export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  year: string;
  score: string;
  location: string;
}

export const educationData: EducationEntry[] = [
  {
    id: 'dmi-engineering-college',
    degree: 'Bachelor of Engineering (B.E.) in Computer Science',
    institution: 'DMI Engineering College',
    year: '2021 – 2025',
    score: '75%',
    location: 'Kanyakumari, India',
  },
];
