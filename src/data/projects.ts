export interface VideoProject {
  title: string;
  description: string;
  image: string;
  url: string;
}

export interface EngineeringProject {
  title: string;
  problem: string;
  role: string;
  stack: string[];
  designDecision: string;
  /** Without one, the card shows the character from About. */
  image?: string;
  repoUrl: string;
  liveUrl: string;
}

export interface ProjectsData {
  engineering: EngineeringProject[];
  video: VideoProject[];
}

/** The AI tools behind the videos. No version numbers, because they change often. */
export const videoTools = [
  { step: 'Characters and scenes', tools: ['Gemini Nano Banana Pro', 'ChatGPT Images'] },
  { step: 'Video', tools: ['Google Veo', 'Dreamina Seedance', 'Kling AI'] },
  { step: 'Image and video prompts', tools: ['Claude Code'] },
];

export const projectsData: ProjectsData = {
  engineering: [
    {
      title: 'Portfolio',
      problem: 'Recruiters and hiring managers need a quick way to see my experience, skills and projects on any screen.',
      role: 'Sole developer. I handled the design, code, tests and deployment.',
      stack: ['Next.js', 'React', 'TypeScript', 'CSS Modules', 'Vitest'],
      designDecision: 'Visitors can change the accent color, so most colors are built from one hue value. An automated test checks that the main text colors meet the WCAG AA contrast ratio at every hue, in both light and dark themes.',
      repoUrl: 'https://github.com/sriramv1-dev/portfolio-next',
      liveUrl: 'https://sriram-voonna-portfolio.vercel.app',
    },
    {
      title: 'Nostalgia Cricket Card',
      problem: 'The Big Babol Pocket Cricket cards of the 1990s were physical collectibles. This app brings the idea to the web with player cards and a card builder.',
      role: 'Sole developer. I handled the design, code, database and deployment.',
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Supabase (PostgreSQL)'],
      designDecision: 'Each character pose is split into image layers, such as cap, gloves and bat. CSS masks and blending recolor each layer in the browser, so one set of artwork works for every country.',
      image: '/projects/nostalgia.png',
      repoUrl: 'https://github.com/sriramv1-dev/nostalgia-cricket-card',
      liveUrl: 'https://nostalgia-cricket-card.vercel.app/card-builder',
    },
  ],
  video: [
    {
      title: 'Time Traveller',
      description: 'An otherworldly exploration of village designs inspired by cosmic themes and interstellar aesthetics.',
      image: 'https://i.ytimg.com/vi/kjeOnYc_gho/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/kjeOnYc_gho',
    },

    {
      title: 'Miniature Worlds',
      description: 'Visualizing a highly advanced, sustainable community in a miniature format, focusing on innovation and design.',
      image: 'https://i.ytimg.com/vi/JLkJ9QNz1G4/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/JLkJ9QNz1G4',
    },
    {
      title: 'Tiny Creatures Big Stories',
      description: 'A whimsical showcase of fantasy-themed miniature villages, highlighting creative architecture and characterful designs.',
      image: 'https://i.ytimg.com/vi/R3bXe1gnBYE/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/R3bXe1gnBYE',
    },    
    {
      title: 'Its for our good',
      description: 'A look at futuristic urban designs where nature and architecture blend seamlessly in a miniature scale.',
      image: 'https://i.ytimg.com/vi/u8wMwz1ig-Y/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/u8wMwz1ig-Y',
    },

    {
      title: 'Enchanted Forest',
      description: 'Exploring mystical and enchanted landscapes through high-fidelity visual renders and artistic community designs.',
      image: 'https://i.ytimg.com/vi/WmYzJuL5oEo/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/WmYzJuL5oEo',
    }, 
    {
      title: 'Story Near a Hut',
      description: 'A visual journey through intricately designed miniature worlds, focusing on detail and creative community concepts.',
      image: 'https://i.ytimg.com/vi/M_UYYLWYiOI/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/M_UYYLWYiOI',
    },
    {
      title: 'The Story of Seven Fish',
      description: 'A Pixar-style animated retelling of the classic Telugu folk tale "Edu Chepala Katha". Highlighting vibrant colors and storytelling.',
      image: 'https://i.ytimg.com/vi/tIdYzOwS7lg/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/tIdYzOwS7lg',
    },
    {
      title: 'Vegetable Village',
      description: 'A creative exploration into the world of miniature vegetable villages. A visual journey showcasing unique designs and community concepts.',
      image: 'https://i.ytimg.com/vi/Ci0_9vzuHjs/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/Ci0_9vzuHjs?si=GJ52A6lCRU0MT-xP',
    },
  ],
};
