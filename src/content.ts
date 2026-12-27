export type SocialPlatform = 'linkedin' | 'github';

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  headline: string;
  summary: string;
  email: string;
  links: SocialLink[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Project {
  title: string;
  stack: string[];
  description: string;
  link?: string;
}

export interface EducationItem {
  qualification: string;
  institution: string;
  status?: string;
  score: string;
}

export interface CourseItem {
  title: string;
}

export interface SiteUiCopy {
  themeToggleToLight: string;
  themeToggleToDark: string;
  setupPreviewImageName: string;
  setupPreviewImageAlt: string;
  setupPreviewImageNote: string;
}

export interface SiteContent {
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  education: EducationItem[];
  courses: CourseItem[];
  ui: SiteUiCopy;
}

export const content: SiteContent = {
  profile: {
    name: 'K J Raksheeth',
    headline: 'Artificial Intelligence and Data Science undergraduate',
    summary:
      'Seeking an entry-level role in technology. Skilled in programming, databases and data analysis, with working knowledge of web development, machine learning basics and UI/UX design.',
    email: 'raksheeth07@gmail.com',
    links: [
      {
        platform: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/kj-raksheeth2310/',
      },
      {
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/raksheethKJ',
      },
    ],
  },
  skills: [
    {
      category: 'Programming',
      items: ['Python', 'Java', 'C', 'C++', 'SQL', 'JavaScript'],
    },
    {
      category: 'Python libraries',
      items: ['NumPy', 'pandas', 'scikit-learn', 'Tkinter', 'Pytest'],
    },
    {
      category: 'Databases',
      items: ['MySQL', 'SQLite', 'MongoDB'],
    },
    {
      category: 'Web',
      items: ['HTML5', 'CSS3', 'React', 'Node.js basics'],
    },
    {
      category: 'Data and ML',
      items: ['Power BI', 'Excel', 'data analysis', 'machine learning beginner'],
    },
    {
      category: 'Tools',
      items: ['Git', 'GitHub', 'GitHub Actions', 'Antigravity'],
    },
    {
      category: 'Design',
      items: ['UI/UX', 'Figma', 'Canva', 'Wix Studio'],
    },
  ],
  projects: [
    {
      title: 'Sales Data Pipeline',
      stack: ['Python', 'SQLite', 'Pytest', 'GitHub Actions'],
      description:
        'Command-line tool that validates sales CSV data, loads clean records into SQLite and reports top products by revenue. Handles invalid and duplicate records, uses parameterised SQL, has automated tests.',
    },
    {
      title: 'Mullai Medicals Database Management System',
      stack: ['Python', 'SQLite', 'SQL', 'Pytest', 'GitHub Actions'],
      description:
        'Database for a multi-store medical business: suppliers, medicines, inventory, billing, Schedule H1 records. First-expiry-first-out billing, expiry and prescription validation, views, triggers, reports, automated tests.',
      link: 'https://github.com/raksheethKJ/jrba-db-412623243033',
    },
    {
      title: 'Sales Analysis',
      stack: ['Microsoft Excel'],
      description:
        'Cleaned and analysed sales order data, presented in summary tables and charts.',
      link: 'https://github.com/raksheethKJ/Supermarket-Sales-Analysis',
    },
  ],
  education: [
    {
      qualification: 'B.E. Artificial Intelligence and Data Science',
      institution: 'Sri Venkateshwara College of Technology',
      status: 'currently pursuing',
      score: 'CGPA 7.94',
    },
    {
      qualification: 'Higher Secondary',
      institution: 'Sri Shudhathwaita Vaishnava Higher Secondary School',
      score: '74%',
    },
  ],
  courses: [
    { title: 'Python for Beginners' },
    { title: 'Data Science: Python for Data Analytics' },
    { title: 'Data Science using R Programming' },
    { title: 'UI/UX Designing using ChatGPT' },
  ],
  ui: {
    themeToggleToLight: 'Switch to light theme',
    themeToggleToDark: 'Switch to dark theme',
    setupPreviewImageName: 'sales-pipeline.png',
    setupPreviewImageAlt: 'Preview slot for Sales Data Pipeline project visual',
    setupPreviewImageNote: 'Image file missing in /public/images/',
  },
};
