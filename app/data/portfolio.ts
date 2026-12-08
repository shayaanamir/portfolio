/**
 * Single source of truth for the portfolio's content.
 * Every billboard (Home, About, Projects, Experience, Contact) and the calling card read from here.
 */

/** A run of text in the About bio. Plain strings render as-is; highlights render as a filled chip. */
export type BioSegment = string | { highlight: string; tone: 'ink' | 'crimson' };

export interface SkillGroup {
    label: string;
    /** Single glyph shown in the tile's icon box. */
    icon: string;
    items: string[];
}

export interface Role {
    role: string;
    org: string;
    location?: string;
    start: string;
    /** Omit for a current role. */
    end?: string;
    points: string[];
}

export interface Screenshot {
    /** Path under /public, e.g. '/projects/repolens/1.png', or a full URL. */
    src: string;
    alt: string;
}

export type ProjectStatus = 'LIVE' | 'IN PROGRESS' | 'COMPLETED' | 'CASE STUDY';

export interface Project {
    id: string;
    /** White title chip. */
    title: string;
    /** Optional red chip after the title. */
    titleAccent?: string;
    subtitle: string;
    /** One or two sentences: this is what fits on the card. */
    brief: string;
    /** Bullet points shown in the project's modal. */
    details: string[];
    /** Shown in the modal's gallery. Leave empty for a placeholder frame. */
    screenshots: Screenshot[];
    tech: string[];
    status: ProjectStatus;
    year: string;
    start: string;
    end?: string;
    /** GitHub repository. The modal's GitHub button is hidden when omitted. */
    link?: string;
}

export interface Education {
    school: string;
    degree: string;
    score: string;
    location: string;
    start?: string;
    end: string;
}

export interface ContactChannel {
    kind: 'github' | 'linkedin' | 'email';
    label: string;
    href: string;
}

export interface PortfolioData {
    name: { first: string; last: string };
    greeting: string;
    title: string;
    location: string;
    about: {
        headline: string;
        bio: BioSegment[];
    };
    skills: SkillGroup[];
    experience: Role[];
    projects: Project[];
    education: Education[];
    contact: ContactChannel[];
    links: {
        github: string;
        linkedin: string;
        email: string;
        /** Served from /public. */
        resume: string;
    };
}

const links = {
    github: 'https://github.com/shayaanamir',
    linkedin: 'https://linkedin.com/in/shayaan-amir',
    email: 'shayaanamir010@gmail.com',
    resume: '/Shayaan_Amir_Resume.pdf',
};

