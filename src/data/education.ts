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
    degree: 'Bachelor of Engineering (B.E.), Computer Science',
    institution: 'DMI Engineering College',
    year: '2025',
    score: '75%',
    location: 'Kanyakumari, India',
  },
];
