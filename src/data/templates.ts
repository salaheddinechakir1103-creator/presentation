import { PresentationOptions } from '../types';

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  iconName: string;
  options: PresentationOptions;
}

export const PRESENTATION_TEMPLATES: PromptTemplate[] = [
  {
    id: 'ai-startup-pitch',
    title: 'AI Startup Pitch Deck',
    description: '10 slides covering problem, solution, market size, business model, and financial projections.',
    category: 'Startup & Business',
    iconName: 'Rocket',
    options: {
      topic: 'AI-Powered Automated Customer Support Platform',
      additionalDetails: 'Focus on 70% cost reduction, 24/7 autonomous resolution, $12B TAM, and seed funding request of $2M.',
      slideCount: 10,
      targetAudience: 'Venture Capital Investors & Angel Funds',
      tone: 'Startup Pitch',
      language: 'English',
      themeId: 'canva-purple'
    }
  },
  {
    id: 'digital-marketing-q3',
    title: 'Q3 Digital Marketing Strategy',
    description: 'Actionable marketing roadmap, KPIs, multi-channel strategy, and budget allocation.',
    category: 'Marketing',
    iconName: 'TrendingUp',
    options: {
      topic: 'Q3 Omnichannel Growth & Marketing Strategy',
      additionalDetails: 'Include social media campaigns, SEO organic growth, influencer partnerships, and conversion rate optimization.',
      slideCount: 8,
      targetAudience: 'Marketing Team & Executive Leadership',
      tone: 'Professional',
      language: 'English',
      themeId: 'modern-dark'
    }
  },
  {
    id: 'climate-sustainability',
    title: 'Sustainable Energy Future 2030',
    description: 'Educational presentation on renewable energy, carbon neutrality, and green tech innovations.',
    category: 'Education & Science',
    iconName: 'Leaf',
    options: {
      topic: 'The Roadmap to Net-Zero Carbon Emissions by 2030',
      additionalDetails: 'Cover solar, wind, battery storage technology, smart grids, and policy recommendations.',
      slideCount: 7,
      targetAudience: 'Students, Researchers, Policy Makers',
      tone: 'Educational',
      language: 'English',
      themeId: 'emerald-clean'
    }
  },
  {
    id: 'morocco-tech-hub',
    title: 'Morocco Tech & E-Commerce Growth',
    description: 'Presentation in Darija / French / English on startup ecosystem growth in Morocco.',
    category: 'Regional Business',
    iconName: 'Globe',
    options: {
      topic: 'E-commerce and Fintech Expansion in Morocco & North Africa',
      additionalDetails: 'Highlight local mobile payment adoption, logistics solutions, youth demographics, and investment opportunities.',
      slideCount: 8,
      targetAudience: 'Regional Entrepreneurs & Investors',
      tone: 'Creative & Modern',
      language: 'French',
      themeId: 'minimal-swiss'
    }
  },
  {
    id: 'intro-machine-learning',
    title: 'Introduction to Machine Learning',
    description: 'Clear, engaging breakdown of supervised, unsupervised, and deep learning concepts.',
    category: 'Technology',
    iconName: 'Cpu',
    options: {
      topic: 'Core Fundamentals of Artificial Intelligence and Machine Learning',
      additionalDetails: 'Explain algorithms, neural networks, real-world applications, and ethical AI considerations.',
      slideCount: 8,
      targetAudience: 'Engineers, Product Managers, Computer Science Students',
      tone: 'Tech & AI',
      language: 'English',
      themeId: 'cyberpunk-neon'
    }
  }
];
