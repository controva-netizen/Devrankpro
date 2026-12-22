import type { Service, Testimonial, CaseStudy, TeamMember, PricingTier, NavLink } from '@/types';

export const navLinks: NavLink[] = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Case Studies', path: '/case-studies' },
  { label: 'About', path: '/about' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

export interface ServicesMenuItem {
  icon: string;
  title: string;
  description: string;
  path: string;
}

// Powers the "Services" nav dropdown — the 6 core service lines, same set
// shown as cards on /services.
export const servicesMenu: ServicesMenuItem[] = [
  {
    icon: 'Globe',
    title: 'VoIP Architecture',
    description: 'Carrier-grade SIP networks & WebRTC infrastructure',
    path: '/services/custom-voip-development'
  },
  {
    icon: 'Smartphone',
    title: 'FreeSWITCH Config',
    description: 'Media server routing, ESL scripts, dialplan engineering',
    path: '/services/freeswitch-development'
  },
  {
    icon: 'ShoppingCart',
    title: 'Kamailio Load Balancing',
    description: 'High-performance SIP proxies protecting your media servers',
    path: '/services/kamailio-load-balancing'
  },
  {
    icon: 'Megaphone',
    title: 'Voice AI Agents',
    description: 'Low-latency autonomous agents for calls, over VoIP',
    path: '/services/ai-receptionist'
  },
  {
    icon: 'Bot',
    title: 'Telecom Middleware',
    description: 'CDR processing, CRM & billing integration APIs',
    path: '/services/telecom-api-middleware'
  },
  {
    icon: 'Server',
    title: 'DevOps & Infrastructure',
    description: 'Docker/Kubernetes for real-time media at scale',
    path: '/services/enterprise-voip-devops'
  },
];

export const heroStats = [
  { value: '130+', label: 'In-Depth Technical Guides' },
  { value: '5', label: 'Open-Source VoIP Stacks We Work With' },
  { value: '3', label: 'Core Specialisms: VoIP, WebRTC, Voice AI' },
];

export const processSteps = [
  {
    number: '01',
    title: 'Architecture Audit',
    description: 'We audit your infrastructure and design a scalable VoIP or AI blueprint.',
  },
  {
    number: '02',
    title: 'System Engineering',
    description: 'We integrate FreeSWITCH, Kamailio, and custom Voice AI within 14 days.',
  },
  {
    number: '03',
    title: 'Load Testing',
    description: 'Rigorous SIP traffic simulation and latency benchmarking to ensure stability.',
  },
  {
    number: '04',
    title: 'SLA Guarantee',
    description: 'Falsifiable deployment outcomes with guaranteed sub-second latency.',
  },
];

export const aiFeatures = [
  'Lead Scoring',
  'Smart Follow-ups',
  'A/B Testing',
  'Predictive Analytics',
];

export const bentoServices: Service[] = [
  {
    id: 'voip-arch',
    title: 'Custom VoIP Architecture',
    description: 'High-availability SIP trunking, WebRTC, and RTP media routing built for massive concurrency.',
    image: '/images/service-web-dev.jpg',
    badge: 'Infrastructure',
    link: '/services/custom-voip-development'
  },
  {
    id: 'freeswitch',
    title: 'FreeSWITCH & Kamailio',
    description: 'Enterprise-grade switch configuration, ESL module development, and load balancing.',
    image: '/images/service-social-ads.jpg',
    badge: 'Switching',
    link: '/services/freeswitch-development'
  },
  {
    id: 'voice-ai',
    title: 'Voice AI Agents',
    description: 'Sub-second latency conversational AI using Deepgram, Cartesia, and custom LLM integration.',
    image: '/images/service-ecommerce.jpg',
    badge: 'AI/ML',
    link: '/services/ai-receptionist'
  },
  {
    id: 'webrtc',
    title: 'WebRTC Applications',
    description: 'Browser-based softphones and secure video conferencing with optimized STUN/TURN routing.',
    image: '/images/service-ai-automation.jpg',
    badge: 'Real-Time',
    link: '/services/webrtc-development-usa'
  },
  {
    id: 'infrastructure',
    title: 'Enterprise DevOps',
    description: 'Self-hosted solutions, Docker deployments, CI/CD pipelines, and SIP failover clusters.',
    image: '/images/service-devops.jpg',
    badge: 'DevOps',
    link: '/services/enterprise-voip-devops'
  },
  {
    id: 'api-middleware',
    title: 'Telecom API Middleware',
    description: 'Bridging legacy SIP networks with modern REST/GraphQL APIs and CRM platforms.',
    image: '/images/service-branding.jpg',
    badge: 'Integration',
    link: '/services/telecom-api-middleware'
  },
];

export const horizontalCapabilities = [
  {
    number: '01',
    title: 'FreeSWITCH Engineering',
    description: 'Custom module development, Event Socket Library (ESL) integration, and highly concurrent SIP routing configurations.',
    features: ['Custom Dialplans', 'ESL Python/NodeJS', 'High CPS Optimization'],
  },
  {
    number: '02',
    title: 'Kamailio Load Balancing',
    description: 'Deploying Kamailio as a highly available SIP proxy and load balancer to distribute traffic across media servers.',
    features: ['SIP Proxy Setup', 'Dispatcher Modules', 'NAT Traversal'],
  },
  {
    number: '03',
    title: 'Voice AI Agents',
    description: 'Building autonomous, ultra-low latency conversational agents powered by Deepgram, Cartesia, and OpenAI Realtime API.',
    features: ['<500ms Response Times', 'Interruption Handling', 'VAD Optimization'],
  },
  {
    number: '04',
    title: 'WebRTC & Softphones',
    description: 'Engineering browser-based secure communication portals using WebRTC, SIP.js, and custom signaling servers.',
    features: ['SIP.js Integration', 'STUN/TURN Configuration', 'Encrypted Media'],
  },
  {
    number: '05',
    title: 'Telecom Billing & CRM',
    description: 'Connecting raw CDR (Call Detail Record) outputs into structured billing platforms and enterprise CRM systems.',
    features: ['Real-time CDR Processing', 'Stripe Integration', 'Salesforce/HubSpot Sync'],
  },
  {
    number: '06',
    title: 'Enterprise DevOps',
    description: 'Docker, Kubernetes, AWS/GCP deployment, and high-availability infrastructure tailored for real-time media.',
    features: ['RTP Engine Scaling', 'Anycast Routing', '99.99% Uptime SLA'],
  },
];

export const platformImages = [
  '/images/platform-shopify.png',
  '/images/platform-tiktok.png',
  '/images/platform-instagram.png',
  '/images/platform-facebook.png',
  '/images/platform-linkedin.png',
  '/images/platform-x.png',
  '/images/platform-amazon.png',
  '/images/platform-google-ads.png',
  '/images/platform-react.png',
  '/images/platform-aws.png',
  '/images/platform-stripe.png',
  '/images/platform-openai.png',
];

export const testimonials: Testimonial[] = [
  {
    quote: "We went from zero online presence to $87K in monthly revenue within 60 days. The system they built runs itself.",
    name: 'Marcus Chen',
    title: 'Founder, Apex Fitness Gear',
    avatar: '/images/team-alex.jpg',
    badge: '+$87K/mo',
  },
  {
    quote: "Their AI lead system replaced our entire sales team. We're closing 3x more deals with zero manual follow-up.",
    name: 'Sarah Kimura',
    title: 'CEO, Luxe Skin Co.',
    avatar: '/images/team-jordan.jpg',
    badge: '3x Close Rate',
  },
  {
    quote: "The Shopify store they built converted at 4.7% on day one. Our previous agency never broke 1.2%.",
    name: 'David Okafor',
    title: 'Co-Founder, Nomad Leatherworks',
    avatar: '/images/team-marcus.jpg',
    badge: '4.7% CVR',
  },
];

export const serviceCategories = [
  {
    title: 'Custom VoIP Architecture',
    description: "We architect distributed SIP and media networks that scale. From initial carrier interconnects to edge media relay, we engineer reliable real-time communication systems.",
    features: ['SIP Trunking', 'RTP Proxy / RTPEngine', 'Carrier Interconnects', 'High Availability Clusters', 'STUN/TURN'],
    image: '/images/service-web-dev.jpg',
  },
  {
    title: 'FreeSWITCH & Kamailio',
    description: 'Expert configuration and module development for the industry leading open-source telephony engines. We handle complex dialplans, routing logic, and load balancing.',
    features: ['Kamailio SIP Proxy', 'FreeSWITCH Media Server', 'ESL Automation', 'Custom C/C++ Modules', 'NAT Traversal'],
    image: '/images/service-social-ads.jpg',
  },
  {
    title: 'Voice AI Agents',
    description: 'We integrate cutting-edge LLMs with traditional telephony. Deploy AI agents that can handle inbound customer support, outbound qualification, and intelligent IVR with sub-second latency.',
    features: ['Deepgram / Cartesia API', 'OpenAI Realtime Integration', 'VAD (Voice Activity Detection)', 'Conversational Turn-taking', 'Agent Handoff'],
    image: '/images/service-ecommerce.jpg',
  },
  {
    title: 'WebRTC & App Integration',
    description: 'Bridge the gap between web browsers, mobile apps, and the PSTN. We build custom softphones and embeddable communication widgets using modern WebRTC standards.',
    features: ['SIP.js / JsSIP', 'React Native WebRTC', 'Secure Signaling (WSS)', 'Video Conferencing', 'Screen Sharing'],
    image: '/images/service-ai-automation.jpg',
  },
];

export const detailedServices = [
  {
    icon: 'Globe',
    title: 'VoIP Architecture',
    description: 'Custom carrier-grade SIP networks and WebRTC infrastructure built for reliability and scale.',
    features: ['SIP Trunking', 'RTP Routing', 'STUN/TURN', 'WebRTC Signaling'],
    price: 'From $5,000',
    link: '/services/custom-voip-development'
  },
  {
    icon: 'Smartphone',
    title: 'FreeSWITCH Config',
    description: 'Advanced media server routing, custom ESL scripts, and enterprise dialplan engineering.',
    features: ['ESL Integration', 'Dialplan Logic', 'Media Transcoding', 'Recording Systems'],
    price: 'From $4,000',
    link: '/services/freeswitch-development'
  },
  {
    icon: 'ShoppingCart',
    title: 'Kamailio Load Balancing',
    description: 'High-performance SIP proxies to distribute traffic and protect your media servers.',
    features: ['SIP Load Balancing', 'DDoS Protection', 'NAT Traversal', 'Dispatcher'],
    price: 'From $6,000',
    link: '/services/kamailio-load-balancing'
  },
  {
    icon: 'Megaphone',
    title: 'Voice AI Agents',
    description: 'Low-latency autonomous voice agents for customer support and lead qualification over phone lines.',
    features: ['Deepgram STT', 'Cartesia TTS', 'LLM Integration', 'Sub-second Latency'],
    price: 'From $8,000',
    link: '/services/ai-receptionist'
  },
  {
    icon: 'Bot',
    title: 'Telecom Middleware',
    description: 'Custom APIs to bridge your SIP network with modern CRMs, billing systems, and web apps.',
    features: ['CDR Processing', 'Stripe Billing', 'HubSpot/Salesforce', 'WebSocket Events'],
    price: 'From $3,500',
    link: '/services/telecom-api-middleware'
  },
  {
    icon: 'Server',
    title: 'DevOps & Infrastructure',
    description: 'Scalable cloud infrastructure tailored for real-time UDP media and high availability.',
    features: ['Docker/Kubernetes', 'Anycast IP', 'Network Optimization', 'Monitoring & Alerts'],
    price: 'From $3,000/mo',
    link: '/services/enterprise-voip-devops'
  },
];

export const pricingTiers: PricingTier[] = [
  {
    name: 'Starter',
    price: '$5,000',
    description: 'For businesses launching their first VoIP or Voice AI implementation',
    features: ['Initial Architecture Audit', 'FreeSWITCH Setup', 'Basic SIP Routing', 'Standard Documentation', 'Email support'],
    cta: 'Get Started',
  },
  {
    name: 'Growth',
    price: '$9,500',
    description: 'For businesses requiring high availability and advanced integrations',
    features: ['Kamailio Load Balancing', 'Custom Voice AI Agent', 'CRM API Integration', 'Load Testing', 'Weekly strategy calls', 'Falsifiable Deployment Outcomes'],
    featured: true,
    cta: 'Get Started',
  },
  {
    name: 'Enterprise',
    price: '$18,000',
    description: 'For carriers and enterprises demanding massive concurrent scale',
    features: ['Geo-redundant Clusters', 'Custom C/C++ Modules', 'Advanced AI Automation', 'Dedicated engineering team', 'Custom dashboards', 'Enterprise-grade SLA'],
    cta: 'Contact Sales',
  },
];

export const caseStudies: CaseStudy[] = [
  {
    title: 'DTX Realty',
    category: 'PropTech Platform',
    description: 'Enterprise real estate technology infrastructure. Scaled property discovery through advanced headless architecture, resulting in a 45% increase in lead generation.',
    image: '/images/case_study_dtx_1783322777978.png',
    link: '#',
    metrics: ['+45% Leads', '<0.8s Load', 'Scale']
  },
  {
    title: 'IQAAI',
    category: 'AI Automation',
    description: 'Autonomous neural network lead qualification system. Built custom LLM pipelines that process 10,000+ leads daily with zero human intervention.',
    image: '/images/case_study_iqaai_1783322787712.png',
    link: '#',
    metrics: ['10k/day', '0 Humans', '99.9% Up']
  },
  {
    title: 'ImagineStudio',
    category: 'Digital Agency',
    description: 'Creative studio platform redesign. Implemented WebGL interactions and high-performance React architecture for an immersive luxury brand experience.',
    image: '/images/case_study_imaginestudio_1783322797152.png',
    link: '#',
    metrics: ['+120% Time', 'WebGL', 'Awwwards']
  },
  {
    title: 'Controva AI',
    category: 'Cloud Infrastructure',
    description: 'Internal AI infrastructure scaling. Deployed distributed server clusters to handle complex machine learning model training and inference pipelines.',
    image: '/images/case_study_controva_ai_1783322816322.png',
    link: '#',
    metrics: ['1ms Latency', 'Auto-scale', 'Docker']
  },
  {
    title: 'Lumiuns',
    category: 'Headless E-Commerce',
    description: 'High-end luxury commerce migration. Moved from monolithic Shopify to Next.js/Sanity, dropping bounce rates by 32% and increasing conversion value.',
    image: '/images/case_study_lumiuns_1783322826776.png',
    link: '#',
    metrics: ['-32% Bounce', '+18% CR', 'Sanity']
  },
  {
    title: 'Signage',
    category: 'Enterprise IoT',
    description: 'Digital billboard management system. Engineered the real-time websocket architecture controlling over 500+ screens globally.',
    image: '/images/case_study_signage_1783322837970.png',
    link: '#',
    metrics: ['500+ Nodes', 'WebSockets', 'Global']
  },
  {
    title: 'Total Office',
    category: 'B2B Solutions',
    description: 'Corporate procurement platform. Streamlined B2B ordering and inventory sync with legacy ERPs via custom API middleware.',
    image: '/images/case_study_totaloffice_1783322856246.png',
    link: '#',
    metrics: ['ERP Sync', 'B2B', 'Automated']
  },
  {
    title: 'Hyperstackdev',
    category: 'Developer Tools',
    description: 'DevOps infrastructure scaling platform. Automated CI/CD pipelines and infrastructure-as-code deployments for modern startup teams.',
    image: '/images/case_study_hyperstack_1783322866456.png',
    link: '#',
    metrics: ['CI/CD', 'Terraform', 'DevOps']
  }
];

export const resultsBar = [
  { value: '500M+', label: 'Calls Routed' },
  { value: '<600ms', label: 'AI Voice Latency' },
  { value: '99.99%', label: 'Infrastructure Uptime' },
  { value: '0.5s', label: 'Call Setup Time' },
];

export const missionValues = [
  {
    title: 'Engineering Excellence',
    description: 'We write performant, low-level network code. No unoptimized middleware. No technical debt.',
    icon: 'Code2',
  },
  {
    title: 'Radical Transparency',
    description: 'You see the raw SIP traces, the latency benchmarks, and every architectural decision made.',
    icon: 'Eye',
  },
  {
    title: 'SLA Accountability',
    description: "We tie our success to system stability. If the latency spikes, we take the hit.",
    icon: 'TrendingUp',
  },
  {
    title: 'Sub-second Speeds',
    description: 'In VoIP and Voice AI, latency is everything. We optimize every packet and every API call.',
    icon: 'Zap',
  },
];

export const teamMembers: TeamMember[] = [
  {
    name: 'Muhammad Aafaq',
    title: 'Founder & Lead Engineer',
    bio: 'Visionary technical leader steering Controva LLC’s architecture, building high-performance systems and driving engineering excellence.',
    avatar: '/images/aafaq.png',
  },
  {
    name: 'Muhammad Ahsan Ali',
    title: 'Co Founder & Director',
    bio: 'Strategic leader focused on expanding Controva LLC’s footprint, ensuring operational success and leading high-level company initiatives.',
    avatar: '/images/Ahsin.png',
  },
  {
    name: 'Waheeb Ullah',
    title: 'Director of Growth',
    bio: 'Data-driven growth expert scaling Controva LLC’s client success through advanced marketing strategies and optimized revenue channels.',
    avatar: '/images/Waheeb ullah.png',
  },
];

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceDetail {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface NicheService {
  id: string;
  slug: string;
  title: string;
  /* Short label shown in the hero pill and used as the H1 when the full title is long */
  heroTagline: string;
  description: string;
  keywords: string;
  benefits: string[];
  /* Optional longer-form sections rendered between the benefits and the FAQ. */
  details?: ServiceDetail[];
  faqs: ServiceFaq[];
  /* Titles of entries in `caseStudies` that are genuinely relevant to this
     service — only set where the actual project matches, never as filler. */
  relatedCaseStudies?: string[];
}

export const nicheServices: NicheService[] = [
  {
    id: 'freeswitch-development',
    slug: 'freeswitch-development',
    title: 'FreeSWITCH Development & Configuration',
    heroTagline: 'Media Server Engineering',
    description: 'Controva is a specialist FreeSWITCH development company. We build and tune production media servers — custom ESL modules, complex dialplans, media transcoding, and enterprise recording systems — for teams that have outgrown off-the-shelf CPaaS pricing.',
    keywords: 'freeswitch development company, freeswitch developer, freeswitch esl development, freeswitch dialplan engineering, freeswitch config',
    benefits: [
      'Custom ESL module development in Python, Node.js, and C',
      'High-CPS dialplan engineering and call routing logic',
      'Media transcoding and codec negotiation across carriers',
      'Enterprise call recording and archival pipelines'
    ],
    details: [
      {
        heading: 'Where FreeSWITCH fits in a production stack',
        paragraphs: [
          'FreeSWITCH is a media and call-control engine. It terminates SIP, runs dialplan logic, bridges calls, plays and records audio, hosts conferences and hands media to external systems such as speech-to-text. It is not a SIP load balancer or a billing system, and teams run into trouble when it is asked to be all three at once.',
          'In most production designs a SIP proxy such as Kamailio sits in front and decides which FreeSWITCH node should take a call, while FreeSWITCH focuses on media and application logic. Keeping those roles separate is what lets you add or drain nodes without dropping calls.',
        ],
      },
      {
        heading: 'What we typically build and fix',
        bullets: [
          'Dialplans and XML/Lua/Python call flows for IVRs, queues, time-of-day routing and failover.',
          'Event Socket (ESL) services that make routing, authentication or CRM decisions in the middle of a call.',
          'mod_sofia profiles for carriers, SIP trunks and registered endpoints, including NAT and codec settings.',
          'Call recording, storage and retention pipelines, with the files and metadata kept together.',
          'Conferencing, transfers, call parking and voicemail built on the standard modules.',
          'Troubleshooting one-way audio, registration drops, codec mismatches and high CPU using SIP traces and FreeSWITCH logs.',
        ],
      },
      {
        heading: 'How an engagement usually runs',
        paragraphs: [
          'We start by reading your current configuration and a few real SIP traces, because most problems show up there first. From that we agree a short list of changes, make them in a staging environment, and test with real calls before anything touches production.',
          'You receive the configuration in version control, a short runbook for the operations team, and the traces we used to diagnose issues, so your own engineers can keep working on it after we step back.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What exactly does FreeSWITCH do in a VoIP stack?',
        answer: 'FreeSWITCH is the media server — it handles the actual audio: transcoding between codecs, recording, IVR menus, conferencing, and bridging calls to voice-AI pipelines. It is usually paired with a SIP proxy like Kamailio in front of it for routing and load balancing at scale; we build both, separately or together.'
      },
      {
        question: 'Can you work with our existing FreeSWITCH deployment, or only new builds?',
        answer: 'Both. A large share of our work is auditing, debugging, and extending existing deployments — tracking down one-way-audio and NAT issues, optimising dialplans, hardening against SIP scanning, and adding custom modules. We start with a review of your current configuration before proposing changes.'
      },
      {
        question: 'Do you write custom ESL modules, or only configure existing ones?',
        answer: 'Both. Event Socket Library (ESL) integration lets FreeSWITCH talk to external application logic in Python, Node.js, or C — we build custom modules for call scoring, dynamic routing decisions, and CRM lookups mid-call, not just standard dialplan configuration.'
      },
      {
        question: 'Do you provide ongoing support after deployment?',
        answer: 'Yes. Beyond the initial build we offer retained support for monitoring, updates, incident response, and capacity planning. We hand over full documentation and SIP traces so your own team is never locked out of its own infrastructure.'
      }
    ]
  },
  {
    id: 'kamailio-load-balancing',
    slug: 'kamailio-load-balancing',
    title: 'Kamailio SIP Load Balancing',
    heroTagline: 'High-Availability SIP Proxy',
    description: 'We deploy Kamailio as a highly available SIP proxy and load balancer, distributing signalling traffic across a pool of media servers and protecting them from SIP scanning and registration floods — the layer that keeps a FreeSWITCH cluster from becoming a single point of failure.',
    keywords: 'kamailio consulting, kamailio load balancer setup, kamailio sip proxy, sip load balancing, kamailio dispatcher configuration',
    benefits: [
      'Kamailio dispatcher and load-balancing module configuration',
      'SIP registrar and NAT traversal for distributed endpoints',
      'DDoS and registration-flood protection at the proxy layer',
      'Topology hiding and SIP security hardening'
    ],
    details: [
      {
        heading: 'Why a SIP proxy sits in front of your media servers',
        paragraphs: [
          'A media server can only handle so many concurrent calls, and a single one is a single point of failure. Kamailio is a high-performance SIP proxy that handles signalling only, so it can process far more messages than a media server can handle calls. It decides where each new call should go and keeps going when a backend node fails.',
          'The same layer is where you absorb the hostile traffic that every public SIP service attracts: scanners probing for open registrations, brute-force attempts and floods of malformed requests.',
        ],
      },
      {
        heading: 'What we configure',
        bullets: [
          'Dispatcher with health checks, so failed FreeSWITCH or Asterisk nodes are removed from rotation automatically and returned when they recover.',
          'Distribution rules: round-robin, weighted, hash on Call-ID or caller, depending on whether you need call affinity.',
          'Registrar and location handling for registered endpoints, including NAT keep-alive and WebSocket clients.',
          'Rate limiting, pike and htable-based flood protection, and blocking of known scanner user agents.',
          'Topology hiding, so carriers and customers see one address, not your internal network.',
          'Accounting and logging for troubleshooting, with the call identifiers needed to match proxy and media-server logs.',
        ],
      },
      {
        heading: 'What to expect',
        paragraphs: [
          'Kamailio is configured, not installed and forgotten. A working kamailio.cfg is a set of routing decisions that has to match your carriers, your authentication model and your failure scenarios. We design that with you, test failover by deliberately taking nodes offline, and document the routing blocks so another engineer can read them.',
          'If you already run Kamailio and it is struggling, we can review the existing configuration first and recommend the smallest set of changes that fixes the problem.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why put Kamailio in front of my media servers instead of scaling FreeSWITCH alone?',
        answer: 'FreeSWITCH handles media (audio) as well as signalling, which caps how far a single node scales. Kamailio only handles SIP signalling — it is extremely lightweight and can route thousands of registrations per second while distributing the actual calls across a pool of FreeSWITCH media servers behind it. That separation is what lets the system scale and survive a single media server failing.'
      },
      {
        question: 'Can Kamailio protect us from SIP scanning and toll fraud attempts?',
        answer: 'Yes — this is one of the most common reasons clients bring us in. We configure rate limiting, IP blacklisting, digest authentication hardening, and topology hiding at the proxy layer so scanning bots and brute-force registration attempts never reach your media servers at all.'
      },
      {
        question: 'How do you handle failover if a media server goes down mid-call?',
        answer: 'Kamailio\'s dispatcher module continuously health-checks the media server pool and stops routing new calls to a failed node within seconds. We configure this alongside FreeSWITCH-side clustering so in-progress calls degrade gracefully rather than dropping silently.'
      },
      {
        question: 'Can you take over a Kamailio deployment someone else built, or configured incorrectly?',
        answer: 'Yes. Misconfigured dispatcher weights, missing NAT handling, and open registrar endpoints are common issues we get called in to fix. We start with a security and configuration audit before making changes, and hand over documented SIP traces so the fix is verifiable, not just asserted.'
      }
    ]
  },
  {
    id: 'custom-voip-development',
    slug: 'custom-voip-development',
    title: 'Custom VoIP Development Services',
    heroTagline: 'Carrier-Grade SIP Architecture',
    description: 'We design and build custom VoIP systems from the carrier interconnect up: SIP trunking, RTP media routing, WebRTC, high-availability clustering, and STUN/TURN. Purpose-built infrastructure that scales with your call volume instead of billing you per minute for it.',
    keywords: 'custom voip development services, voip development company, sip trunking development company, custom sip architecture, rtp media routing',
    benefits: [
      'Carrier interconnect and SIP trunk provisioning',
      'RTPengine media proxying and codec transcoding',
      'High-availability clustering with automatic failover',
      'STUN/TURN and secure WebRTC signalling'
    ],
    details: [
      {
        heading: 'What custom VoIP development covers',
        paragraphs: [
          'A custom VoIP platform is usually several components working together: a SIP edge that talks to carriers, a proxy or load-balancing layer, one or more media servers, a media relay for NAT traversal, a database for accounts and routing, and the application that customers or agents actually use. We design the whole path, not only one piece.',
        ],
      },
      {
        heading: 'Typical building blocks',
        bullets: [
          'SIP trunking to one or more carriers, with least-cost routing and failover between them.',
          'Kamailio or OpenSIPS for signalling, FreeSWITCH or Asterisk for media and call logic.',
          'RTPengine or similar for media relay, transcoding and recording across NAT boundaries.',
          'STUN/TURN (for example coturn) so browser and mobile clients can connect from restrictive networks.',
          'WebRTC gateways for browser softphones and click-to-call.',
          'CDR storage, reporting and optional billing or rating integrations.',
          'Monitoring for call quality, concurrent calls, answer-seizure ratio and node health.',
        ],
      },
      {
        heading: 'Build or buy',
        paragraphs: [
          'Custom infrastructure is not always the right answer. Hosted platforms get you live quickly and are fine at low volume. A custom build starts to make sense when per-minute fees, missing features or lack of control over routing and media become the real constraint. We would rather help you work out that break-even point before you commit than sell you a build you do not need.',
          'When we do build, we work in stages: a small working call path first, then carrier integration, then scale and resilience, with test calls at each step.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why build custom VoIP instead of using a CPaaS like Twilio or Vonage?',
        answer: 'CPaaS platforms are excellent for getting started, but at scale their per-minute pricing and lack of low-level control become the constraint. Custom infrastructure trades a higher up-front build cost for dramatically lower per-minute economics, full control over routing and media, and no vendor lock-in. We help you model the break-even point honestly before you commit — sometimes staying on CPaaS is the right call, and we will tell you so.'
      },
      {
        question: 'Can you integrate with our existing carriers and phone numbers?',
        answer: 'Yes. We provision and configure SIP trunks with your chosen carriers, port existing DIDs, and set up least-cost routing across multiple providers for redundancy. You keep your numbers and carrier relationships.'
      },
      {
        question: 'How do you ensure call quality and reliability?',
        answer: 'We proxy media through RTPengine, deploy geographically where it makes sense to keep latency low, run high-availability clusters so a single node failure does not drop calls, and instrument everything so quality problems are visible before customers report them.'
      },
      {
        question: 'What does a typical custom VoIP engagement look like?',
        answer: 'We start with an architecture audit of your requirements and traffic profile, deliver a design and cost model, then build and load-test in stages. You see the SIP traces and latency benchmarks at each step — nothing is a black box.'
      }
    ]
  },
  {
    id: 'telecom-api-middleware',
    slug: 'telecom-api-middleware',
    title: 'Telecom API & Middleware Development',
    heroTagline: 'CDR, CRM & Billing Integration',
    description: 'We bridge raw SIP infrastructure to the systems your business actually runs on — real-time CDR processing, billing and Stripe integration, Salesforce and HubSpot sync, and WebSocket event streaming. The middleware layer that turns call data into revenue and reporting.',
    keywords: 'telecom api integration, cdr processing, sip crm integration, voip billing integration, telecom middleware development',
    benefits: [
      'Real-time CDR (Call Detail Record) processing pipelines',
      'Usage-based billing and Stripe integration',
      'Salesforce, HubSpot, and CRM two-way sync',
      'WebSocket and webhook event streaming'
    ],
    details: [
      {
        heading: 'What telecom middleware does',
        paragraphs: [
          'Most telephony platforms expose signalling and media, but your business runs on other systems: a CRM, a helpdesk, a billing platform, a database of customers. Telecom middleware is the layer that connects them. It receives events from the phone system, calls your APIs and sends instructions back while the call is still in progress.',
        ],
      },
      {
        heading: 'Common integration patterns',
        bullets: [
          'Screen pop: look up the caller in your CRM when the call arrives and show the record to the agent.',
          'Dynamic routing: send the call to the right queue or person based on customer data, time or account status.',
          'Click-to-call: start a call from a web page or CRM button, connecting the agent first and then the customer.',
          'Call logging: write call outcome, duration, recording link and notes back to the customer record automatically.',
          'Webhook and REST layers over FreeSWITCH, Asterisk or Kamailio so web developers can work without learning SIP.',
          'Event streaming to queues or databases for analytics and reporting.',
        ],
      },
      {
        heading: 'Engineering concerns we plan for',
        paragraphs: [
          'Middleware sits on the call path, so it has to be fast and it has to fail safely. We design timeouts and fallbacks so that if the CRM is slow or down, the call still gets routed somewhere sensible instead of failing. We also add logging that ties each API call to a call identifier, which makes it possible to debug a single bad call weeks later.',
          'Authentication, rate limits and input validation are built in from the start, since the same endpoints that read customer data can also place calls.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is telecom middleware and why do I need it?',
        answer: 'Middleware is the layer between your raw telephony platform and your business systems. It takes call events and CDRs from FreeSWITCH or Kamailio and turns them into the things you actually need — accurate invoices, CRM records updated during a call, real-time dashboards, and triggers into other tools. Without it, valuable call data sits trapped in log files.'
      },
      {
        question: 'Can you integrate call data with our CRM in real time?',
        answer: 'Yes. We build two-way integrations with Salesforce, HubSpot, and custom CRMs so an inbound call can pull up the caller record instantly and log the outcome automatically when the call ends. We use the CRM APIs directly rather than brittle screen-scraping.'
      },
      {
        question: 'How accurate is your CDR-based billing?',
        answer: 'We process CDRs in real time with reconciliation against the switch, so billing reflects actual connected-call duration rather than estimates. We handle rounding rules, multiple rate plans, and per-destination pricing, and we expose the raw records so your finance team can audit any invoice.'
      },
      {
        question: 'Do you build custom APIs or only connect existing ones?',
        answer: 'Both. We expose your telephony platform through clean REST and WebSocket APIs your other applications can consume, and we integrate outward into third-party services. The goal is that your telephony behaves like any other well-documented internal service.'
      }
    ]
  },
  {
    id: 'enterprise-voip-devops',
    slug: 'enterprise-voip-devops',
    title: 'Enterprise VoIP DevOps & Infrastructure',
    heroTagline: 'Real-Time Media at Scale',
    description: 'Real-time voice is one of the hardest workloads to run reliably. We bring DevOps discipline to VoIP — Docker and Kubernetes tuned for RTP media, autoscaling media pools, geo-redundant failover, and full observability — so your voice infrastructure meets an enterprise SLA instead of hoping for the best.',
    keywords: 'voip devops, sip infrastructure scaling, rtpengine kubernetes, voip high availability, real-time media devops',
    benefits: [
      'Docker and Kubernetes tuned for real-time UDP media',
      'RTP engine autoscaling and media pool management',
      'Geo-redundant failover and 99.99% uptime SLA design',
      'Monitoring, alerting, and observability for SIP and RTP'
    ],
    details: [
      {
        heading: 'Operating a phone system like any other production service',
        paragraphs: [
          'A telephony platform needs the same discipline as any other critical service: reproducible deployments, monitoring, alerting, backups and a tested plan for failure. In practice many VoIP systems are configured by hand on a few servers that nobody wants to touch. Our DevOps work turns that into something you can rebuild, scale and recover.',
        ],
      },
      {
        heading: 'What this includes',
        bullets: [
          'Infrastructure as code (Terraform, Ansible) so servers, firewalls and configuration can be recreated from version control.',
          'Containerised or packaged deployments of Kamailio, FreeSWITCH, RTPengine and supporting services.',
          'Monitoring with Prometheus and Grafana or your existing stack: concurrent calls, registrations, packet loss, jitter, CPU and call success rates.',
          'Alerting that points at VoIP symptoms such as sudden drops in answered calls, not only at server load.',
          'Firewall and security-group design for SIP and RTP, plus fail2ban-style protection against scanning.',
          'Backups and restore tests for databases, configuration and recordings.',
          'Capacity planning: how many concurrent calls a node handles with and without transcoding or recording.',
        ],
      },
      {
        heading: 'Reliability in practice',
        paragraphs: [
          'High availability in voice has a few specific traps: floating IPs that do not move quickly enough, registrations that need to survive a failover, and media that has to be re-anchored mid-call. We test these paths deliberately, for example by stopping a node during a live call test, and write the results into a runbook your on-call team can follow.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why is VoIP harder to run on Kubernetes than a normal web app?',
        answer: 'Web apps are stateless and use TCP; real-time voice uses UDP for RTP media, is highly latency-sensitive, and holds long-lived stateful sessions. Standard Kubernetes networking and autoscaling assumptions break down for media. We configure host networking, media port ranges, session-aware scaling, and graceful draining so calls are never cut off mid-conversation during a deploy or scale event.'
      },
      {
        question: 'What uptime can you realistically deliver?',
        answer: 'With geo-redundant clustering, health-checked failover, and proper monitoring, a well-designed 99.99% uptime target is achievable — but the honest answer depends on your carrier redundancy and budget. We design to a specific SLA target we agree with you up front and are transparent about the trade-offs at each level.'
      },
      {
        question: 'Can you take over an existing deployment that keeps having outages?',
        answer: 'Yes — reliability rescue work is a common engagement. We start by instrumenting the system to find the real failure modes (often NAT, capacity limits, or missing failover), then fix root causes rather than papering over symptoms. You get the monitoring and runbooks so the fix sticks.'
      },
      {
        question: 'Do you set up monitoring and alerting?',
        answer: 'Yes. Observability is core to every engagement — we instrument SIP signalling, RTP media quality, and system health, set meaningful alerts, and give your team dashboards so problems are visible before they become outages.'
      }
    ],
    relatedCaseStudies: ['Controva AI', 'Hyperstackdev']
  },
  {
    id: 'healthcare-voip-usa',
    slug: 'healthcare-voip-usa',
    title: 'VoIP & HIPAA-Compliant SIP Engineering for Healthcare in the USA',
    heroTagline: 'Healthcare Solution',
    description: 'We build end-to-end VoIP architectures designed around HIPAA requirements for USA-based healthcare providers, using secure FreeSWITCH and Kamailio deployments. Ensure patient data privacy while handling thousands of concurrent telemedicine calls.',
    keywords: 'healthcare VoIP USA, HIPAA compliant SIP trunking, FreeSWITCH telemedicine, Kamailio healthcare routing',
    benefits: ['End-to-end SRTP encryption', 'Encrypted handling of call data and recordings', 'Sub-second telemedicine latency', 'Automated appointment AI voice agents'],
    details: [
      {
        heading: 'Voice and video in a healthcare setting',
        paragraphs: [
          'Healthcare communication systems handle appointment calls, triage lines, pharmacy and lab contact, and increasingly telehealth video. Calls can contain protected health information, so the way signalling, media, recordings and logs are stored and accessed matters as much as call quality.',
          'We build the telephony and WebRTC layer and design it with those requirements in mind. Compliance is a shared responsibility between your organisation, your hosting provider and the software, and we do not claim certification on your behalf.',
        ],
      },
      {
        heading: 'What we design for',
        bullets: [
          'Encrypted signalling (SIP over TLS) and media (SRTP or DTLS-SRTP for WebRTC) end to end where endpoints support it.',
          'Access control and audit logging for call recordings and call-detail records.',
          'Encrypted storage for recordings, with retention periods that match your policy.',
          'Integration points with scheduling or EHR systems through their documented APIs, so calls can look up or update appointments.',
          'Browser-based video visits that need no downloads for patients.',
          'Automated reminders and after-hours handling that route urgent calls to a person.',
        ],
      },
      {
        heading: 'Working with your compliance team',
        paragraphs: [
          'We document where data flows, which components store it and how it is protected, so your compliance or security team can assess the system against their own requirements. Whether a Business Associate Agreement is needed depends on which parts of the service we operate for you, and we discuss that at the start of an engagement.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How do you make a VoIP system HIPAA-compliant?',
        answer: 'HIPAA compliance for voice comes down to encrypting signalling (TLS) and media (SRTP) end to end, controlling and logging access to call recordings and PHI, and being able to sign a Business Associate Agreement for the parts we operate. We architect the system so patient data is encrypted in transit and at rest, and we document the controls for your compliance team.'
      },
      {
        question: 'Can this integrate with our EHR or practice management system?',
        answer: 'Yes. We integrate the telephony layer with EHR/EMR and scheduling systems so calls can trigger appointment lookups, reminders, and record updates, using the vendor APIs where available.'
      },
      {
        question: 'Can you handle telemedicine video, not just voice?',
        answer: 'Yes — we build WebRTC-based video for telehealth with the same encryption and compliance posture as the voice side, including browser-based access with no plugins for patients.'
      }
    ]
  },
  {
    id: 'call-center-sip-usa',
    slug: 'call-center-sip-usa',
    title: 'High-Volume SIP Infrastructure for USA Call Centers',
    heroTagline: 'Call Center Infrastructure',
    description: 'Scale your USA call center on infrastructure you control. We engineer robust load balancing with Kamailio and core media handling with FreeSWITCH to eliminate SaaS per-minute fees.',
    keywords: 'USA call center SIP trunking, high volume Kamailio load balancing, FreeSWITCH call center architecture',
    benefits: ['Zero per-minute SaaS licensing fees', 'Capacity sized from load tests, not guesses', 'Real-time AI transcriptions', 'Predictive dialing integrations'],
    details: [
      {
        heading: 'What changes when a call center runs its own SIP platform',
        paragraphs: [
          'Hosted contact-center platforms charge per seat or per minute, which is convenient early on and expensive at volume. Running your own SIP infrastructure moves the cost into servers and engineering time and gives you control over routing, recording and integration with your CRM.',
          'The trade-off is that you own reliability. The design has to handle peaks, node failures and carrier problems without agents noticing.',
        ],
      },
      {
        heading: 'Core components',
        bullets: [
          'Kamailio in front for load balancing, registration handling and abuse protection.',
          'FreeSWITCH or Asterisk pools for queues, IVR, recording and bridging agents to customers.',
          'WebRTC softphones so agents work from the browser with a headset, no hardware phones required.',
          'Inbound routing by skill, language, time or customer record, and overflow to other queues or sites.',
          'Outbound dialling modes (preview, power, predictive) with pacing and abandonment controls.',
          'Recording, quality monitoring (listen, whisper, barge) and call-detail reporting.',
          'Optional real-time transcription for QA and agent assistance.',
        ],
      },
      {
        heading: 'Capacity and compliance',
        paragraphs: [
          'Capacity depends on codecs, recording and transcoding, so we load-test with realistic call mixes before launch and size nodes from measurements, not guesses. Outbound campaigns in the United States are subject to rules such as the TCPA and Do-Not-Call requirements, so dialler design includes calling-hour limits and suppression lists. Your legal team remains responsible for how you use them.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How much can a self-hosted call center platform save versus a SaaS dialer?',
        answer: 'Savings come from eliminating per-seat and per-minute licensing at scale. The break-even depends on your call volume and agent count — we build a cost model comparing your current SaaS spend against infrastructure plus support before you commit, so the decision is based on your real numbers.'
      },
      {
        question: 'Can you integrate predictive or power dialing?',
        answer: 'Yes. We build and integrate outbound dialing — predictive, power, and preview modes — with pacing controls and compliance safeguards, connected to your CRM and lead lists.'
      },
      {
        question: 'Will it integrate with our existing agent desktop and CRM?',
        answer: 'Yes. We integrate with your CRM and agent tooling through APIs and WebRTC softphones, so agents keep one screen and calls log automatically.'
      }
    ]
  },
  {
    id: 'financial-services-voip-usa',
    slug: 'financial-services-voip-usa',
    title: 'Ultra-Low Latency VoIP for Financial Services & Trading Floors in the USA',
    heroTagline: 'Financial Services',
    description: 'For USA trading floors and financial institutions, every millisecond counts. We deploy edge-optimized SIP networks built for low latency, with recording pipelines designed to support SEC and FINRA retention requirements.',
    keywords: 'financial services VoIP USA, low latency SIP trading, SEC compliant voice recording, FreeSWITCH finance',
    benefits: ['Ultra-low latency edge routing', 'Recording pipelines built for retention requirements', 'Geo-redundant, health-checked failover', 'Encrypted signaling (TLS/SRTP)'],
    details: [
      {
        heading: 'Why voice is different in financial services',
        paragraphs: [
          'Trading desks and advisory teams depend on clear, immediate voice and on keeping records of what was said. Regulators in the United States expect firms to retain certain business communications and to be able to retrieve them. The communications platform therefore has two jobs: connect people reliably and keep a trustworthy record.',
        ],
      },
      {
        heading: 'Latency, resilience and recording',
        bullets: [
          'Placing media servers and SBC or relay points close to users and carriers to keep the network path short.',
          'Codec choices (such as G.711 or Opus) balanced against bandwidth and quality.',
          'Redundant carriers and geo-redundant nodes with health checks, so a failure reroutes calls rather than dropping them.',
          'Recording of both call legs with timestamps, call identifiers and participants stored alongside the audio.',
          'Encrypted storage, access control and retention schedules configured to your records policy.',
          'Search and export tooling so compliance staff can retrieve calls without engineering help.',
        ],
      },
      {
        heading: 'What we can and cannot promise',
        paragraphs: [
          'Latency has a physical floor set by distance and carrier routing, so we measure your real paths and report the results rather than promise a fixed number. Likewise, regulatory compliance depends on how your firm configures retention and supervision, not only on the software. We build the technical controls and document them so your compliance team can evidence them.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How do you meet SEC and FINRA voice recording requirements?',
        answer: 'We build recording pipelines that capture, timestamp, encrypt, and archive calls with tamper-evident storage and retention controls, plus the audit trails compliance requires. We document the controls so your compliance team can demonstrate them to regulators.'
      },
      {
        question: 'How low can latency realistically go?',
        answer: 'By proxying media efficiently and deploying close to your users, we minimise added latency beyond the physical network path. The achievable floor depends on geography and carrier routing, which we benchmark and report honestly rather than promising a fixed number.'
      },
      {
        question: 'Can you guarantee uptime for trading-critical voice?',
        answer: 'We design geo-redundant, health-checked failover toward very high availability targets. The exact SLA depends on your carrier and infrastructure investment, which we agree with you up front.'
      }
    ]
  },
  {
    id: 'ai-voice-agents-usa',
    slug: 'ai-voice-agents-usa',
    title: 'Custom AI Voice Agents & Conversational IVR for USA Enterprises',
    heroTagline: 'AI Voice Agents',
    description: 'Replace legacy IVR menus with Conversational AI. We engineer sub-second latency voice pipelines integrating LLMs directly into your SIP trunks, providing USA enterprises with 24/7 autonomous customer service.',
    keywords: 'AI voice agents USA, conversational IVR development, LLM SIP integration, autonomous customer service AI',
    benefits: ['Low-latency streaming speech pipeline', 'Direct LLM-to-SIP integrations', '24/7 autonomous customer support', 'Dynamic CRM data fetching during calls'],
    details: [
      {
        heading: 'How a voice agent works on a phone call',
        paragraphs: [
          'A voice agent is a pipeline. The caller’s audio arrives over SIP or WebRTC, a speech-to-text service turns it into text as it is spoken, a language model decides what to say or do, and a text-to-speech service turns the reply back into audio. Everything has to happen quickly enough that the pause feels like a person thinking, not a machine processing.',
          'The telephony side matters as much as the AI side. Audio has to be streamed with low delay, interruptions (barge-in) have to be detected, and the agent has to be able to transfer the call to a human with the context so far.',
        ],
      },
      {
        heading: 'What we build',
        bullets: [
          'SIP and WebRTC connections between your phone numbers and the AI pipeline.',
          'Streaming speech recognition and synthesis with barge-in handling and silence detection.',
          'Tool calling so the agent can check an order, book a slot or look up a customer through your APIs.',
          'Warm transfer to a human agent with a summary of the conversation.',
          'Call recording, transcripts and analytics for review and improvement.',
          'Guardrails: scripted answers for sensitive topics, fallbacks when the agent is unsure and a clear way for callers to reach a person.',
        ],
      },
      {
        heading: 'Honest expectations',
        paragraphs: [
          'Voice agents handle structured, repetitive calls well: booking, status checks, qualification and after-hours answering. They are weaker on emotional, ambiguous or high-stakes conversations, which is where a human handoff belongs. We test with recorded real calls, measure response delay and task completion, and tune from that evidence. Where recording or automated calling is involved, consent and disclosure requirements vary by state and use case, and we flag these early so your legal team can review them.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How is an AI voice agent different from a traditional IVR?',
        answer: 'A traditional IVR forces callers through rigid "press 1 for…" menus. An AI voice agent understands natural speech, handles interruptions, asks follow-up questions, and completes tasks conversationally — booking, qualifying, answering — then hands off to a human with full context when needed.'
      },
      {
        question: 'What is the latency, and does it feel natural?',
        answer: 'We engineer the speech-to-text, LLM, and text-to-speech pipeline for sub-second response with interruption handling, which is the threshold where conversation stops feeling like talking to a machine. Exact latency depends on the models and integrations chosen, which we benchmark during the build.'
      },
      {
        question: 'Which AI models and voices can we use?',
        answer: 'We integrate best-in-class components — for example Deepgram for transcription, Cartesia or similar for voice, and OpenAI or other LLMs for reasoning — and choose based on your latency, quality, and cost requirements rather than locking you to one vendor.'
      }
    ]
  },
  {
    id: 'webrtc-development-usa',
    slug: 'webrtc-development-usa',
    title: 'Custom WebRTC Application Development in the USA',
    heroTagline: 'WebRTC Engineering',
    description: 'Build native, browser-based communication platforms. We engineer scalable WebRTC SFUs (Selective Forwarding Units) and MCUs to power video conferencing, telehealth, and remote collaboration tools across the USA.',
    keywords: 'WebRTC development USA, custom video conferencing engineering, SFU MCU deployment, browser based VoIP',
    benefits: ['Scalable WebRTC SFU/MCU architecture', 'Zero-install browser communication', 'Mobile and desktop cross-compatibility', 'Advanced noise suppression integration'],
    details: [
      {
        heading: 'What WebRTC gives you, and what it does not',
        paragraphs: [
          'WebRTC lets a browser or mobile app send and receive audio, video and data directly, with no plugin. It handles encryption, codec negotiation and echo cancellation. What it does not provide is signalling (how two parties find each other), NAT traversal infrastructure, or any way to scale beyond a handful of participants. Those are the parts you have to build or buy.',
        ],
      },
      {
        heading: 'The pieces of a WebRTC product',
        bullets: [
          'Signalling server (WebSocket or SIP over WebSocket) to set up and manage sessions.',
          'STUN and TURN servers such as coturn, so connections work from behind firewalls and mobile networks.',
          'An SFU (for example mediasoup, Janus or LiveKit) when more than two or three participants share media.',
          'Recording and streaming pipelines for meetings, telehealth visits or support sessions.',
          'SIP and PSTN gateways so browser users can call or receive calls from ordinary phones.',
          'Monitoring based on getStats(): bitrate, packet loss, jitter and round-trip time per participant.',
        ],
      },
      {
        heading: 'Common projects',
        paragraphs: [
          'Typical work includes browser softphones for contact centers, click-to-call widgets, telehealth video rooms, remote-support and screen-sharing tools, and live-audio features inside existing applications. We choose the simplest architecture that meets your participant counts, because a peer-to-peer design is cheaper to run than an SFU when only two people are on a call.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the difference between an SFU and an MCU, and which do I need?',
        answer: 'An SFU (Selective Forwarding Unit) forwards each participant’s stream without mixing, which scales efficiently and is right for most video conferencing. An MCU mixes streams server-side, using more CPU but less client bandwidth — useful for large broadcasts or low-power devices. We pick based on your participant counts and device mix, and often use a hybrid.'
      },
      {
        question: 'Will it work without users installing anything?',
        answer: 'Yes — WebRTC runs natively in modern browsers, so participants join from a link with no plugins or downloads. We also build native mobile integrations where you need them.'
      },
      {
        question: 'Can you integrate WebRTC with our existing SIP/PSTN phone system?',
        answer: 'Yes. We bridge WebRTC to SIP and the PSTN so browser users and phone users are on the same call, which is core to softphones and click-to-call features.'
      }
    ]
  },
  {
    id: 'hire-voip-developers',
    slug: 'hire-voip-developers',
    title: 'Hire VoIP Developers',
    heroTagline: 'Dedicated VoIP Engineering',
    description: 'Hire VoIP developers who build and run production telephony: SIP, FreeSWITCH, Kamailio, WebRTC and carrier integrations. Custom VoIP software development services, scoped to your traffic.',
    keywords: 'hire voip developers, hire voip developer, voip developers for hire, voip software development services, hire freeswitch developer, hire kamailio developer, voip development company',
    benefits: [
      'SIP, FreeSWITCH and Kamailio engineering in production',
      'New builds, audits of existing systems, and ongoing support',
      'Carrier interconnects, trunking and least-cost routing',
      'Full documentation and SIP traces handed over, so you are never locked in'
    ],
    details: [
      {
        heading: 'What our VoIP developers build',
        paragraphs: [
          'Hiring a VoIP developer is different from hiring a general web developer. The work sits close to the network: SIP signaling, RTP media, NAT, codecs and carrier behavior. Our engineers work on that layer every day. Typical work includes:'
        ],
        bullets: [
          'SIP proxies, registrars and load balancers with Kamailio, including dispatcher-based routing to media servers',
          'Media servers and call logic on FreeSWITCH: dialplans, IVR, conferencing, recording and Event Socket (ESL) applications in Python, Node.js or C',
          'Moving existing Asterisk systems to FreeSWITCH, and fixing or extending deployments that are already in production',
          'SIP trunking, carrier interconnects, number porting and least-cost routing',
          'WebRTC softphones and gateways that bridge browsers to SIP and the PSTN, with STUN/TURN',
          'CDR processing, billing and CRM integrations through APIs',
          'Docker and Kubernetes deployments, failover clusters, monitoring and load testing',
          'Connectors that put voice AI agents on real phone calls'
        ]
      },
      {
        heading: 'How an engagement works',
        paragraphs: [
          'We keep the process simple and visible, so you can judge progress from evidence rather than status reports.'
        ],
        bullets: [
          'Discovery and architecture audit: your traffic profile, carriers, existing stack, and what must not break',
          'Design and cost model: a written architecture and an estimate you can review before committing',
          'Staged build with load testing, so capacity and call quality are measured, not assumed',
          'Handover: documentation and SIP traces, so your own team can run and extend the system',
          'Optional retained support for monitoring, updates, incident response and capacity planning'
        ]
      },
      {
        heading: 'Have an existing system, or starting fresh?',
        paragraphs: [
          'Both are common. A large share of our work is debugging and extending live platforms: one-way audio, NAT problems, registration failures, SIP scanning and fraud attempts, and capacity limits. If you are starting new, we design the platform first and build it in stages.'
        ]
      },
      {
        heading: 'What to have ready before we talk',
        bullets: [
          'Your current setup, if any (PBX or platform, carriers, hosting)',
          'Rough traffic: peak concurrent calls and calls per second',
          'Integrations you need (CRM, billing, ticketing, AI services)',
          'Compliance requirements such as HIPAA, call recording rules or STIR/SHAKEN',
          'Your timeline and who on your side will own the system afterwards'
        ]
      },
      {
        heading: 'When a dedicated developer is not the right fit',
        paragraphs: [
          'If you only need phones that work for a small office, a hosted business phone service will be cheaper and simpler than custom engineering, and we will tell you so. Custom VoIP development pays off when you are building a product or platform, running at volume, need control that a hosted provider does not give you, or are tired of working around its limits.'
        ]
      }
    ],
    faqs: [
      {
        question: 'What does hiring a VoIP developer from Controva involve?',
        answer: 'We start with a short discovery and architecture audit, agree a scope and estimate in writing, then build and test in stages. You can engage us for a defined project or for ongoing retained support. The first step is a conversation about what you are building.'
      },
      {
        question: 'Which VoIP technologies do your developers work with?',
        answer: 'SIP and RTP at the protocol level, FreeSWITCH and Kamailio as the core platforms, WebRTC with STUN/TURN, carrier trunking and number porting, and the surrounding APIs, billing, monitoring and deployment tooling. We also build connectors for voice AI agents.'
      },
      {
        question: 'Can you work on a system someone else built?',
        answer: 'Yes. Auditing, debugging and extending existing platforms is a large part of our work. We usually begin with a configuration and security review so the first changes are based on evidence.'
      },
      {
        question: 'Do you only do new builds, or also support after launch?',
        answer: 'Both. After delivery we can provide retained support for monitoring, updates, incident response and capacity planning, or hand over fully so your team takes it from there.'
      },
      {
        question: 'Will we be locked in to you?',
        answer: 'No. We hand over documentation and SIP traces so your own engineers can run the system. The platforms we build on are open source, which keeps the choice of who maintains them with you.'
      },
      {
        question: 'How do I know a custom build is better than a hosted provider?',
        answer: 'It depends on volume, control and what you are building. We will give you an honest view in the first conversation, including when a hosted service is the better choice for your situation.'
      }
    ]
  },
  {
    id: 'hire-webrtc-developers',
    slug: 'hire-webrtc-developers',
    title: 'Hire WebRTC Developers',
    heroTagline: 'Real-Time Voice and Video Engineering',
    description: 'Hire WebRTC developers for WebRTC development services and consulting: browser and mobile voice and video, softphones, click-to-call and SIP gateways.',
    keywords: 'hire webrtc developers, hire webrtc developer, webrtc developers for hire, webrtc development company, webrtc softphone development, sip.js developer, webrtc to sip gateway',
    benefits: [
      'Browser voice and video with no plugins or installs',
      'WebRTC bridged to SIP and the PSTN',
      'STUN/TURN built and tuned so calls connect behind real-world NATs',
      'Production deployment, monitoring and support'
    ],
    details: [
      {
        heading: 'What our WebRTC developers build',
        paragraphs: [
          'WebRTC looks simple in a demo and gets difficult in production: firewalls, mobile networks, echo, device differences and scale. Our engineers combine WebRTC knowledge with deep SIP and telephony experience, which matters most when browsers have to talk to real phone systems.'
        ],
        bullets: [
          'Browser and mobile softphones, click-to-call and embedded calling in web products',
          'WebRTC to SIP gateways, connecting browser users to PBXs, carriers and the PSTN',
          'Video conferencing and collaboration with SFU architecture, and MCU where it is the right choice',
          'Custom signaling servers, and SIP.js or JsSIP based clients',
          'STUN and TURN (such as coturn) deployment, so media connects through restrictive networks',
          'Noise suppression and audio quality tuning',
          'Telehealth and support-desk calling flows, with compliance requirements in mind'
        ]
      },
      {
        heading: 'WebRTC development services and consulting',
        paragraphs: [
          'Some teams need a full WebRTC application built. Others need an experienced engineer to review what they already have. We do both, as a development company and as a consulting partner.'
        ],
        bullets: [
          'WebRTC application development: browser and mobile voice and video built to your requirements',
          'WebRTC consulting: architecture reviews, SFU or MCU selection, and scaling plans before you build',
          'Performance and reliability audits of an existing WebRTC product, including connection failures and audio quality',
          'TURN and STUN infrastructure design, deployment and tuning',
          'SIP and PSTN integration for WebRTC products that must reach real phone numbers'
        ]
      },
      {
        heading: 'Where WebRTC projects usually go wrong',
        bullets: [
          'No TURN server, or a poorly placed one, so some users cannot connect at all',
          'Signaling that works in testing but not behind corporate firewalls',
          'Choosing an MCU when an SFU would scale better, or the reverse',
          'No measurement of call quality, so problems are found by customers first',
          'A browser demo that was never connected to the real telephony stack'
        ]
      },
      {
        heading: 'How an engagement works',
        bullets: [
          'Discovery: what users do, what devices and networks they use, and how many join a call',
          'Architecture: client, signaling, media path and any SIP or PSTN bridge, written down before we build',
          'Staged build with testing on real-world networks, not just a fast office connection',
          'Handover with documentation, plus optional retained support'
        ]
      }
    ],
    faqs: [
      {
        question: 'When should I hire a WebRTC developer rather than use a ready-made video service?',
        answer: 'A hosted video or calling API is a good starting point for many products. A custom WebRTC build makes sense when you need control over media, costs at volume, tight integration with your own phone system, or features a hosted service does not offer.'
      },
      {
        question: 'Can you connect WebRTC to our existing phone system?',
        answer: 'Yes. We bridge WebRTC to SIP and the PSTN so browser users and phone users share the same call. That is the basis of softphones and click-to-call.'
      },
      {
        question: 'Do you handle STUN and TURN servers?',
        answer: 'Yes. We deploy and tune STUN and TURN so calls connect through firewalls and NAT, which is one of the most common causes of WebRTC calls failing for some users.'
      },
      {
        question: 'Will users need to install anything?',
        answer: 'No. WebRTC runs natively in modern browsers, so participants join from a link. We can also build native mobile integrations when you need them.'
      },
      {
        question: 'Do you work on existing WebRTC applications?',
        answer: 'Yes. We debug connection failures, audio problems and scaling limits in existing applications, and extend them with new features or SIP integration.'
      }
    ]
  }
];