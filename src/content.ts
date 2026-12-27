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
  resumeUrl?: string;
  resumeFileName?: string;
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
  imageName: string;
  imageAlt: string;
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
  certificateUrl?: string;
}

export interface SiteUiCopy {
  themeToggleToLight: string;
  themeToggleToDark: string;
  motionPauseLabel: string;
  motionResumeLabel: string;
  backHomeLink: string;
  closeLabel: string;
  backToTopLabel: string;
}

export interface HeroCopy {
  dockAriaLabel: string;
  navHero: string;
  navStory: string;
  navEmail: string;
  viewProjects: string;
  downloadResume: string;
  bannerImageName: string;
  bannerImageAlt: string;
  profileImageName: string;
  profileImageAlt: string;
  storyHeading: string;
}

export interface StoryCopy {
  sectionAriaLabel: string;
  skipStory: string;
  fefoLabel: string;
  illustrativeLabel: string;
  openRepository: string;
  noLinkLabel: string;
  fallbackNote: string;
  openingTitle: string;
  openingLine: string;
  chaosTitle: string;
  chaosLine: string;
  gateTitle: string;
  gateLine: string;
  pharmacyTitle: string;
  pharmacyLine: string;
  insightTitle: string;
  insightLine: string;
  collapseTitle: string;
  collapseLine: string;
  deliveryTitle: string;
  deliverySubline: string;
  viewProjects: string;
  contactMe: string;
  progressRailAriaLabel: string;
  railChaos: string;
  railGate: string;
  railPharmacy: string;
  railInsight: string;
  railCollapse: string;
  arrivalTitle: string;
  cleaningTitle: string;
}

export interface SectionsCopy {
  navAbout: string;
  navProjects: string;
  navContact: string;
  aboutHeading: string;
  educationHeading: string;
  coursesHeading: string;
  coursesHint: string;
  viewCertificate: string;
  skillsHeading: string;
  skillsLead: string;
  skillsOrbitHint: string;
  usedInLabel: string;
  marqueeAriaLabel: string;
  projectsHeading: string;
  projectsLead: string;
  viewDetails: string;
  openRepository: string;
  noLinkNote: string;
}

export interface ContactCopy {
  heading: string;
  lead: string;
  openEnvelopeLabel: string;
  closeEnvelopeLabel: string;
  copyEmailLabel: string;
  copiedLabel: string;
  emailLabel: string;
}

export interface NotFoundCopy {
  code: string;
  title: string;
  description: string;
}

export interface SiteContent {
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  education: EducationItem[];
  courses: CourseItem[];
  ui: SiteUiCopy;
  hero: HeroCopy;
  story: StoryCopy;
  sections: SectionsCopy;
  contact: ContactCopy;
  notFound: NotFoundCopy;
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
      imageName: 'sales-pipeline.png',
      imageAlt:
        'Illustration of a CSV file validated with a check mark and loaded into an SQLite database',
    },
    {
      title: 'Mullai Medicals Database Management System',
      stack: ['Python', 'SQLite', 'SQL', 'Pytest', 'GitHub Actions'],
      description:
        'Database for a multi-store medical business: suppliers, medicines, inventory, billing, Schedule H1 records. First-expiry-first-out billing, expiry and prescription validation, views, triggers, reports, automated tests.',
      imageName: 'mullai-medicals.png',
      imageAlt:
        'Illustration of a medicine bottle, capsules, and an expiry calendar highlighting the earliest expiry date',
      link: 'https://github.com/raksheethKJ/jrba-db-412623243033',
    },
    {
      title: 'Sales Analysis',
      stack: ['Microsoft Excel'],
      description:
        'Cleaned and analysed sales order data, presented in summary tables and charts.',
      imageName: 'sales-analysis.png',
      imageAlt:
        'Illustration of a shopping basket with a receipt beside a Sales bar chart panel',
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
    motionPauseLabel: 'Pause motion',
    motionResumeLabel: 'Resume motion',
    backHomeLink: 'Back to home',
    closeLabel: 'Close',
    backToTopLabel: 'Back to top',
  },
  hero: {
    dockAriaLabel: 'Section navigation',
    navHero: 'Top',
    navStory: 'Story',
    navEmail: 'Email',
    viewProjects: 'View projects',
    downloadResume: 'Download resume',
    bannerImageName: 'banner.webp',
    bannerImageAlt: 'Abstract glossy wave shapes framing the right side of the hero banner',
    profileImageName: 'profile.webp',
    profileImageAlt: 'Portrait of K J Raksheeth',
    storyHeading: 'Overview',
  },
  story: {
    sectionAriaLabel: 'Scroll story: from raw data to delivery',
    skipStory: 'Skip story',
    fefoLabel: 'first-expiry-first-out',
    illustrativeLabel: 'illustrative',
    openRepository: 'Open repository',
    noLinkLabel: 'No repository link',
    fallbackNote: 'Static view of the five-stage story.',
    openingTitle: 'Every record has a journey.',
    openingLine: 'Follow one entry through cleaning, storage, and analysis.',
    chaosTitle: 'Chaos',
    chaosLine: 'Invalid and duplicate sales rows arrive unsorted.',
    gateTitle: 'Sales Data Pipeline',
    gateLine: 'Validates CSV rows, drops duplicates, and loads clean records into SQLite.',
    pharmacyTitle: 'Mullai Medicals DBMS',
    pharmacyLine: 'First-expiry-first-out billing, expiry validation, views, and triggers in SQLite.',
    insightTitle: 'Sales Analysis',
    insightLine: 'Cleaned sales order data arranged into summary tables and charts.',
    collapseTitle: 'Collapse',
    collapseLine: 'Every check folds back into one reliable record.',
    deliveryTitle: 'Delivery',
    deliverySubline: 'Artificial Intelligence and Data Science undergraduate',
    viewProjects: 'View projects',
    contactMe: 'Contact me',
    progressRailAriaLabel: 'Story scenes',
    railChaos: 'Chaos',
    railGate: 'Gate',
    railPharmacy: 'Pharmacy',
    railInsight: 'Insight',
    railCollapse: 'Collapse',
    arrivalTitle: 'Arrival',
    cleaningTitle: 'Cleaning',
  },
  sections: {
    navAbout: 'About',
    navProjects: 'Projects',
    navContact: 'Contact',
    aboutHeading: 'About',
    educationHeading: 'Education',
    coursesHeading: 'Courses',
    coursesHint: 'Hover or tap the deck to fan out the certificates.',
    viewCertificate: 'View certificate',
    skillsHeading: 'Skills',
    skillsLead:
      'Tools grouped by focus. Select a group to inspect its items and the projects that used them where listed.',
    skillsOrbitHint: 'Drag horizontally to rotate the board, or select any category.',
    usedInLabel: 'Used in',
    marqueeAriaLabel: 'Tools and technologies marquee',
    projectsHeading: 'Projects',
    projectsLead: 'Three stacked builds. Open any panel to inspect details and repository links.',
    viewDetails: 'View details',
    openRepository: 'Open on GitHub',
    noLinkNote: 'No repository link listed yet.',
  },
  contact: {
    heading: 'Contact',
    lead: 'Open the envelope to reach me directly via email, LinkedIn, or GitHub.',
    openEnvelopeLabel: 'Open contact envelope',
    closeEnvelopeLabel: 'Fold envelope',
    copyEmailLabel: 'Copy',
    copiedLabel: 'Copied',
    emailLabel: 'Email',
  },
  notFound: {
    code: '404',
    title: 'Page not found',
    description: 'That route does not exist on this portfolio.',
  },
};
