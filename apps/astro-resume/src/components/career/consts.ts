import type { ElementType } from '@/components/cards/types';

export type Career = {
	/** also used as the URL anchor, e.g. /career#nbh-bank */
	id: string;
	company: string;
	url: string;
	/** "YYYY-MM" */
	start: string;
	/** "YYYY-MM"; leave out for the current job */
	end?: string;
	title: string;
	/** an earlier title in the same company */
	note?: string;
	industry: string;
	/** card colour */
	type: ElementType;
	description: string;
	highlights: string[];
	techStacks: string[];
	/** ids of related portfolio cards */
	projects: string[];
};

/** Newest first. */
export const careers: Career[] = [
	{
		id: 'nbh-bank',
		company: 'NBH Bank',
		url: 'https://www.nbhbank.com/',
		start: '2024-10',
		title: 'Principal Engineer · 2UFi',
		note: 'Previously Lead Fullstack Engineer',
		industry: 'Financial',
		type: 'architecture',
		description:
			'Principal engineer of 2UFi, a digital business banking service for small businesses. I set the architecture, the security practices and the web/mobile best practices, and design an AI-centered work process. I have also led the mobile and web development team working with a Nest.js, Azure and Auth0 backend.',
		highlights: [
			'Define the architecture, security and web/mobile best practices of 2UFi',
			'Design an AI-centered work process',
			'Planned and led the React Native upgrade from 0.70 to 0.81.5',
			'Proof of concept of the migration from React Native CLI to Expo, with custom plugins and minimal code changes',
			'Converted a loosely typed TypeScript code base to full strict mode',
			'Moved the ESLint configuration from JSON to JS for the latest features and TypeScript support',
			'Introduced a performance-first testing strategy and removed no-op and flaky tests',
			'Designed a Git strategy toward trunk based development with fewer conflicts',
			'Improved the Nuxeo CMS taxonomy to serve more teams with a common standard',
			'Improved Google Analytics and Application Insights logging to give the business team more insight',
			'Re-architected React Native navigation and removed navigation flickering',
		],
		techStacks: [
			'React',
			'React Native',
			'Expo',
			'Nest.js',
			'TypeScript',
			'Azure',
			'MS SQL',
			'Event-driven architecture',
			'Auth0',
			'Application Insights',
			'Google Analytics',
			'Firebase',
		],
		projects: ['2ufi'],
	},
	{
		id: 'dimensional',
		company: 'Dimensional Fund Advisors',
		url: 'https://www.dimensional.com/',
		start: '2022-08',
		end: '2024-10',
		title: 'Senior Software Engineer',
		industry: 'Investment / Asset Management',
		type: 'data',
		description:
			'Frontend engineer for the DDX tools, upgrading and fixing the applications together with the backend and design teams. I established new testing methods, report systems and development environments, and led the team into modern CSS.',
		highlights: [
			'Improved and maintained the Fund Center, Model Center and SMA Center apps',
			'Refactored large legacy class components into modular function components with Jotai 2 and TypeScript',
			'Automated BDD style Playwright tests on Docker against a dev server in an authenticated network',
			'Upgraded the testing environment with Jest, React Testing Library, jest-preview and Playwright',
			'Migrated a Create React App project to Vite',
			'Built a disclosure manager that places dynamically sized disclosures on PDF pages',
			'Created a general purpose tooltip library',
			'Improved rendering performance with local Jotai atoms and the React profiler',
		],
		techStacks: [
			'React',
			'Jotai 1 / 2',
			'TypeScript',
			'JavaScript',
			'Vite',
			'PDFMake',
			'Jest',
			'React Testing Library',
			'Playwright',
			'Jenkins',
			'Rush monorepo',
		],
		projects: ['dimensional-fund-center'],
	},
	{
		id: 'usaa',
		company: 'USAA',
		url: 'https://www.usaa.com/',
		start: '2018-09',
		end: '2022-08',
		title: 'Senior Software Engineer (Team Lead)',
		industry: 'Financial / Insurance',
		type: 'web',
		description:
			'Team lead of a full-stack team. We upgraded the small business insurance application, connecting the Guidewire system to a React client with a wizard experience, and worked in a start-up fashion with a strong agile practice.',
		highlights: [
			'Led the development team',
			'Designed a frontend architecture around React context and hooks for the Small Business Insurance app',
			'Introduced a microservice architecture and removed unnecessary calls, cutting response time from over 30s to under 20s',
			'Sped up the pipeline by running Cypress tests conditionally for each stage',
			'Led UI development of the Predicted Card Experience with React hooks, router and reducers',
			'Modernized the legacy Financial Readiness site from Wicket to React and JAX-RS',
			'Designed the service architecture and database of the Emergency Fund journey and introduced TDD',
			'Created EasyUnit, a tool that generates unit tests for resource objects',
		],
		techStacks: [
			'React',
			'Redux',
			'React Router',
			'JavaScript',
			'Java 8',
			'Spring Boot',
			'JAX-RS',
			'Node.js / Express',
			'Kafka',
			'OpenShift',
			'GitLab CI',
			'Jest / Mocha',
			'Cypress',
			'JUnit / Mockito / Spock',
		],
		projects: ['small-business-insurance', 'financial-readiness'],
	},
	{
		id: 'eonic',
		company: 'Eonic Korea',
		url: 'http://eonic.co.kr/',
		start: '2016-07',
		end: '2018-03',
		title: 'Lead Software Engineer',
		industry: 'Sonar / Defense systems',
		type: 'signal',
		description:
			'Lead UI engineer building analysis and operation tools for analog and digital signals that use the full capability of multi-core systems. I worked directly with clients on the early stage of sonar systems, including raw data analysis.',
		highlights: [
			'Led the software team and its architecture',
			'Developed the harbor defense system, an active sonar built with LIG Nex1',
			'Developed a high performance storage system for a submarine (Jangbogo) passive sonar',
			'Analyzed sonar data to detect multiple objects and visualized them',
			'Designed a multi-platform, multi-language sonar signal monitoring system to meet performance needs',
			'Created a circuit board test solution',
		],
		techStacks: ['C', 'C++', 'Lab Windows/CVI', 'LabVIEW', 'Intel IPP / TBB', 'Socket communication', 'Linux', 'Git / SVN'],
		projects: ['active-sonar-controller', 'active-sonar-simulator'],
	},
	{
		id: 'realtimewave',
		company: 'Realtimewave',
		url: 'http://realtimewave.com/',
		start: '2011-02',
		end: '2016-06',
		title: 'Software Engineer',
		industry: 'Aerospace / Defense systems',
		type: 'systems',
		description:
			'UI engineer developing hardware and network testing applications for missile systems, unmanned air vehicles and satellite systems. I also started new products that improved usability dramatically.',
		highlights: [
			'Created TestNgine, a real-time testing tool that became a company product',
			'Created NetConnector, replacing hardware integration tests with software and boosting efficiency by at least 300%',
			'Took part in developing RTNgine, a real-time simulator',
			'Started packet management, automated scenario and real-time scenario software',
			'Created Panel Builder for custom UIs with multiple panels and network connections',
			'Developed the network system of a nuclear power plant warning system',
			'Researched real-time Java, GPS/GNSS monitoring and infrared video encoding',
		],
		techStacks: [
			'C / C++',
			'MFC',
			'C# .Net',
			'Real-time Java',
			'Python',
			'LUA',
			'MATLAB',
			'OpenGL',
			'Qt',
			'XML',
			'VxWorks',
			'Linux',
		],
		projects: ['testngine-1-0', 'scenario-maker', 'panel-builder', 'lightening', 'ifcc-dev-test-sw'],
	},
];
