import type { ServiceDetail } from '@/data/content';

/* Longer-form copy for pages that were mostly layout. Keep every statement
   factual: describe what Controva does and how it works, never invent clients,
   numbers or results. */

export const aboutSections: ServiceDetail[] = [
  {
    heading: 'What Controva does',
    paragraphs: [
      'Controva LLC is an engineering company that designs, builds and operates voice infrastructure. Our core work is SIP and VoIP platforms built on open-source software (Kamailio, FreeSWITCH, Asterisk, OpenSIPS and RTPengine), WebRTC applications for browsers and mobile, and AI voice agents that answer or place phone calls.',
      'We also build the web applications and integrations around those systems, such as dashboards, CRMs and customer portals, because a phone system is only useful when it connects to the rest of a business.',
    ],
  },
  {
    heading: 'How we work',
    bullets: [
      'We read before we build. For an existing system, that means your configuration, logs and real SIP traces before any change is proposed.',
      'We keep architecture simple. A design with fewer moving parts is cheaper to run and easier for your own team to maintain.',
      'We test with real calls. Load tests, failover tests and call-quality measurements come before launch.',
      'We document and hand over. Configuration lives in version control and your team receives a runbook, so you are never locked out of your own infrastructure.',
      'We say when a custom build is not the right answer. A hosted platform is sometimes the better choice, and we will tell you.',
    ],
  },
  {
    heading: 'What we publish',
    paragraphs: [
      'Our engineering blog contains more than 130 guides written from hands-on work: SIP and SDP explained, setting up coturn, FreeSWITCH and Kamailio tutorials, VoIP quality and latency, call-detail records, and comparisons of open-source and hosted telephony. We publish them so that engineers evaluating a project can judge how we think before they contact us.',
    ],
  },
  {
    heading: 'Who we work with',
    paragraphs: [
      'Our clients are typically product teams, contact-center operators, telecom resellers and businesses that have outgrown per-minute hosted pricing. Engagements range from a focused audit of an existing FreeSWITCH or Kamailio deployment to a full platform build. We work remotely with clients in the United States, the United Kingdom and elsewhere.',
    ],
  },
];

export const contactSections: ServiceDetail[] = [
  {
    heading: 'What happens after you contact us',
    bullets: [
      'We read your message and reply by email as quickly as we can.',
      'If it looks like a fit, we book a short call to understand the system, the problem and the constraints.',
      'You receive a written proposal with scope, approach, timeline and cost. We do not start work without agreed scope.',
      'For existing systems, we typically begin with a paid or scoped review of your configuration and traces so that recommendations are based on evidence.',
    ],
  },
  {
    heading: 'What to include in your message',
    paragraphs: [
      'You do not need a full specification. A few details are enough to give you a useful answer: what you are trying to do, what you run today (for example FreeSWITCH, Asterisk, a hosted provider), roughly how many concurrent calls or users you expect, and any deadline.',
      'If something is broken, include what you see: error messages, a SIP trace or the symptom, such as one-way audio or failed registrations. Please do not send passwords or private keys by email.',
    ],
  },
  {
    heading: 'Frequently asked',
    bullets: [
      'Do you work with small projects? Yes, including short audits, debugging sessions and single-feature builds.',
      'Can you take over an existing system? Yes. A large share of our work is extending and stabilising systems that someone else built.',
      'Do you provide ongoing support? Yes, on a retained basis for monitoring, updates and incident response.',
      'Which time zones do you cover? We work remotely and overlap with United States and United Kingdom business hours.',
    ],
  },
];

export const caseStudiesSections: ServiceDetail[] = [
  {
    heading: 'How we approach a project',
    paragraphs: [
      'The projects above show the range of systems we build, from telephony and real-time infrastructure to web platforms and AI automation. Each project starts the same way: define the problem in measurable terms, choose the simplest architecture that solves it, and agree up front how success will be checked.',
    ],
  },
  {
    heading: 'What we measure',
    bullets: [
      'Call quality: packet loss, jitter, round-trip time and mean opinion score (MOS) where available.',
      'Reliability: call success rate, registration stability and behaviour during node failures.',
      'Capacity: concurrent calls per node, measured with realistic codecs, recording and transcoding.',
      'Business outcomes: conversion, response time or cost per call, compared against a baseline taken before the change.',
    ],
  },
  {
    heading: 'Read the engineering behind it',
    paragraphs: [
      'If you want to see how we think about these problems, our blog covers the techniques in detail, including SIP troubleshooting, load balancing with Kamailio, WebRTC connectivity with coturn, call-detail records, and the trade-offs between open-source telephony and hosted platforms.',
    ],
  },
];