export const PORTFOLIO_DATA: PortfolioData = {
    name: { first: 'Shayaan', last: 'Amir' },
    greeting: "Hello, I'm",
    title: 'Full Stack Developer',
    location: 'Mumbai, India',

    about: {
        headline: 'I build full-stack apps, from the API to the interface.',
        bio: [
            'Computer Engineering student at KJ Somaiya College of Engineering (CGPA 9.47), working across ',
            { highlight: 'React / Next.js', tone: 'ink' },
            ' frontends, ',
            { highlight: 'FastAPI', tone: 'crimson' },
            ' backends, and AI-powered code search with embeddings and retrieval-augmented generation.',
        ],
    },

    skills: [
        { label: 'Languages', icon: '</>', items: ['Java', 'Python', 'C', 'JavaScript', 'TypeScript', 'SQL'] },
        { label: 'Frontend', icon: '△', items: ['React.js', 'Next.js', 'React Flow', 'Tailwind CSS', 'shadcn/ui', 'Monaco Editor'] },
        { label: 'Backend', icon: '⬡', items: ['FastAPI', 'Node.js', 'Express.js', 'REST APIs', 'SQLAlchemy (Async)', 'Pydantic'] },
        { label: 'Databases & Search', icon: '◎', items: ['PostgreSQL', 'MongoDB', 'Qdrant', 'Vector Search', 'Semantic Search'] },
        { label: 'AI & Code Analysis', icon: '✦', items: ['Gemini API', 'Tree-sitter', 'Code Parsing', 'Embeddings', 'RAG'] },
        { label: 'Tools', icon: '∿', items: ['Git', 'GitHub', 'Linux', 'Docker', 'Docker Compose', 'Maven', 'Postman', 'Selenium', 'Alembic'] },
    ],

    experience: [
        {
            role: 'Software Developer Intern',
            org: 'Robonito',
            start: 'May 2025',
            end: 'Sept 2025',
            points: [
                'Built and maintained the admin dashboard frontend in React.js, with 10+ reusable components for user management, resource metrics, and company management',
                'Designed UI flows for an upcoming API vulnerability scanner, turning product requirements into wireframes and working interfaces',
                "Built a proof-of-concept converter that migrates Selenium automation scripts into Robonito's internal test case format",
                'Worked with backend and QA teams to integrate frontend components with existing automation pipelines',
            ],
        },
    ],

    projects: [
        {
            id: 'repolens',
            title: 'Repo',
            titleAccent: 'Lens',
            subtitle: 'AI GitHub Repo Analysis',
            brief: 'Analyzes public GitHub repos with a Tree-sitter parsing pipeline, dependency graphs, semantic search, and AI chat grounded in file and line citations.',
            details: [
                'Full-stack platform built with Next.js, TypeScript, and FastAPI that analyzes public GitHub repositories, with code exploration, semantic search, and AI-assisted understanding.',
                'Tree-sitter static analysis pipeline that extracts code symbols, resolves imports, and builds file-level dependency graphs.',
                'Background indexing pipeline with ordered jobs for cloning, parsing, embedding, and summarization, with retry and recovery.',
                'PostgreSQL and Qdrant store repository metadata, parsed code, and vector embeddings, powering semantic code search and retrieval-grounded AI chat with file and line citations.',
            ],
            screenshots: [
                { src: 'https://raw.githubusercontent.com/shayaanamir/repo-lens/main/docs/dashboard.png', alt: 'RepoLens dashboard' },
                { src: 'https://raw.githubusercontent.com/shayaanamir/repo-lens/main/docs/graph.png', alt: 'RepoLens file dependency graph' },
                { src: 'https://raw.githubusercontent.com/shayaanamir/repo-lens/main/docs/chat.png', alt: 'RepoLens AI chat with file and line citations' },
            ],
            tech: ['Next.js', 'FastAPI', 'Qdrant', 'PostgreSQL'],
            status: 'COMPLETED',
            year: '2026',
            start: 'Aug 2026',
            end: 'Oct 2026',
            link: 'https://github.com/shayaanamir/repo-lens',
        },
        {
            id: 'hobify',
            title: 'Hob',
            titleAccent: 'ify',
            subtitle: 'Hobby Discovery & Community',
            brief: 'A React Native app for tracking hobbies, progress, and streaks, with community features that connect people who share interests.',
            details: [
                'React Native app for tracking hobbies, monitoring progress, and keeping activity streaks going.',
                'Firebase Authentication and Firestore for user accounts and real-time cloud data sync.',
                'Community features that connect people with shared hobbies, with UI flows built around habit-building.',
            ],
            screenshots: [],
            tech: ['React Native', 'Firebase', 'Firestore'],
            status: 'COMPLETED',
            year: '2026',
            start: 'Apr 2026',
            end: 'May 2026',
            link: 'https://github.com/shayaanamir/hobify',
        },
        {
            id: 'altinvest',
            title: 'Alt',
            titleAccent: 'Invest',
            subtitle: 'Alternative Investment Analytics',
            brief: 'A FastAPI backend and MongoDB data model for tracking alternative investments, starting with Bitcoin and Ethereum and built to add more asset classes.',
            details: [
                'FastAPI backend for tracking alternative investments, currently supporting Bitcoin and Ethereum, with a schema designed to add more asset classes easily.',
                'MongoDB data model for investment and user interaction data, structured for efficient queries as the asset catalog grows.',
                'RESTful endpoints for investment data management, built to support a planned frontend client.',
            ],
            screenshots: [],
            tech: ['FastAPI', 'MongoDB', 'REST APIs'],
            status: 'IN PROGRESS',
            year: '2026',
            start: 'Jan 2026',
            link: 'https://github.com/shayaanamir/AltInvest',
        },
        {
            id: 'flood-alert-system',
            title: 'Flood',
            titleAccent: 'Alert',
            subtitle: 'Community Flood Response',
            brief: 'A MERN app with live weather and rainfall-based flood risk levels, nearby shelters on a map with filters, and community damage reports.',
            details: [
                'Full-stack MERN app that helps communities monitor, prepare for, and respond to floods.',
                'Live temperature, rainfall, humidity, and wind data from the Open-Meteo API, with a flood risk dashboard that grades rainfall as Moderate, High, or Critical.',
                'Finds shelters within 10 km using geolocation, shown on a Leaflet map and in a list with Available, Pet-friendly, and Accessible filters.',
                'Community damage reports and alert monitoring through an Express and MongoDB REST API.',
            ],
            screenshots: [],
            tech: ['React', 'Express', 'MongoDB', 'Leaflet'],
            status: 'COMPLETED',
            year: '2025',
            start: 'Aug 2025',
            end: 'Nov 2025',
            link: 'https://github.com/shayaanamir/flood-alert-system',
        },
    ],

    education: [
        {
            school: 'KJ Somaiya College of Engineering',
            degree: 'B.Tech in Computer Engineering',
            score: 'CGPA 9.47',
            location: 'Mumbai, India',
            start: 'Jul 2023',
            end: 'Jul 2027',
        },
        {
            school: 'Vidya Niketan Jr College of Commerce and Science',
            degree: 'Higher Secondary Certificate (Class XII)',
            score: '72.67%',
            location: 'Mumbai, India',
            start: '2021',
            end: '2023',
        },
        {
            school: 'Podar International School Powai',
            degree: 'Secondary School Certificate (Class X)',
            score: '87.8%',
            location: 'Mumbai, India',
            end: '2021',
        },
    ],

    contact: [
        { kind: 'github', label: 'GitHub', href: links.github },
        { kind: 'linkedin', label: 'LinkedIn', href: links.linkedin },
        { kind: 'email', label: 'Email', href: `mailto:${links.email}` },
    ],

    links,
};

/** "MAY 2025 — SEPT 2025", or "JAN 2026 — PRESENT" when there is no end. */
export function formatPeriod(start: string, end?: string): string {
    return `${start} — ${end ?? 'Present'}`.toUpperCase();
}
