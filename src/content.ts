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
}

export interface SiteUiCopy {
  themeToggleToLight: string;
  themeToggleToDark: string;
  setupPreviewImageName: string;
  setupPreviewImageAlt: string;
  setupPreviewImageNote: string;
  openKitLink: string;
  backHomeLink: string;
  closeLabel: string;
}

export interface KitCopy {
  title: string;
  lead: string;
  dockAriaLabel: string;
  dockItems: {
    overview: string;
    kit: string;
    projects: string;
    contact: string;
  };
  materialsHeading: string;
  glassTitle: string;
  glassBody: string;
  glassCaption: string;
  warmShapeNote: string;
  neuHeading: string;
  neuNote: string;
  buttonsHeading: string;
  stateLabels: {
    defaultState: string;
    pressedState: string;
    disabledState: string;
    interactiveState: string;
  };
  primaryButtonLabel: string;
  quietButtonLabel: string;
  iconButtonLabel: string;
  magnetSparkLabel: string;
  themeHeading: string;
  themeNote: string;
  filterHeading: string;
  filterAriaLabel: string;
  filterDisabledLabel: string;
  inputHeading: string;
  inputLabel: string;
  inputPlaceholder: string;
  inputDisabledLabel: string;
  inputDisabledValue: string;
  sheetHeading: string;
  sheetNote: string;
  sheetTriggerFirst: string;
  sheetTriggerSecond: string;
  sheetFirstProjectIndex: number;
  sheetSecondProjectIndex: number;
  sheetLinkLabel: string;
  sheetNoLinkNote: string;
  imageHeading: string;
  radiiNote: string;
}

export interface HeroCopy {
  dockAriaLabel: string;
  navHero: string;
  navStory: string;
  navProjects: string;
  navEmail: string;
  viewProjects: string;
  downloadResume: string;
  bannerImageName: string;
  bannerImageAlt: string;
  profileImageName: string;
  profileImageAlt: string;
  storyHeading: string;
  projectsHeading: string;
}

export interface StoryCopy {
  sectionAriaLabel: string;
  skipStory: string;
  fefoLabel: string;
  illustrativeLabel: string;
  openRepository: string;
  noLinkLabel: string;
  fallbackNote: string;
  arrivalTitle: string;
  cleaningTitle: string;
  pharmacyTitle: string;
  insightTitle: string;
  deliveryTitle: string;
  deliverySubline: string;
}

export interface SectionsCopy {
  navAbout: string;
  navSkills: string;
  aboutHeading: string;
  educationHeading: string;
  coursesHeading: string;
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
  contactLine: string;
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
  kit: KitCopy;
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
      imageAlt: 'Preview slot for Sales Data Pipeline',
    },
    {
      title: 'Mullai Medicals Database Management System',
      stack: ['Python', 'SQLite', 'SQL', 'Pytest', 'GitHub Actions'],
      description:
        'Database for a multi-store medical business: suppliers, medicines, inventory, billing, Schedule H1 records. First-expiry-first-out billing, expiry and prescription validation, views, triggers, reports, automated tests.',
      imageName: 'mullai-medicals.png',
      imageAlt: 'Preview slot for Mullai Medicals Database Management System',
      link: 'https://github.com/raksheethKJ/jrba-db-412623243033',
    },
    {
      title: 'Sales Analysis',
      stack: ['Microsoft Excel'],
      description:
        'Cleaned and analysed sales order data, presented in summary tables and charts.',
      imageName: 'sales-analysis.png',
      imageAlt: 'Preview slot for Sales Analysis',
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
    openKitLink: 'Open /kit component showcase',
    backHomeLink: 'Back to home',
    closeLabel: 'Close',
  },
  hero: {
    dockAriaLabel: 'Section navigation',
    navHero: 'Top',
    navStory: 'Story',
    navProjects: 'Projects',
    navEmail: 'Email',
    viewProjects: 'View projects',
    downloadResume: 'Download resume',
    bannerImageName: 'banner.webp',
    bannerImageAlt: 'Opening scene backdrop banner',
    profileImageName: 'profile.webp',
    profileImageAlt: 'Portrait of K J Raksheeth',
    storyHeading: 'Overview',
    projectsHeading: 'Selected projects',
  },
  story: {
    sectionAriaLabel: 'Scroll story: from raw data to delivery',
    skipStory: 'Skip story',
    fefoLabel: 'first-expiry-first-out',
    illustrativeLabel: 'illustrative',
    openRepository: 'Open repository',
    noLinkLabel: 'No repository link',
    fallbackNote: 'Static view of the five-stage story.',
    arrivalTitle: 'Arrival',
    cleaningTitle: 'Cleaning',
    pharmacyTitle: 'Pharmacy',
    insightTitle: 'Insight',
    deliveryTitle: 'Delivery',
    deliverySubline: 'Artificial Intelligence and Data Science undergraduate',
  },
  sections: {
    navAbout: 'About',
    navSkills: 'Skills',
    aboutHeading: 'About',
    educationHeading: 'Education',
    coursesHeading: 'Courses',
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
    contactLine: 'Contact',
  },
  kit: {
    title: 'Visual system kit',
    lead: 'Temporary reference view showing glass floating chrome, neumorphic physical controls, theme states, and responsive navigation.',
    dockAriaLabel: 'Primary navigation',
    dockItems: {
      overview: 'Home',
      kit: 'Kit',
      projects: 'Projects',
      contact: 'Email',
    },
    materialsHeading: 'Glass surface',
    glassTitle: 'Floating caption layer',
    glassBody:
      'Reserved for chrome that floats above content: navigation dock, project detail sheet, and scene captions. Uses a static 20px backdrop blur with a solid fallback.',
    glassCaption: 'Static blur · 1px inner edge',
    warmShapeNote:
      'Warm accent shape — reserved for the travelling data record and large shapes, never small text on light.',
    neuHeading: 'Neumorphic controls',
    neuNote:
      'Paired soft shadows press inward on :active. Visible borders and accent fills keep contrast WCAG AA without relying on shadow alone.',
    buttonsHeading: 'Buttons',
    stateLabels: {
      defaultState: 'Default',
      pressedState: 'Pressed',
      disabledState: 'Disabled',
      interactiveState: 'Magnet + ClickSpark',
    },
    primaryButtonLabel: 'View project',
    quietButtonLabel: 'Inspect details',
    iconButtonLabel: 'Add item',
    magnetSparkLabel: 'Try press',
    themeHeading: 'Theme toggle',
    themeNote: 'Sun sets into moon using transform and opacity only.',
    filterHeading: 'Filter switch',
    filterAriaLabel: 'Filter skill group',
    filterDisabledLabel: 'Unavailable',
    inputHeading: 'Input (14px radius)',
    inputLabel: 'Filter skills by name',
    inputPlaceholder: 'Type a skill or tool',
    inputDisabledLabel: 'Read-only field',
    inputDisabledValue: 'SQLite',
    sheetHeading: 'Origin-expanding sheet',
    sheetNote:
      'Click either trigger to watch the 28px glass sheet expand from that control and collapse back into it. Focus is trapped; Escape or backdrop click closes it.',
    sheetTriggerFirst: 'Inspect Sales Data Pipeline',
    sheetTriggerSecond: 'Inspect Mullai Medicals DBMS',
    sheetFirstProjectIndex: 0,
    sheetSecondProjectIndex: 1,
    sheetLinkLabel: 'Open repository',
    sheetNoLinkNote: 'No repository link provided yet.',
    imageHeading: 'SmartImage placeholder',
    radiiNote: 'Radii: 999px controls · 28px sheets · 14px inputs',
  },
};
