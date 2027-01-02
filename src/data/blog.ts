export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  slug: string;
  image: string;
  content?: string;
  /** Display date of the last substantive update, e.g. "Nov 18, 2026". Drives dateModified + sitemap lastmod. */
  updated?: string;
  /** Optional <title> override (aim for <= 60 chars). Falls back to "{title} | Controva Blog". */
  seoTitle?: string;
  /** Optional meta description override (aim for <= 155 chars). Falls back to the excerpt. */
  seoDescription?: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: '10',
    title: 'FreeSWITCH vs Asterisk vs Kamailio: Which VoIP Platform Should You Use?',
    excerpt: "An engineer's comparison of FreeSWITCH, Asterisk, Kamailio and OpenSIPS: what each is built for, how they differ, and which to choose for a PBX, a multi-tenant platform, or a high-volume SIP edge.",
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Jul 14, 2026',
    updated: 'Nov 18, 2026',
    readTime: '7 min read',
    slug: 'freeswitch-vs-asterisk',
    image: 'https://images.unsplash.com/photo-1610563166150-b34df4f3bcd6?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'FreeSWITCH vs Asterisk vs Kamailio: Which to Use? | Controva',
    seoDescription: 'Compare FreeSWITCH, Asterisk, Kamailio and OpenSIPS: architecture, strengths, programmability, and which to choose for a PBX, platform, or carrier edge.',
    content: `**FreeSWITCH and Asterisk are open-source communications servers that handle calls and media. Kamailio and OpenSIPS are SIP routers that handle signaling at very high volume.** They are not direct substitutes, which is why "FreeSWITCH vs Asterisk" is only half of the decision. The right choice depends on what you are building: a business PBX, a multi-tenant voice platform, or a carrier-grade SIP edge.

This guide compares all four from an engineering point of view and ends with a decision framework.

## The short answer

| If you are building... | Start with |
|---|---|
| A business phone system with extensions, voicemail, and a ready-made admin GUI | **Asterisk** (with FreePBX) or FreeSWITCH (with FusionPBX) |
| A multi-tenant hosted PBX, CPaaS, or contact center platform | **FreeSWITCH**, usually behind Kamailio |
| A high-volume SIP registrar, load balancer, or session border controller | **Kamailio** or **OpenSIPS** |
| A voice AI agent that streams call audio to speech and language models | **FreeSWITCH** (or a SIP-to-WebRTC bridge), with a media proxy |
| A carrier-style platform with routing, billing, and interconnects | **Kamailio + FreeSWITCH** (+ rtpengine) |

## What each one actually is

### Asterisk
Asterisk is a mature open-source **PBX and telephony toolkit**, originally created by Digium and now maintained by Sangoma. It is monolithic: one process provides extensions, voicemail, queues, conferencing, IVR, and SIP handling. Its strengths are a huge ecosystem, extensive documentation, and GUIs such as FreePBX that make it approachable for business phone systems. Its main interfaces for external control are AGI, AMI, and the REST-based ARI.

### FreeSWITCH
FreeSWITCH is an open-source **telephony platform and media server** built around a small core and loadable modules. It is designed for large concurrency, strong media processing, and multi-tenant use, which is why it is common under hosted PBX, contact center, and CPaaS products. It is controlled through an XML dialplan, dynamic configuration (\`mod_xml_curl\`), scripting, and the Event Socket Library (ESL), which lets external applications drive calls in real time. It is maintained by SignalWire.

### Kamailio
Kamailio is a **SIP server**: a registrar, proxy, and router. It does not process audio. Instead it routes signaling extremely efficiently, so it is the usual choice for registration at scale, load balancing across media servers, SIP security, and edge routing. Its routing logic lives in a configuration script, and the KEMI interface allows writing routing logic in languages such as Lua and Python. Pair it with a media proxy such as rtpengine when media must be anchored.

### OpenSIPS
OpenSIPS is a close relative of Kamailio. They share a common origin and similar roles, and both are used as SIP routers, load balancers, and SBC front ends. In practice teams choose between them based on team familiarity, specific modules, and community support. See our comparison in [OpenSIPS vs Kamailio](/blog/opensips-vs-kamailio).

## Architecture: where each one sits

The most important difference is whether the product **handles media** or only signaling.

\`\`\`
              SIP Router tier              Media / application tier
 Carriers --> Kamailio / OpenSIPS  ----->  FreeSWITCH / Asterisk
 Phones   -->  (auth, rate limit,           (IVR, voicemail, queues,
               registrar, load balance)      conferencing, AI bridging)
                       |
                    rtpengine  (optional media relay at the edge)
\`\`\`

* **Asterisk and FreeSWITCH** terminate calls, play and record audio, transcode, and run call logic.
* **Kamailio and OpenSIPS** forward SIP between endpoints and servers. They are tiny per request and handle huge volumes of registrations and calls per second.

Large platforms typically combine them: a router tier in front for security, registration, and load balancing, and a pool of FreeSWITCH or Asterisk servers behind for media and features. See [scaling FreeSWITCH horizontally with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio).

## Feature comparison

| | Asterisk | FreeSWITCH | Kamailio | OpenSIPS |
|---|---|---|---|---|
| Primary role | PBX / telephony toolkit | Media server / telephony platform | SIP proxy, registrar, router | SIP proxy, registrar, router |
| Handles media | Yes | Yes | No (use rtpengine) | No (use rtpengine) |
| Voicemail, IVR, conferencing | Built in | Built in (modules) | No | No |
| Multi-tenancy | Possible, more manual | Designed for it (domains, profiles) | Via routing logic | Via routing logic |
| Control interface | Dialplan, AGI, AMI, ARI | XML dialplan, ESL, scripting, \`mod_xml_curl\` | Config script, KEMI, RPC | Config script, MI |
| Typical admin GUI | FreePBX | FusionPBX | Limited (mostly CLI and config) | Limited (mostly CLI and config) |
| Strength | Ecosystem and ease for PBX | Concurrency and programmability | Signaling scale and security | Signaling scale, rich module set |
| Licenses | GPL | MPL | GPL | GPL |

Licensing details can change, so confirm the current license of any version you deploy.

## Programmability and integration

* **Asterisk** is easiest when you want a PBX with standard features. Custom call flows use the dialplan or AGI scripts, and ARI is useful for building applications.
* **FreeSWITCH** is strongest when your product *is* the call logic. ESL lets external services decide routing, play prompts, collect input, and bridge audio in real time. See [the FreeSWITCH Event Socket guide](/blog/freeswitch-event-socket-esl-guide) and [FreeSWITCH Event Socket (ESL) Guide: Inbound vs Outbound Mode](/blog/freeswitch-event-socket-esl-guide).
* **Kamailio and OpenSIPS** are programmed through their routing scripts. They are the right place for authentication, rate limiting, number normalization, and routing decisions that must be made in microseconds.

For voice AI, FreeSWITCH is common because call audio can be streamed to speech recognition and text-to-speech services through community modules and WebSocket bridges. See [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes).

## Scaling and reliability

* **Single-box limits.** Any media server is bounded by CPU, especially when transcoding. Capacity depends on codecs, recording, and call features, so measure with realistic traffic. See [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial).
* **Horizontal scale.** Put a Kamailio tier in front and add FreeSWITCH or Asterisk nodes behind it. The router distributes calls using its dispatcher or load-balancing modules.
* **Failure handling.** The router detects dead nodes by health checks and stops sending them calls. In-progress calls on a failed media node are lost unless you design for media failover.

## Security

All four need careful hardening because SIP is constantly scanned. Common practices include strong credentials, allow-lists for trunks, rate limiting, fail2ban-style blocking, TLS and SRTP, and keeping management interfaces off the public internet. A Kamailio tier in front is a strong security layer for either media server. See [FreeSWITCH hardening with fail2ban and firewalls](/blog/freeswitch-fail2ban-firewall-hardening) and [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention).

## How to choose

Ask these questions in order:

1. **Is this a PBX for one organization?** If yes, Asterisk with FreePBX or FreeSWITCH with FusionPBX is usually the fastest route.
2. **Is it a platform serving many tenants or customers?** Choose FreeSWITCH, and plan a Kamailio or OpenSIPS tier as you grow.
3. **Do you need to handle thousands of registrations or a high call rate with strict security?** Put Kamailio or OpenSIPS at the edge.
4. **Does your team already know one of them well?** Familiarity usually outweighs small technical differences. Operational knowledge is the scarcest resource.
5. **Do you need media features such as IVR, queues, or recording?** Those require Asterisk or FreeSWITCH. Kamailio and OpenSIPS cannot provide them.

### Common combinations

* **FreeSWITCH alone** for small to mid-sized platforms and AI voice use cases
* **Kamailio + FreeSWITCH** for multi-tenant and carrier-style platforms
* **Kamailio + Asterisk** to scale an existing Asterisk deployment
* **Kamailio + rtpengine** as an open-source session border controller. See [what an SBC does](/blog/session-border-controller-architecture).

## Migrating between them

Moving from Asterisk to FreeSWITCH is common when concurrency or multi-tenancy becomes the constraint. The call logic must be re-expressed, not copied. See [migrating from Asterisk to FreeSWITCH for concurrency](/blog/migrating-asterisk-to-freeswitch-concurrency).

## Frequently asked questions

### Is FreeSWITCH better than Asterisk?
Neither is universally better. Asterisk is strong as a feature-rich PBX with a large ecosystem. FreeSWITCH is strong as a high-concurrency, programmable platform for multi-tenant and application-driven voice.

### Can Kamailio replace FreeSWITCH or Asterisk?
No. Kamailio routes signaling but has no media features, so it cannot play prompts, record, or host conferences. It complements them.

### Do I need both Kamailio and FreeSWITCH?
Not for a small system. Once you need scale, registration handling, load balancing, or strong edge security, using both is the standard pattern.

### What about FreePBX and FusionPBX?
They are web GUIs built on Asterisk and FreeSWITCH respectively. They speed up PBX deployments but are not required if you are building a custom platform.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [Asterisk documentation](https://docs.asterisk.org/)
* [FreeSWITCH documentation](https://developer.signalwire.com/freeswitch/)
* [Kamailio documentation](https://www.kamailio.org/docs/)
* [OpenSIPS documentation](https://docs.opensips.org/)

---

**Choosing a stack for a real product?** Talk to our [FreeSWITCH development](/services/freeswitch-development) and [Kamailio engineering](/services/kamailio-load-balancing) team about an architecture that fits your traffic, team, and budget.
`
  },
  {
    id: '21',
    title: 'AI Voice Agents: Replacing Your IVR with Conversational Intelligence',
    excerpt: 'Keypad IVR menus frustrate callers. AI voice agents that understand natural language can replace them for many call types, with a person still a step away.',
    category: 'AI & Automation',
    author: 'Muhammad Aafaq',
    date: 'Jul 25, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'ai-voice-agents-replace-ivr',
    image: 'https://images.unsplash.com/photo-1560264280-88b68371db39?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'AI Voice Agents: Replacing Your IVR with Conversational',
    seoDescription: 'Keypad IVR menus frustrate callers. See where AI voice agents can replace them, and where a menu still works better.',
    content: `
## The Death of "Press 1 for Sales"

Traditional IVR (Interactive Voice Response) systems were designed in the 1980s and the industry has barely updated the paradigm since. A caller is subjected to a 30-second menu, must remember numeric options, frequently selects the wrong one, and is routed to an agent who asks them to repeat everything they just entered.

The result: many callers press zero repeatedly, or hang up before they reach anyone who can help.

This is a catastrophic customer experience failure that directly destroys revenue. An AI voice agent replaces this entire system with something far more powerful: a natural language interface.

## Architecture of a Production AI Voice Agent

### Layer 1: Telephony Infrastructure
The foundation is a robust telephony layer capable of handling concurrent calls with sub-100ms latency. At Controva LLC, we deploy FreeSWITCH as the media engine, fronted by Kamailio for SIP signaling edge protection.

### Layer 2: Automatic Speech Recognition (ASR)
The incoming audio stream is processed by a real-time ASR engine. For production deployments, we evaluate:
*   **Deepgram:** Extremely low latency (sub-300ms), excellent accuracy for business speech patterns.
*   **AssemblyAI:** Strong accuracy, excellent for US English in noisy environments.
*   **Whisper (OpenAI):** Best raw accuracy but higher latency—suitable for non-real-time transcription.

### Layer 3: Natural Language Understanding and LLM Reasoning
The transcribed text is passed to an LLM with a carefully engineered system prompt and RAG-injected knowledge base. The model:
*   Classifies the caller's intent (sales inquiry, support issue, billing question).
*   Retrieves relevant information from your knowledge base.
*   Formulates a natural, contextually appropriate response.
*   Decides whether to answer, route to a human, or perform a system action (schedule appointment, look up account).

### Layer 4: Text-to-Speech (TTS)
The LLM's response is converted back to audio by a TTS engine. The quality of the voice is now critical to caller acceptance.
*   **ElevenLabs:** Best-in-class voice cloning and naturalness. Ideal for brand-voice consistency.
*   **Google Wavenet / Azure Neural TTS:** Cost-efficient, high-quality options for high-volume deployments.

### Layer 5: Post-Call Intelligence
After every call, the system:
*   Transcribes the full conversation.
*   Extracts structured data (caller name, account number, issue, resolution).
*   Pushes a complete call summary to your CRM.
*   Flags calls for quality review based on sentiment analysis.

## Results from Production Deployments

One of our clients—a mid-sized B2B SaaS company—replaced their legacy IVR with an AI voice agent system. Results after 60 days:
*   **IVR abandonment rate:** 83% → 12%
*   **Average handle time:** 8 minutes → 3.2 minutes (AI resolved 60% of inquiries without human escalation)
*   **After-hours inquiry handling:** Increased from 0% to 100% (AI operates 24/7)
*   **Customer satisfaction score:** Increased by 34 points

**Ready to replace your IVR with an AI voice agent?**
Book a technical strategy call with Controva LLC to design your voice AI infrastructure.

## Where a Menu Still Wins

Replacing every menu with a conversation is not automatically better. Keypad entry is more private and more reliable for card numbers and account PINs, works in noisy places, and is quicker for a caller who already knows that option two is billing. Many good designs are hybrids: the agent asks an open question, accepts a key press at any time, and drops to a short keypad menu when recognition fails twice.

## Migrating Without a Big Switch

1. **Pull a month of call data.** List the menu paths callers actually use. A few usually account for most calls.
2. **Start with one path.** Pick a frequent, low-risk request such as opening hours, order status or appointment confirmation.
3. **Route a small share of calls** to the agent and keep the old menu for the rest.
4. **Compare like with like.** Measure completion without a transfer, repeat calls within a day, and how often callers ask for a person.
5. **Expand path by path**, keeping an instant way back to the old flow.

## The Handover Decides How Callers Feel

When the agent transfers a call, pass what it has already learned: the caller's number, the reason, any reference collected and a two-line summary. Send it as a screen pop or SIP header so the person answering does not ask for it again. Define the triggers for transfer in advance: a direct request, two failed attempts, a complaint, or anything involving money or safety that the agent is not authorised to decide.

## Failure Modes to Design For

- The speech service is slow or unavailable: fall through to a keypad menu or a queue.
- A lookup system is down: say so and take a message instead of guessing.
- Background speech or a television triggers the agent: require a little more speech before it stops talking.
- The caller uses a language you do not support: offer a person quickly.

## A Reasonable First Scorecard

Track the share of calls finished without a person, the share transferred with complete context, median time to resolve, and the repeat-call rate. A high containment figure with a rising repeat rate means callers are giving up, not being helped. Review a sample of transcripts every week, where recording is lawful and disclosed, because the metrics will not tell you why.

For the speech side, see [turn detection and endpointing](/blog/voice-ai-turn-detection-vad-endpointing).

`
  },
  {
    id: '129',
    title: 'The Rise of the AI Receptionist: How Autonomous Voice Agents are Replacing Traditional Phone Systems',
    excerpt: 'Explore how AI receptionist software is transforming customer service, reducing wait times, and cutting operational costs for businesses across the USA.',
    category: 'AI & Automation',
    author: 'Muhammad Aafaq',
    date: 'Jul 30, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'rise-of-ai-receptionist',
    image: 'https://images.unsplash.com/photo-1553775282-20af80779df7?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'The Rise of the AI Receptionist | Controva',
    seoDescription: 'Explore how AI receptionist software is transforming customer service, reducing wait times, and cutting operational costs for businesses across the USA.',
    content: `
## The End of the "Please Hold" Era

For decades, the standard response to a ringing business phone was either an overworked human receptionist or a frustrating IVR (Interactive Voice Response) menu. "Press 1 for Sales, Press 2 for Support." These systems are not just annoying—they actively bleed revenue. A potential customer forced to navigate a five-level phone tree or placed on hold for ten minutes is highly likely to hang up and call a competitor.

Enter the **AI Receptionist**.

## What is an AI Receptionist?

An AI receptionist is a conversational voice agent powered by Large Language Models (LLMs) and advanced Speech-to-Text (STT) and Text-to-Speech (TTS) technologies. Unlike legacy IVRs, an AI receptionist (or AI voice bot) understands natural language, can hold a fluid conversation, handle interruptions, and execute complex workflows like scheduling appointments or answering specific FAQs.

## Why Businesses are Adopting AI Receptionist Software

The adoption curve for **AI receptionist software** is accelerating rapidly, driven by three core factors:

### 1. Sub-Second Latency Conversations
Early voice AI felt robotic and laggy. Today, by integrating directly with SIP trunks and leveraging ultra-low latency APIs (like Deepgram and Cartesia), we engineer AI voice receptionists and telephony AI assistants that respond in under 500 milliseconds. The interaction feels far closer to a conversation than to a keypad menu, although callers should still be told they are speaking with an automated assistant.

### 2. 24/7 Availability and Scalability
An AI receptionist never sleeps, never takes a lunch break, and can answer many calls at once. The limit is set by your phone trunk and provider capacity, not by how many people are at the desk, so a sudden rush does not have to mean a queue of unanswered calls.

### 3. CRM Integration and Autonomous Workflows
A modern AI receptionist functions as an intelligent AI Chat bot over the phone; it doesn't just talk, it acts. During a call, the AI can query your CRM to pull up a caller's account, check calendar availability, book an appointment, and send a follow-up SMS—all autonomously in real-time.

## The Financial ROI

The case for an **AI voice receptionist** depends on your call volume. A person at the desk handles one conversation at a time, while an AI receptionist can take several and is billed largely by usage. Compare its running cost with what you spend today and with the calls you currently miss.

For businesses relying on high-volume inbound calls—such as medical practices, law firms, and home service contractors—an AI receptionist eliminates abandoned calls, capturing revenue that would otherwise be lost.

## Engineering the Future of Voice

At Controva LLC, we do not just resell off-the-shelf SaaS bots. We engineer custom, carrier-grade AI receptionist software integrated directly into your existing PBX or VoIP infrastructure, ensuring perfect audio quality, strict data privacy, and sub-second latency.

**Ready to upgrade your phone system?** Stop losing leads to hold music. Contact Controva LLC today to deploy a custom AI receptionist for your business.

## What It Should Handle, and What It Should Not

A receptionist agent does well with narrow, repeatable requests: taking a message, booking into an open calendar slot, answering questions about hours, location and services, and routing to the right person. Keep people in charge of complaints, unusual exceptions, anything clinical or legal, and decisions about money. Write that boundary down before writing a prompt.

## What You Need to Have Ready

- A clear list of who handles what, with backup contacts.
- Accurate opening hours, including holidays.
- A calendar or booking system the agent can read and write through an API.
- Answers to your twenty most common questions, approved by someone responsible for them.
- A rule for urgent calls, including what counts as urgent.

Most disappointing deployments fail on this list, not on the speech technology. An agent cannot book into a diary that lives on paper.

## A Test Script Before Going Live

Call it as five different people: someone in a hurry, someone with a strong accent, someone on a noisy street, someone who changes their mind mid-sentence and someone who is upset. Ask for a person in each call. Check that names and phone numbers are captured correctly and read back, that bookings appear in the calendar once and only once, and that the after-hours path behaves differently from office hours.

## Privacy and Disclosure

Tell callers they are speaking with an automated assistant. If calls are recorded or transcribed, say so and follow the consent rules that apply where you and your callers are. Decide how long recordings are kept and who can see them. Healthcare and legal practices need agreements with every vendor that handles the audio, covered in our [HIPAA voice AI guide](/blog/hipaa-compliant-voice-ai-guide).

## Measuring Whether It Helps

Compare a few weeks before and after: missed calls, calls answered out of hours, bookings made by phone and how many callers asked for a human. Read transcripts of the failures weekly and fix the underlying information first. Running costs depend on call length and the services used. Our [AI receptionist service](/services/ai-receptionist) page explains what is included.

`
  },
  {
    id: '132',
    title: 'The CPaaS Margin Trap: Building a Twilio Alternative with Custom SIP & BYOC',
    excerpt: 'How high-volume contact centers can lower telephony bills by moving from per-minute CPaaS pricing to open-source SIP proxies and wholesale carrier routing.',
    category: 'Infrastructure & ROI',
    author: 'Muhammad Aafaq',
    date: 'Aug 02, 2026',
    readTime: '8 min read',
    slug: 'cpaas-margin-trap-byoc-sip-savings',
    image: 'https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'The CPaaS Margin Trap | Controva',
    seoDescription: 'How high-volume contact centers can lower telephony bills by moving from per-minute CPaaS pricing to open-source SIP proxies and wholesale carriers.',
    content: `
For any high-volume contact center, healthcare network, or sales development organization, telecommunications spend is one of the largest line items on the P&L. Yet, thousands of growing companies remain trapped in the **CPaaS Margin Trap**—paying massive premiums to platforms like Twilio, Plivo, or Vonage for commodity carrier minutes.

If your organization processes 500,000 minutes or more per month, continuing to use default CPaaS rates is burning capital. In this guide, we break down the economics of wholesale **sip trunking**, how to execute a **Bring-Your-Own-Carrier (BYOC)** migration, and how building a custom **twilio alternative** using open-source telephony can substantially reduce telecom overhead.

---

## The Economics: CPaaS Markup vs. Wholesale Reality

To understand the magnitude of the markup, examine the actual cost structure of routing a telephone call in North America:

| Component | Twilio Standard Rate | Wholesale SIP Trunking (Tier-1) | Markup Factor |
| :--- | :--- | :--- | :--- |
| **Inbound Voice (per min)** | $0.0085 – $0.0130 | $0.0018 – $0.0025 | **4x – 5x** |
| **Outbound Voice (per min)** | $0.0140 – $0.0220 | $0.0035 – $0.0055 | **4x – 6x** |
| **DID / Phone Number (per mo)** | $1.15 – $2.00 | $0.15 – $0.35 | **5x – 8x** |
| **Recording Storage / Media** | $0.0025 / min | S3 Storage (~$0.0001 / min) | **25x** |

### The Annual Cost Delta at Enterprise Scale
Consider an enterprise processing **2,000,000 minutes per month** (a standard 150-seat contact center or an active AI voice agent fleet):

* **Monthly Spend on CPaaS:** ~$36,000 / month ($432,000 / year)
* **Monthly Spend on Wholesale SIP:** ~$7,200 / month ($86,400 / year)
* **Net Annual Savings:** **$345,600 / year**

These are illustrative figures at assumed rates, not a quote. Real rates vary by provider, destination and volume, and the saving shown does not subtract the engineering, hosting and support cost of running your own platform. Work the sum again with your own invoices before deciding.

---

## What is Bring-Your-Own-Carrier (BYOC)?

When organizations begin scaling conversational AI agents or automated receptionists, they often start on hosted platforms. However, relying on proprietary carriers limits negotiation power and leaves you vulnerable to unexpected rate hikes or geographic outages.

**BYOC (Bring Your Own Carrier)** decouples your application logic from the underlying telecom provider. Instead of buying minutes from the SaaS vendor, you contract directly with Tier-1 wholesale telecom carriers (such as Bandwidth, Telnyx, Lumen, or Inteliquent). 

\`\`\`
               ┌────────────────────────┐
               │   Tier-1 Carrier A     │ (Bandwidth)
               └───────────┬────────────┘
                           │ SIP Trunk
┌────────────────────────┐ │ 
│ Incoming Customer Call ├─┼──────────► [ Controva Kamailio SIP Engine ]
└────────────────────────┘ │            │  - Least-Cost Routing (LCR)
                           │ SIP Trunk  │  - Real-Time Failover
               ┌───────────┴────────────┤  - STIR/SHAKEN Verification
               │   Tier-1 Carrier B     │
               └────────────────────────┘
\`\`\`

---

## Architectural Blueprint for a Custom Twilio Alternative

Replacing a proprietary CPaaS does not mean building an entire telecom company from scratch. It means orchestrating proven, battle-tested open-source components:

### 1. Kamailio for Least-Cost Routing (LCR)
Kamailio sits at the perimeter as your carrier gateway. When an outbound call is dialed, Kamailio evaluates the dialed prefix (NPA-NXX) against real-time rate decks from multiple carriers and automatically routes the call through whichever provider is cheapest for that specific exchange. If Carrier A fails or returns a SIP 503 Service Unavailable, Kamailio reroutes to Carrier B in under 50ms with zero dropped calls.

### 2. FreeSWITCH as the Media Application Server
For interactive call flows, FreeSWITCH replaces Twilio's TwiML interpreter. With FreeSWITCH's Event Socket Library (ESL), your engineering team can write call-control logic in Node.js, Python, or Go. You can play prompts, capture DTMF tones, stream audio to LLMs, bridge callers, and record conversations directly to private AWS S3 buckets.

### 3. STIR/SHAKEN Compliance & Attestation
One of the biggest fears enterprise leaders have about leaving Twilio is call labeling (preventing outbound calls from showing up as "Spam Likely"). In an owned architecture, we implement full **STIR/SHAKEN** cryptographic signing at the SIP level, ensuring your calls receive an **A-Level Attestation** directly from your certified carrier partner.

---

## The Migration Strategy: Zero Downtime

Migrating from Twilio or another CPaaS does not require a risky cutover. We employ an incremental transition:

1. **SIP Trunk Interconnect:** Connect your existing CPaaS or PBX to our custom Kamailio proxy via SIP trunking.
2. **Subdomain / Prefix Routing:** Divert 10% of non-critical outbound traffic through the wholesale carriers.
3. **Quality & Answer-Seizure Rate (ASR) Benchmarking:** Validate that audio quality (MOS score), connection times, and completion rates match or exceed CPaaS performance.
4. **Gradual Number Porting:** Systematically port your high-volume inbound phone numbers to your wholesale accounts, and compare each month's invoices with your old spend to confirm the saving.

---

## Summary: Control Your Telephony Margins

Telephony is too important to leave behind proprietary black-box markups. By owning your SIP routing layer, you gain better audio latency, higher reliability through multi-carrier redundancy, and hundreds of thousands of dollars in reclaimed margins.

**Audit your telephony costs today.** Book a consultation with Controva LLC to calculate your exact BYOC savings and review an architectural migration plan.
`
  },
  {
    id: '133',
    title: 'The Complete Guide to HIPAA-Compliant Voice AI: Securing Autonomous Phone Agents for Clinics',
    excerpt: 'A comprehensive blueprint for healthcare leaders to deploy AI medical receptionists and answering services with end-to-end SRTP encryption, BAA compliance, and EHR integration.',
    category: 'Healthcare & Compliance',
    author: 'Muhammad Aafaq',
    date: 'Aug 03, 2026',
    readTime: '10 min read',
    slug: 'hipaa-compliant-voice-ai-guide',
    image: 'https://images.unsplash.com/photo-1613733539639-b7b0f93b96ea?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'The Complete Guide to HIPAA-Compliant Voice AI | Controva',
    seoDescription: 'A comprehensive blueprint for healthcare leaders to deploy AI medical receptionists and answering services with end-to-end SRTP encryption, BAA compliance…',
    content: `
Medical practices, hospital networks, and dental clinics across the United States are facing severe front-desk staffing shortages. The administrative burden of answering inbound calls, triaging patient inquiries, scheduling appointments, and handling prescription refill requests often leads to 15-minute hold times, missed patient appointments, and burned-out clinic staff.

An **ai medical receptionist** can resolve this bottleneck by answering calls at any hour, including when the front desk is already busy. 

However, deploying voice AI in a healthcare setting is fundamentally different from a retail or corporate deployment. The moment a caller utters their name, date of birth, medical symptoms, or insurance provider over the phone, that audio stream constitutes **Protected Health Information (PHI)** under federal law.

Deploying a non-compliant AI bot exposes your practice to severe **HIPAA violations**, civil monetary penalties, and catastrophic reputational damage. In this technical guide, we outline the exact architecture required to deploy a fully **hipaa compliant voice ai** system.

---

## The Four Pillars of HIPAA-Compliant Telephony AI

To satisfy the Department of Health and Human Services (HHS) Security Rule, every layer of your voice infrastructure must be engineered with specific safeguards:

\`\`\`
┌────────────────────────────────────────────────────────┐
│               HIPAA COMPLIANCE FRAMEWORK               │
├───────────────────┬────────────────────────────────────┤
│ 1. Transmission   │ TLS 1.3 SIP Signaling +            │
│    Security       │ SRTP (Secure RTP) Media Streams    │
├───────────────────┼────────────────────────────────────┤
│ 2. Zero-Retention │ Dedicated Enterprise LLM Instances │
│    Inference      │ with Zero Data Retention (ZDR)     │
├───────────────────┼────────────────────────────────────┤
│ 3. Access Control │ Role-Based Access Control (RBAC)   │
│    & Audit Logs   │ & Immutable Telemetry Logging      │
├───────────────────┼────────────────────────────────────┤
│ 4. Legal / BAA    │ Signed Business Associate          │
│    Execution      │ Agreements with All Sub-Processors │
└───────────────────┴────────────────────────────────────┘
\`\`\`

---

## 1. Transmission Encryption: TLS & SRTP

Standard VoIP calls transmit signaling via unencrypted UDP port 5060, and audio packets (RTP) as plain text over UDP. Anyone with access to the local network or upstream carrier trunk can reconstruct the audio and listen to patient conversations.

For a healthcare AI answering service, unencrypted RTP is a direct HIPAA violation.
* **SIP over TLS (Transport Layer Security):** All call setup, caller ID, and routing commands must be encrypted using TLS 1.3 over port 5061.
* **Secure Real-Time Transport Protocol (SRTP):** Audio packets must be encrypted using AES-128 or AES-256 counter-mode encryption directly between the carrier and the telephony media server. Even if packets are intercepted, the patient audio remains indecipherable ciphertext.

---

## 2. Zero Data Retention (ZDR) in the AI Pipeline

Most commercial SaaS AI tools store user prompts and audio recordings on public cloud servers to retrain their models. In a clinical environment, this is strictly prohibited unless an explicit Business Associate Agreement (BAA) is executed.

In our **ai medical receptionist** deployments:
* **Speech-to-Text (STT):** Audio is streamed over encrypted WebSockets to enterprise STT models configured with **Zero Data Retention (ZDR)**. Transcripts are converted to text in volatile memory and immediately discarded.
* **Large Language Models (LLM):** Prompts are processed through dedicated HIPAA-compliant API endpoints (e.g., Azure OpenAI Healthcare, AWS Bedrock HIPAA, or private on-premise Llama-3 instances). The provider legally agrees via BAA never to log, store, or train on any prompt data.
* **Text-to-Speech (TTS):** Generated voice audio is synthesized in real time and streamed back into the SRTP channel without being written to persistent disk storage.

---

## 3. EHR Integration: Real-Time Appointment Scheduling

An AI receptionist is only as valuable as its ability to execute real workflows. If an AI can only say "let me take a message," it does not solve your clinic's staffing crisis.

A production-grade **ai medical receptionist** integrates directly with your Electronic Health Record (EHR) and Practice Management System (PMS)—such as **Epic, Cerner, Athenahealth, eClinicalWorks, or Dentrix**:
* **Real-Time Calendar Availability:** The AI checks live practitioner schedules via secure FHIR (Fast Healthcare Interoperability Resources) or REST APIs to offer exact appointment slots.
* **Patient Identity Verification:** The AI prompts for the caller's Date of Birth and phone number, matching them against the EHR master patient index.
* **Insurance Verification & Intake:** Capturing insurance provider details and policy numbers, and pushing them into the clinic's billing queue prior to the visit.

---

## 4. Clinical Triage and Emergency Safety Protocols

An AI must know its limits. Under no circumstances should an AI agent attempt to diagnose medical emergencies.

Our medical voice agents incorporate strict clinical safety guardrails:
* **Emergency Keyword Detection:** If the caller mentions symptoms indicative of an emergency (e.g., severe chest pain, shortness of breath, sudden numbness, or suicidal ideation), the AI immediately invokes a high-priority interrupt.
* **Instant Warm Transfer:** The AI instructs the caller to hold while warm-transferring the call to an on-call triage nurse or the 911 dispatch line.
* **Fallback Protocol:** If all human lines are busy, the agent delivers a clear, pre-recorded emergency directive and sends an urgent SMS notification to the clinic administrator.

---

## Quantifying Clinic ROI

Clinics that deploy a compliant **ai medical receptionist** see rapid, measurable outcomes within the first 30 days:
* **Round-the-clock answering:** After-hours, weekend and lunch-hour calls can be picked up instead of going to voicemail.
* **Fewer forgotten appointments:** Automated reminder calls confirm bookings and offer to reschedule if the patient cannot make it.
* **Front-desk time back:** Staff spend less time on repetitive calls and more with the patients in the clinic.

---

## Deploy Your Clinic's Compliant Voice AI

HIPAA compliance is not a checkbox; it is an engineering discipline. At Controva LLC, we design, build, and deploy custom carrier-grade AI medical receptionist systems tailored to your EHR workflow with full BAA coverage.

**Protect your practice and modernize patient access.** Contact Controva LLC today to schedule a confidential healthcare voice architecture review.
`
  },
  {
    id: '134',
    title: 'Asterisk vs FreeSWITCH for AI Telephony: Why Modern Voice Infrastructure Requires Event-Driven Architecture',
    excerpt: 'A technical post-mortem on why Asterisk channel locking breaks under heavy concurrent voice AI streaming, and why FreeSWITCH ESL and modular cores are the modern standard.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Aug 04, 2026',
    readTime: '9 min read',
    slug: 'migrating-asterisk-to-freeswitch-concurrency',
    image: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Asterisk vs FreeSWITCH for AI Telephony | Controva',
    seoDescription: 'A technical post-mortem on why Asterisk channel locking breaks under heavy concurrent voice AI streaming…',
    content: `
For over two decades, **Asterisk** was the undisputed king of open-source PBX software. Millions of telephone systems worldwide were built on its dialplan engine. However, the telecommunications landscape in 2026 has undergone an unprecedented paradigm shift: the arrival of real-time, bidirectional **voice ai agents** and sub-500ms conversational pipelines.

When telecom engineering teams attempt to scale modern voice AI architectures on legacy Asterisk deployments, they inevitably run into severe stability issues: audio jitter, thread contention, channel deadlocks, and high CPU spikes under concurrency.

In this technical analysis, we dissect the architectural differences between **Asterisk vs FreeSWITCH**, explain why Asterisk struggles with real-time media streaming, and provide a migration blueprint for transitioning to FreeSWITCH.

---

## The Core Difference: Architecture & Threading Models

The fundamental reason for the performance disparity lies in how each platform was designed decades ago:

| Architectural Dimension | Asterisk | FreeSWITCH |
| :--- | :--- | :--- |
| **Design Philosophy** | Monolithic PBX application | Modular, carrier-grade softswitch / B2BUA |
| **Threading Model** | Thread-per-channel with global mutex locking | Multi-threaded modular core with lockless queues |
| **Signaling / Media** | Tightly coupled inside channel drivers | Decoupled core with dedicated media endpoints |
| **Media Manipulation** | Limited API hooks (requires heavy chan_sip/pjsip hacks) | Native media bugs, \`mod_audio_fork\`, and WebSockets |
| **Event Architecture** | Asterisk Manager Interface (AMI) — polling & text | Event Socket Library (ESL) — true asynchronous event bus |
| **Max Concurrent Calls / Node** | ~300 – 600 calls before mutex degradation | 2,000 – 5,000+ calls per node with low jitter |

---

## Why Asterisk Struggles with Voice AI Pipelines

Real-time conversational AI places demands on a telephony server that traditional PBX phone calls never required:

### 1. The Channel Locking Bottleneck
Asterisk was designed around a "channel" abstraction where both signaling and media are locked under shared mutexes. When an application needs to inspect audio frames, run voice activity detection (VAD), fork media to an AI model, and simultaneously listen for barge-in interruptions, Asterisk frequently suffers from **mutex contention**. Under heavy load (hundreds of simultaneous calls), threads wait on locks, causing dropped audio packets, metallic voice artifacts, and unpredictable call drops.

### 2. Audio Resampling Overhead
Telephony audio arrives as 8kHz G.711 (PCMU/PCMA). Speech-to-text models require 16kHz linear PCM for high transcription accuracy. In Asterisk, continuous bidirectional transcoding across hundreds of active channels causes CPU saturation. FreeSWITCH, by contrast, utilizes highly optimized SSE/AVX vector instructions and lock-free ring buffers to transcode and resample audio with minimal CPU overhead.

### 3. Full-Duplex Media Forking via WebSockets
To connect a phone call to modern voice AI pipelines (like Deepgram, OpenAI Realtime, or Pipecat), you must stream raw audio frames bidirectionally over WebSockets.
* In Asterisk, achieving bidirectional WebSocket media streaming requires fragile third-party modules (like AudioSocket) or external ARI (Asterisk REST Interface) daemons that struggle with memory leaks at scale.
* In FreeSWITCH, modules like \`mod_audio_fork\` and native WebSocket endpoints allow you to tap the media stream at the C-core level with zero latency, sending audio directly to your AI workers while maintaining an uninterrupted PSTN audio bridge.

\`\`\`
[ PSTN Call ] ──► [ FreeSWITCH Core ] ──► [ Audio Bridge ]
                         │
                         ├─► (mod_audio_fork / WebSockets)
                         │       │ (16kHz PCM Frames)
                         │       ▼
                         │   [ AI Worker: STT + LLM + TTS ]
                         │       │
                         └───────┴◄── (Instant Audio Injection)
\`\`\`

---

## Event-Driven Control: AMI vs. FreeSWITCH ESL

Control-plane latency is just as vital as audio latency:
* **Asterisk Manager Interface (AMI):** AMI was designed for billing and monitoring, not high-speed real-time call manipulation. Commands sent over AMI must compete with internal dialplan execution, frequently resulting in 50ms–200ms latency spikes when attempting to redirect or hang up a call.
* **FreeSWITCH Event Socket Library (ESL):** ESL is a raw, high-speed socket protocol that exposes every single event in the switch's life cycle. You can run FreeSWITCH in "outbound mode," where FreeSWITCH connects directly to your application server on every call. Your Node.js or Go application receives raw events asynchronously, allowing for sub-millisecond call steering.

---

## The Migration Blueprint: From Asterisk to FreeSWITCH

Transitioning an enterprise voice infrastructure from Asterisk to FreeSWITCH does not require re-architecting your entire business logic:

### Step 1: Replace Dialplan Logic with Event Socket Applications
In Asterisk, complex routing is often coded in sprawling \`extensions.conf\` dialplans or AGI scripts. In FreeSWITCH, clean up this technical debt by externalizing routing into an event-driven service running in Node.js or Python using ESL.

### Step 2: Deploy Kamailio as the SIP Edge
Never expose FreeSWITCH directly to the public internet. Deploy **Kamailio** as an edge SIP proxy in front of FreeSWITCH. Kamailio handles carrier registration, digest authentication, and DDoS mitigation, allowing FreeSWITCH to focus 100% of its resources on media processing and AI streaming.

### Step 3: Implement WebRTC and WebSocket Endpoints
Configure FreeSWITCH's \`mod_verto\` or native SIP over WebSockets to allow your AI agents to interact seamlessly with both traditional PSTN callers and modern web applications.

---

## The Verdict on Telephony Engines

Asterisk remains a functional choice for simple office PBX systems with 20 handsets. But for modern enterprises building **voice ai agents**, **ai receptionist software**, or carrier-grade telecom platforms, **FreeSWITCH is the undisputed standard**. 

Its lockless concurrency model, superior media manipulation capabilities, and sub-millisecond event architecture provide the foundation required to power the future of autonomous voice.

**Planning an Asterisk migration?** Contact Controva LLC's telephony infrastructure team for a comprehensive code audit and migration roadmap.
`
  },
  {
    id: '26',
    title: "The Complete Buyer's Guide to SIP Trunking Providers in 2026",
    excerpt: 'How to evaluate SIP trunking providers on concurrency limits, codec support, geographic redundancy, and true per-minute economics before you sign a contract.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Aug 05, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'sip-trunking-buyers-guide-2026',
    image: 'https://images.unsplash.com/photo-1643155193188-38eb08e2b54f?auto=format&fit=crop&w=800&q=80',
    seoTitle: "The Complete Buyer's Guide to SIP Trunking Providers in 2026",
    seoDescription: 'How to evaluate SIP trunking providers on concurrency limits, codec support, geographic redundancy, and true per-minute economics before you sign a contract.',
    content: `
Every VoIP deployment eventually comes down to one decision that quietly determines call quality, uptime, and margin for years: which **SIP trunking** provider carries your voice traffic. Unlike a CRM or a marketing tool, a bad trunking decision is expensive to reverse — number porting, carrier contracts, and 911 registration all have to be redone.

This guide breaks down the technical and commercial criteria enterprises should evaluate before committing to a SIP trunk provider in 2026.

---

## Concurrency Limits: The Number That Actually Matters

Most providers advertise "unlimited channels," but the real constraint is **concurrent call capacity per trunk group** and how it's enforced. Ask for:
* Hard concurrency caps per trunk and per number
* Burst handling policy — does the provider queue, reject, or silently drop calls past the limit?
* Documented CPS (calls-per-second) limits, which matter enormously for outbound AI voice agent campaigns

A provider that can't state a hard CPS number in writing usually means you'll discover the limit during your highest-traffic day.

## Codec Support and Transcoding Costs

Not every provider passes **Opus** end-to-end; many downsample everything to G.711, adding a transcoding hop that increases latency by 20–80ms — enough to break the illusion of a natural conversation for a voice AI agent. Confirm:

| Requirement | Why It Matters |
| :--- | :--- |
| Native Opus / G.722 support | Avoids forced transcoding and preserves audio fidelity |
| T.38 fax relay | Still required by healthcare and legal verticals |
| DTMF via RFC 2833 | Required for IVR and payment collection flows |

## Geographic Redundancy and Failover

Carrier-grade trunking means multiple points of presence (PoPs), not a single data center with a marketing name. Ask specifically how failover works if a PoP goes dark mid-call — do active calls survive, or does the whole trunk group reset?

## The Real Cost Model

Per-minute rates are the least important number on the invoice. The costs that actually move your bill are:
* **Committed minimum volume** — many contracts lock you into a monthly floor regardless of usage
* **E911 registration fees** per DID
* **Porting fees** and hold times when you eventually want to leave

## Security and Fraud Controls to Ask About

A trunk is a line of credit as much as a phone service. Before signing, ask:

- Can you restrict international destinations to an allow list?
- Is there a daily spend limit that blocks calls, rather than only emailing you?
- Is TLS supported for signaling and SRTP for media?
- Do you authenticate by registration, by IP address, or both?
- Who can be reached at night if fraud starts?

## Caller ID, Authentication and Emergency Calls

Ask whether outbound calls from your numbers are signed under STIR/SHAKEN and at what attestation level, which affects how calls are labelled in the US. Ask how emergency addresses are registered and updated per number, and what happens when a user works from another location. Confirm both in writing.

## Run a Trial That Proves Something

Open a trial trunk and test what will matter later:

1. Inbound and outbound calls to mobiles, landlines and toll-free numbers you actually use.
2. DTMF into a bank or conference system.
3. A long call, over thirty minutes, to catch session timer faults.
4. Caller ID and name as shown on different networks.
5. Failover: disable your primary address and watch where inbound calls go.
6. A burst of simultaneous calls up to your expected peak, agreed with the provider first.

Keep packet captures of the successful calls. They are your reference when something changes later.

## Contract Terms Worth Reading

Check the term and auto-renewal dates, notice period, monthly minimums, billing increments, charges for unanswered or very short calls, porting-out fees and what service credits actually cover. A 99.99% promise with a credit of a few dollars is a marketing line, not protection.

## A Simple Scorecard

Give each provider a score for call quality in your trial, support response time on a real question, security controls, failover options, contract flexibility and price. Weight them before you see the quotes, so the cheapest rate does not decide by default. For the limits worth setting, see [toll fraud prevention](/blog/voip-toll-fraud-prevention).

## Ask How Outages Are Handled

Ask for the provider's status page and its history for the past few months, how you will be told about a fault, and which number you call if your own trunk is the thing that is down. A short written answer on escalation is worth more than a general promise of round-the-clock support.

---

## Building vs. Renting Your Trunking Layer

For enterprises running high-concurrency AI voice agents, the calculus often shifts entirely: owning **BYOC (Bring Your Own Carrier)** infrastructure on top of a Kamailio/FreeSWITCH core removes the per-seat SaaS markup that CPaaS platforms charge, while giving full control over routing, failover, and codec negotiation.

**Evaluating SIP trunking providers for an enterprise deployment?** Controva LLC runs vendor-neutral trunking audits and can architect a BYOC migration that cuts telephony costs without touching call quality.
`
  },
  {
    id: '31',
    title: 'How AI Voice Agents Handle Interruptions: Engineering Barge-In Detection',
    excerpt: 'Natural conversation requires letting callers interrupt mid-sentence. Here is how modern voice AI pipelines detect and respond to barge-in in real time.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Aug 10, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'barge-in-detection-voice-ai-agents',
    image: 'https://images.unsplash.com/photo-1746014600929-8e4bf8d370f9?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'How AI Voice Agents Handle Interruptions | Controva',
    seoDescription: 'Natural conversation requires letting callers interrupt mid-sentence. Here is how modern voice AI pipelines detect and respond to barge-in in real time.',
    content: `
The single fastest way to make an AI voice agent feel robotic is to make it finish every sentence no matter what the caller says. Real conversation is full of interruptions — "yeah," "wait, actually," "no I meant Tuesday" — and an agent that can't handle **barge-in** breaks the illusion immediately, no matter how good the underlying language model is.

## What Barge-In Actually Requires

Barge-in isn't one feature — it's the coordination of several real-time systems that most voice AI stacks bolt on as an afterthought:

1. **Continuous Voice Activity Detection (VAD)** running on the inbound audio stream even while the agent is speaking
2. **Instant TTS playback cancellation** the moment genuine speech is detected — not after a fixed delay
3. **Echo cancellation** robust enough to distinguish the caller's real speech from the agent's own voice leaking back through the line (a much harder problem on PSTN calls than it sounds)
4. **Context preservation** so the LLM knows what it was cut off saying and can respond to the interruption coherently rather than restarting from scratch

## Why This Is Harder on Phone Calls Than in a Browser Demo

Most impressive voice AI demos run over WebRTC in a browser with clean, echo-cancelled audio. Real phone calls over the PSTN introduce jitter, packet loss, and — critically — analog echo characteristics that vary by handset, carrier, and even the caller's environment. A barge-in system tuned only on clean WebRTC audio frequently fails catastrophically on actual phone traffic, either missing real interruptions or falsely triggering on background noise.

## The Latency Budget

For barge-in to feel natural rather than laggy, the full detect-and-cancel loop needs to complete in well under 300ms:

| Stage | Target Latency |
| :--- | :--- |
| VAD detects speech onset | < 100ms |
| TTS playback halted | < 50ms after detection |
| ASR begins transcribing new utterance | Immediate, streaming |
| LLM produces contextual response | < 500ms round trip |

## Architectural Requirement: Full-Duplex Media Access

None of this is achievable if your telephony layer only exposes half-duplex or buffered audio. This is precisely why **FreeSWITCH's** native media-bug architecture and WebSocket audio forking matter — they provide the low-latency, full-duplex tap into the live call needed for barge-in to work at all, something legacy PBX platforms simply weren't built to support.

## Telling an Interruption From a Noise

Not every sound should stop the agent. A cough, a door, or "mm-hm" from someone who is simply listening will all trip a naive detector. Useful filters, applied together, are a minimum duration of speech before cancelling, a higher activation threshold while the agent is speaking, and a short list of backchannel words ("yeah", "okay", "right") that do not interrupt on their own.

Some teams pause playback on the first sound and resume if no real words arrive within a moment. That feels responsive without losing the sentence to a false alarm.

## Knowing What the Caller Actually Heard

When you cancel playback, the language model has usually generated more text than was spoken. If the full reply is stored in the conversation history, the agent will believe it told the caller things that were never heard. Track how much audio was actually played, using word timestamps from the speech synthesiser where available, and truncate the history to match.

## Clearing Every Buffer

Stopping the synthesiser is not enough. Audio may still be queued in your application, in the WebSocket, and in the media server's playback buffer. Each one adds to the time the agent keeps talking. Cancel all of them and measure the delay from the caller's first syllable to silence at the caller's ear, by recording both directions on a test call.

## A Test Set Worth Building

Record and replay these cases after every change:

| Case | Expected behaviour |
| --- | --- |
| "Stop, that's wrong" mid-sentence | Agent stops quickly and addresses it |
| "Mm-hm" while listening | Agent continues |
| Cough or keyboard noise | Agent continues |
| Caller on speakerphone | Agent does not interrupt itself |
| Interruption during a confirmation of details | Details are asked again, not assumed |

## When to Disable Barge-In

A few moments should not be interruptible, such as a legally required notice or a short confirmation of a payment amount. Keep those brief, and say them only once. For related settings, see [turn detection](/blog/voice-ai-turn-detection-vad-endpointing).

## Tune on Real Calls, One Setting at a Time

Change a single threshold, replay the test set, then listen to a sample of live calls where recording is lawful and disclosed. Changing several values at once makes it impossible to tell which one caused the agent to start talking over people. Keep a note of each value and why you chose it, since a different carrier or a new microphone mix can justify a different setting.

---

**Deploying a voice AI agent that needs to feel genuinely conversational, not scripted?** Controva LLC engineers the full real-time pipeline — VAD, barge-in, and sub-500ms response — not just the LLM prompt.
`
  },
  {
    id: '32',
    title: 'AI Receptionist for Dental Practices and DSOs: How It Works, Integrations and HIPAA',
    excerpt: 'How a dental AI receptionist answers calls, books appointments, and escalates emergencies, what it takes to integrate with practice software, and what DSOs and HIPAA require.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Aug 11, 2026',
    updated: 'Nov 18, 2026',
    readTime: '8 min read',
    slug: 'ai-receptionist-dental-practices',
    image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Dental AI Receptionist for Practices and DSOs | Controva',
    seoDescription: 'How an AI receptionist works for dental practices and DSOs: call types, scheduling integrations, HIPAA, multi-location routing, ROI, and vendors.',
    content: `**A dental AI receptionist is a voice agent that answers a practice's phone calls, handles routine requests such as booking and rescheduling, and passes urgent or complex calls to staff.** It runs around the clock, so calls no longer go to voicemail when the front desk is busy or the office is closed. For dental support organizations (DSOs) with many locations, it also offers consistent call handling and central reporting.

This guide explains how it works, what to integrate, what HIPAA requires, and how to judge a vendor or a custom build.

## Why dental practices lose calls

Front desks are busy. They check patients in, handle insurance, take payments, and answer the phone, often all at once. Calls that go unanswered or to voicemail are frequently lost to a competitor, especially from **new patients**, who tend to call several practices and book the first one that responds.

Common situations:

* Calls during check-in and check-out peaks
* Lunch breaks and staff shortages
* After-hours and weekend calls
* Overflow when several lines ring at once
* Staff turnover and inconsistent phone handling

An AI receptionist targets these gaps. It does not replace the front desk. It covers the calls the front desk cannot take.

## What calls can it handle?

| Call type | What the AI does | When to hand off to a human |
|---|---|---|
| **New patient inquiry** | Collects name, contact details, reason for visit, and insurance, then books or requests a callback | Complex insurance questions |
| **Scheduling** | Books, reschedules, or cancels appointments | Unusual treatment sequences |
| **Recall and hygiene** | Offers recall slots | Patients with special requirements |
| **Office questions** | Answers hours, location, services, parking, and policies | Anything not in its approved knowledge |
| **Insurance questions** | Gives general answers and collects details | Eligibility disputes and benefits specifics |
| **Dental emergencies** | Recognizes urgent symptoms, follows a defined script, and escalates to on-call staff | Always escalate to a human, and advise calling emergency services when appropriate |
| **Billing questions** | Takes a message or transfers | Payment disputes |
| **Vendors and other calls** | Routes or takes a message | Case by case |

The most important design principle is **clear escalation**. The AI should know its limits and transfer or alert staff quickly.

## How it works

A typical architecture:

\`\`\`
Caller --> Phone line (SIP / VoIP)
             |
        Speech recognition (live transcript)
             |
        Language model + business rules + tools
             |  \\_ scheduling tools (read/write calendar)
             |  \\_ knowledge base (hours, services, policies)
             |  \\_ escalation (transfer, SMS or email alert)
             |
        Text-to-speech --> Caller
\`\`\`

Key requirements for a natural conversation:

* **Low latency.** Long pauses make callers hang up. See [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes).
* **Interruption handling (barge-in).** Callers talk over the agent, and it should stop and listen. See [barge-in detection in voice AI](/blog/barge-in-detection-voice-ai-agents).
* **Tool use.** The agent must read and write the schedule, not just chat. See [AI voice agent development](/services/ai-voice-agents-usa).
* **Guardrails.** It must stay within approved topics and never give clinical advice.

## Integrating with practice management software

The scheduling integration decides whether the agent is genuinely useful or just takes messages.

Practice management systems differ widely. Some publish documented APIs (Open Dental, for example, offers an API), others require a certified integration partner, a bridge application, or a vendor-supplied connector. Before choosing an approach, find out:

* Which system(s) each location uses
* Whether the agent can **read** availability and **write** appointments, or only send messages
* How patient records are matched, and how duplicates are avoided
* How changes made by the agent are logged and audited
* What happens when the integration is unavailable, such as a fallback to a callback request

If a direct integration is not possible, a good fallback is to capture details and create a task or message for staff, rather than risking incorrect bookings.

## HIPAA and privacy

Dental calls involve **protected health information (PHI)**: names, reasons for visits, symptoms, and insurance details. If a vendor creates, receives, stores, or transmits PHI for a covered entity, HIPAA generally requires a **business associate agreement (BAA)**.

Check the whole chain, not just the main vendor:

* **Telephony or carrier**
* **Speech recognition** and **language model** providers
* **Text-to-speech** provider
* **Hosting and storage** of recordings and transcripts
* **Analytics and logging** tools

Practical controls include encryption in transit and at rest, access controls and audit logs, minimum necessary data use, retention limits, and clear policies for recordings. Call recording laws also vary by state, and some require all-party consent, so recordings need proper disclosure. See [HIPAA-compliant voice AI guide](/blog/hipaa-compliant-voice-ai-guide), [HIPAA-compliant VoIP requirements and architecture](/blog/hipaa-compliant-voip-requirements-architecture), and the [HHS HIPAA overview](https://www.hhs.gov/hipaa/index.html).

This is not legal advice. Have your compliance team and counsel review any deployment.

## Dental support organizations (DSOs): multi-location needs

DSOs have requirements that single practices do not:

* **Location-aware routing.** Each location has its own hours, providers, insurance acceptance, and procedures. The agent must answer correctly for the location the caller reached.
* **Consistent standards.** Central scripts, tone, and escalation rules across all locations.
* **Flexible call flow.** Some DSOs answer at the location first and overflow to a central team. Others centralize all calls.
* **Local handoff.** Transfers to the right front desk or on-call provider at the right site.
* **Unified reporting.** Call volume, booking rate, missed calls, and outcomes per location and across the group.
* **Number management.** Local numbers per site, tracking numbers for marketing, and clean porting.
* **Governance.** Role-based access, audit trails, and a change process for scripts and rules.

DSOs often outgrow single-practice products because of integration and governance needs. That is where a custom or heavily configured build can make sense. See [The Complete Guide to HIPAA-Compliant Voice AI: Securing Autonomous Phone Agents for Clinics](/blog/hipaa-compliant-voice-ai-guide).

## Estimating the value

Do not rely on generic statistics. Use your own data:

1. **Measure missed and abandoned calls** from your phone system reports over a representative period.
2. **Estimate how many would have become booked appointments.** Use your historical call-to-booking rate.
3. **Apply the value of a new patient** based on your own lifetime value or first-year revenue.

> **Illustrative example only:** if a practice misses 20 calls a week, 10 percent of those would have booked, and each new patient is worth a few thousand dollars over time, even a few recovered patients per month can outweigh the cost of the system. Replace every number with your own.

Remember to count costs too: setup, monthly fees, per-minute usage, integration work, and staff time to review exceptions. See [The Rise of the AI Receptionist: How Autonomous Voice Agents are Replacing Traditional Phone Systems](/blog/rise-of-ai-receptionist).

## How to evaluate a vendor or a build

| Question | Why it matters |
|---|---|
| Does it **write** appointments into our practice software, or only take messages? | Defines real time savings |
| How are emergencies detected and escalated? | Patient safety and liability |
| Will the vendor sign a BAA, and does the whole chain comply? | HIPAA requirement |
| How is call audio and transcript data stored, retained, and deleted? | Privacy and risk |
| How natural and fast is the conversation? Can I hear real calls? | Caller experience |
| How does it handle accents, background noise, and multiple languages? | Real-world accuracy |
| Can it transfer to a human smoothly, with context? | Avoids caller frustration |
| What reporting do we get? | Needed to measure value |
| What is the pricing model: per minute, per location, per booking? | Predictability |
| Who owns the data, and can we leave? | Avoids lock-in |

**Red flags:** no real call demos, no BAA, unclear emergency handling, and promises of "100 percent accuracy".

## Implementation approach

1. **Define scope.** Start with after-hours and overflow calls, then expand.
2. **Write the rules.** Hours, services, insurance guidance, emergency script, escalation contacts.
3. **Integrate scheduling.** Begin read-only if needed, then enable booking.
4. **Pilot at one location.** Review real calls weekly and refine.
5. **Roll out gradually.** Add locations with location-specific rules.
6. **Monitor continuously.** Track booking rate, escalations, and complaints.

## Frequently asked questions

### Can an AI receptionist book dental appointments?
Yes, if it is integrated with your scheduling software. Without a write integration it can still collect details and pass a request to staff.

### Is an AI receptionist HIPAA compliant?
Compliance depends on the vendor, the configuration, and your policies, not on the technology alone. You need a BAA with each vendor that handles PHI, plus proper security controls and retention policies.

### What happens in a dental emergency?
A well-designed system recognizes urgent situations, follows an approved script, and escalates to on-call staff immediately. It should also advise callers to contact emergency services when appropriate. It must never give clinical advice.

### Is this suitable for DSOs with many locations?
Yes, when it supports location-specific rules, central reporting, and integration with the practice management systems in use across locations.

## References

* [HHS: HIPAA for Professionals](https://www.hhs.gov/hipaa/index.html)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Considering a voice agent for a practice or a multi-location group?** Our [AI receptionist and voice agent team](/services/ai-receptionist) builds HIPAA-aware agents integrated with your scheduling systems, and our [healthcare VoIP engineers](/services/healthcare-voip-usa) handle the telephony.
`
  },
  {
    id: '33',
    title: 'What Is a Session Border Controller (SBC)? Functions, Architecture and Open-Source Options',
    excerpt: 'What a session border controller does, how it differs from a firewall or SIP proxy, how to deploy one, and how to build an open-source SBC with Kamailio and rtpengine.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Aug 12, 2026',
    updated: 'Nov 18, 2026',
    readTime: '8 min read',
    slug: 'session-border-controller-architecture',
    image: 'https://images.unsplash.com/photo-1691435828932-911a7801adfb?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'What Is a Session Border Controller (SBC)? | Controva',
    seoDescription: 'A vendor-neutral guide to session border controllers: what an SBC does, how it works, HA design, and open-source options with Kamailio and rtpengine.',
    content: `A **session border controller (SBC)** is a network element that sits at the edge between two VoIP networks and controls the SIP signaling and RTP media that cross that border. It secures the edge, hides your internal topology, fixes interoperability problems between systems from different vendors, and keeps calls working through NAT and failures.

If you run a PBX, a contact center, a CPaaS, or a voice AI platform that connects to carriers, you already depend on SBC functions, whether you bought a box for it or not. This guide explains what an SBC does, how it works, when you need one, and how to build one from open-source parts.

## What a session border controller does

An SBC is a purpose-built edge for real-time communications. Its main jobs are:

* **Security.** Terminate untrusted traffic, rate-limit and block abusive sources, validate SIP messages, and stop scanning, registration floods, and toll-fraud attempts before they reach your core.
* **Topology hiding.** Present one clean public address and rewrite headers so carriers and partners never see your internal IPs, hostnames, or architecture.
* **Interoperability.** Normalize SIP headers, fix non-standard behavior, translate between SIP profiles, and bridge UDP, TCP, TLS, and WebSocket transports.
* **NAT traversal.** Anchor media and correct addresses so calls work when endpoints sit behind NAT.
* **Media handling.** Relay RTP, transcode between codecs, and interwork SRTP and plain RTP.
* **Routing and resilience.** Route by rules, fail over between carriers, and enforce capacity limits so one trunk cannot overwhelm your platform.
* **Visibility.** Produce call detail records, quality metrics, and SIP traces for troubleshooting and compliance.

## SBC vs firewall vs SIP proxy

These three are often confused. They solve different problems.

| | Firewall | SIP proxy (e.g. Kamailio) | Session border controller |
|---|---|---|---|
| Understands SIP | Limited (ALG, if enabled) | Yes | Yes |
| Touches media (RTP) | Passes it | No, by itself | Yes, relays and can transcode |
| Dialog model | None | Usually stateless or transaction-stateful | Usually back-to-back user agent (B2BUA) |
| Hides topology | Partly (NAT) | With extra modules | Core feature |
| Typical role | Network perimeter | Routing, registrar, load balancing | Trust boundary for voice |

A generic firewall cannot reliably secure SIP. Its SIP helper often rewrites packets badly, which is a common cause of one-way audio. See [SIP ALG: what it is and how to disable it](/blog/sip-alg-what-it-is-how-to-disable).

## How an SBC works: signaling and media

Most SBCs operate as a **back-to-back user agent (B2BUA)**. Instead of forwarding a call, the SBC terminates it and creates a second, independent call toward the destination. The two call legs have their own dialogs, headers, and addresses.

\`\`\`
 Untrusted side                SBC                    Trusted side
 (carrier / partner)    +----------------+          (PBX / platform)
                        |                |
  INVITE  ------------> |  Leg A dialog  |
                        |  validate,     |
                        |  rate-limit,   |
                        |  normalize     |
                        |       |        |
                        |  Leg B dialog  | ------>  INVITE
                        |                |
  RTP  <==============> |  media anchor  | <======> RTP
                        +----------------+
\`\`\`

Because each leg is separate, the SBC can change codecs, transports, and headers on one side without affecting the other, and neither network sees the other's internal details.

**Signaling and media are separate planes.** SIP signaling is cheap to process. Media is expensive in bandwidth and, when transcoding, in CPU. A good SBC design scales the two independently. See [RFC 7092](https://datatracker.ietf.org/doc/html/rfc7092) for a taxonomy of back-to-back user agent behavior and [RFC 5853](https://datatracker.ietf.org/doc/html/rfc5853) for the requirements that drive SBC deployments.

## Core SBC functions in detail

### Security and fraud protection

The public internet constantly scans port 5060. A typical SBC security policy includes:

* Per-source and per-account rate limits on INVITE and REGISTER
* Automatic blocking of sources that fail authentication repeatedly
* Strict SIP message validation to drop malformed packets
* Allow-lists of carrier IP ranges for trunk traffic
* TLS for signaling and SRTP for media where peers support them
* Call-per-second and concurrent-call ceilings per customer or trunk

Fraud control belongs here too. Limits on destinations, call duration, and spend stop a compromised account from running up a large bill overnight. See [VoIP toll fraud prevention](/blog/voip-toll-fraud-prevention).

### Normalization and interoperability

No two SIP stacks behave identically. SBCs fix this with manipulation rules: adding or removing headers, rewriting numbers to E.164, changing \`From\` and \`P-Asserted-Identity\` handling, adjusting SDP, and correcting timers. Most real-world carrier integration work is normalization.

### NAT traversal and media anchoring

When endpoints sit behind NAT, SDP advertises private addresses that the far side cannot reach. The SBC rewrites SDP and relays RTP so both sides send media to a reachable address. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup).

### Transcoding and encryption interworking

If one side supports only G.711 and the other prefers Opus or G.729, the SBC transcodes. If one side requires SRTP and the other uses plain RTP, the SBC bridges them. Transcoding is the main driver of SBC CPU cost, so avoid it unless needed. See [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai).

### Routing, failover, and regulatory functions

SBCs apply least-cost or priority routing, try the next carrier on failure, and enforce capacity limits. They are also the natural place to attach STIR/SHAKEN signing, emergency call routing, and lawful-intercept hooks. See [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels) and E911 compliance for VoIP.

## SBC deployment models

* **Enterprise SBC (E-SBC).** Sits between your PBX or contact center and your SIP trunk provider.
* **Carrier or interconnect SBC.** Sits between networks of service providers and handles high volumes and strict policy.
* **Cloud or virtual SBC.** Runs as software in a VM or container, scales on demand, and suits multi-tenant platforms.
* **Certified SBC for Microsoft Teams Direct Routing.** Microsoft requires an SBC from its certified list to connect Teams to the PSTN.

## Do you need an SBC?

You probably do if any of the following are true:

* You connect to more than one carrier or must fail over between them
* You host multiple customers or tenants on shared infrastructure
* You have been targeted by scanning, registration floods, or toll fraud
* You must interoperate with partners whose SIP implementations differ from yours
* You must keep your core addresses hidden from partners and carriers

You may not need a dedicated SBC if you use a single managed SIP trunk, a small private network, and a cloud UCaaS provider that already provides edge protection. Even then, you still need a properly configured firewall and strong authentication.

## Open-source SBC options

You can build a capable SBC from open-source components, which avoids per-session licensing and gives you full control.

**Kamailio + rtpengine** is the most common pattern. Kamailio is a high-performance SIP server that handles signaling, authentication, rate limiting, topology hiding, and load balancing. rtpengine is a media proxy that relays RTP, handles SRTP, transcodes, and does NAT handling. See [building an open-source SBC with Kamailio and rtpengine](/blog/open-source-sbc-kamailio-rtpengine).

**OpenSIPS** plays a similar role to Kamailio and also works with rtpengine. See [OpenSIPS vs Kamailio](/blog/opensips-vs-kamailio).

**FreeSWITCH** can act as a B2BUA and handles media itself, so it can serve as an SBC in some designs. It is a media server first, so large edge deployments usually put Kamailio in front. See [scaling FreeSWITCH horizontally with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio).

Open-source SBCs trade license fees for engineering effort. They are an excellent fit when you have telephony engineers or a partner who does, and a poor fit if no one will own them.

## Designing for high availability and capacity

* **Separate signaling from media** so each scales on its own metric: signaling by calls per second, media by concurrent calls and transcoding load.
* **Use stateless signaling where possible.** A stateless Kamailio tier is easy to run active-active behind a virtual IP or DNS SRV, because any node can handle any request.
* **Plan failover for media.** B2BUA and media state is harder to replicate. Decide whether in-progress calls must survive a failover or only new calls.
* **Size for the worst case.** Transcoding, TLS handshakes, and call recording consume far more CPU than plain relaying.
* **Capture everything.** Use SIP capture such as HEP/Homer so you can diagnose failures after the fact. See [VoIP monitoring with Homer and HEP](/blog/voip-monitoring-homer-hep-sip-capture).

## Common SBC mistakes

* Leaving a SIP ALG enabled on a firewall in front of the SBC
* Anchoring and transcoding all media when most calls need neither
* Opening the SBC to the internet without rate limits or allow-lists
* No monitoring of ASR, ACD, and post-dial delay per carrier
* Ignoring registration and expiry handling for large phone fleets

## Frequently asked questions

### What does an SBC do in simple terms?
It acts as a secure, intelligent gateway for voice. It checks and cleans up SIP traffic, hides your internal network, makes mismatched systems interoperate, and routes calls with failover.

### Is an SBC a firewall?
No. A firewall filters network traffic. An SBC understands SIP and RTP at the application layer and manages whole sessions. Many deployments use both.

### Can Kamailio be an SBC?
Yes, when paired with rtpengine for media. Kamailio handles signaling and security, and rtpengine handles media, which together cover most SBC functions.

### Do I need an SBC for SIP trunking?
Not always. A single managed trunk on a small deployment can work without one. As soon as you add multiple carriers, multiple tenants, or public exposure, an SBC becomes the safe choice.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [RFC 5853: Requirements from SIP Session Border Control Deployments](https://datatracker.ietf.org/doc/html/rfc5853)
* [RFC 7092: A Taxonomy of SIP Back-to-Back User Agents](https://datatracker.ietf.org/doc/html/rfc7092)
* [Kamailio documentation](https://www.kamailio.org/docs/)
* [rtpengine on GitHub](https://github.com/sipwise/rtpengine)

---

**Need an SBC designed and operated properly?** Our [Kamailio load balancing and SBC engineering](/services/kamailio-load-balancing) team builds and hardens SIP edges for carriers, platforms, and enterprises.
`
  },
  {
    id: '36',
    title: 'Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines',
    excerpt: 'A technical comparison of Opus and G.711 for real-time voice AI, and why codec choice directly determines transcription accuracy and perceived latency.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Aug 15, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'opus-vs-g711-codec-voice-ai',
    image: 'https://images.unsplash.com/photo-1604869515882-4d10fa4b0492?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Codec Selection for Voice AI | Controva',
    seoDescription: 'A technical comparison of Opus and G.711 for real-time voice AI, and why codec choice directly determines transcription accuracy and perceived latency.',
    content: `
Codec selection sounds like a low-level implementation detail until it starts silently degrading transcription accuracy across an entire voice AI deployment. The choice between **Opus** and **G.711** affects audio bandwidth, latency, and — critically for AI pipelines — how much usable signal actually reaches the speech-to-text model.

## The Legacy Standard: G.711

G.711 has been the default telephony codec since the ISDN era — 8kHz sampling, no compression, near-zero encoding latency, and universal carrier support. Its ubiquity is exactly why it's still the default on most SIP trunks today. The problem is that 8kHz sampling caps the frequency range at roughly 4kHz, discarding the higher-frequency detail that modern ASR (automatic speech recognition) models are trained on and rely on for accuracy, especially with accented speech or noisy call environments.

## The Modern Standard: Opus

Opus was designed for real-time communication from the ground up — variable bitrate, sampling up to 48kHz, and built-in packet loss concealment that G.711 simply doesn't have. For voice AI specifically, Opus's wider frequency response translates directly into measurably better transcription accuracy, particularly for shorter utterances and quick interruptions where every millisecond of signal matters.

| Property | G.711 | Opus |
| :--- | :--- | :--- |
| Sample rate | 8kHz | Up to 48kHz |
| Bandwidth usage | ~64kbps fixed | 6–510kbps variable |
| Packet loss concealment | None natively | Built-in |
| ASR accuracy impact | Baseline | Measurably higher |
| Carrier/PSTN support | Universal | Requires negotiation or transcoding |

## The Transcoding Trap

The catch: most PSTN calls still arrive as G.711 because that's what the carrier network speaks. Running a voice AI pipeline internally on Opus while receiving G.711 from the trunk means a transcoding step happens somewhere — and if that transcoding happens carelessly (naive resampling rather than proper codec conversion), you can actually lose more signal than you gained by choosing Opus in the first place.

## Getting the Full Benefit

To actually realize Opus's accuracy advantage, the codec needs to be preserved as far into the pipeline as possible:
1. Negotiate Opus on the WebRTC/browser leg where the calling client supports it
2. Use a media server (FreeSWITCH) capable of high-quality resampling rather than lossy shortcuts when a PSTN leg forces G.711
3. Feed the ASR model the highest-fidelity audio available at each point in the call, rather than downsampling early for convenience

## What Upsampling Cannot Do

Converting G.711 audio to Opus, or to 16 kHz samples, does not restore frequencies that were never captured. It only changes the container. If a call arrives from the phone network as narrowband audio, the most you can do is avoid further damage and use a speech model trained or tuned for telephone audio.

So Opus helps most where you control both ends, such as a browser or mobile app connecting directly to your platform.

## Practical Choices by Call Path

| Call path | Sensible choice |
| --- | --- |
| Phone network to AI agent | Keep G.711, send 8 kHz audio to an ASR model that supports telephony |
| Browser to AI agent | Opus, decoded to 16 kHz or higher for ASR |
| Desk phones internally | G.722 where phones support it |
| Poor mobile networks | Opus, for its loss concealment and adaptive bitrate |

## Check What Was Negotiated

Do not assume. Look at the SDP answer in a capture, or ask the media server. In FreeSWITCH, \`show channels\` lists the read and write codecs for each call. In Asterisk, \`core show channel\` shows the native formats and whether a translation path is in use. An unexpected transcoding step is usually visible there in seconds.

## Measure Accuracy on Your Own Audio

Record fifty test utterances over your real call path, including names, numbers and addresses, and transcribe them under each configuration. Compare error rates on the words that matter to your business, not only the overall rate. A change that improves general accuracy but misses account numbers is not an improvement.

## Bandwidth and Delay in Brief

G.711 uses 64 kbps of audio, or roughly 87 kbps with packet headers at 20 ms packets. Opus can use much less for similar speech quality, but header overhead then becomes a large share of the total. Neither codec's own delay is usually significant next to speech recognition, the language model and synthesis, so choose for audio quality and resilience first.

## Packet Loss Matters More Than the Label

A clean G.711 stream can transcribe better than an Opus stream losing packets. Opus offers forward error correction, but it has to be enabled and negotiated, and it helps only with certain loss patterns. Check loss and jitter figures for the calls that transcribe badly before concluding that the codec is at fault.

---

**Seeing inconsistent transcription accuracy in a voice AI deployment?** Controva LLC audits the full audio pipeline — codec negotiation, transcoding, and ASR input quality — not just the model.
`
  },
  {
    id: '37',
    title: 'Scaling FreeSWITCH Horizontally: A Guide to Clustering and Load Balancing with Kamailio',
    excerpt: 'How to move from a single FreeSWITCH box to a horizontally scaled cluster fronted by Kamailio, without breaking call state or media continuity.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Aug 16, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'freeswitch-horizontal-scaling-kamailio',
    image: 'https://images.unsplash.com/photo-1640552435845-d65c23b75934?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Scaling FreeSWITCH Horizontally | Controva',
    seoDescription: 'How to move from a single FreeSWITCH box to a horizontally scaled cluster fronted by Kamailio, without breaking call state or media continuity.',
    content: `
A single FreeSWITCH instance, well-tuned, can comfortably handle a few thousand concurrent calls. Past that point — or for any deployment that can't tolerate a single point of failure — the path forward is horizontal scaling: multiple FreeSWITCH media nodes behind a Kamailio load-balancing layer. Getting there without breaking call state requires a specific architecture.

## Why You Can't Just Round-Robin SIP Traffic

The naive approach — load balancing SIP INVITEs randomly across FreeSWITCH nodes — breaks almost immediately, because SIP dialogs and their associated media state are tied to whichever node first accepted the call. A registration, an in-progress call, and its BYE message all need to land on a node that actually knows about that dialog.

## The Standard Pattern: Kamailio as Stateful Dispatcher

Kamailio's \`dispatcher\` module solves this by maintaining awareness of which FreeSWITCH node owns which call, and consistently routing subsequent SIP messages for that dialog to the correct node — rather than a naive load balancer that treats every packet independently.

\`\`\`
[ SIP Trunk / Registrations ]
              │
              ▼
     [ Kamailio Cluster ]  ← stateful dispatch, registration handling
       │        │        │
       ▼        ▼        ▼
  [ FS Node 1 ][ FS Node 2 ][ FS Node 3 ]  ← media anchoring, call processing
\`\`\`

## Key Design Decisions

* **Registration state sharing** — Kamailio nodes need shared registration state (via a database or in-memory cluster like usrloc replication) so a call can be routed correctly regardless of which Kamailio instance receives the initial SIP request
* **Health checking** — Kamailio must actively monitor FreeSWITCH node health and remove failed nodes from rotation before routing new calls to them, without dropping calls already in progress on a degrading node
* **Media path planning** — decide whether media flows directly between the caller and the assigned FreeSWITCH node, or is anchored through an \`rtpengine\` layer for additional NAT handling and recording capability

## What Breaks Without This Architecture

Teams that attempt to scale FreeSWITCH horizontally without a proper dispatch layer typically discover the failure mode the hard way: mid-call transfers fail, hold/resume breaks, and any feature relying on in-dialog state (call parking, conferencing) becomes unreliable the moment traffic crosses more than one node.

## Capacity Planning Per Node

Rather than maximizing calls-per-node, well-run clusters typically target 60–70% of a node's theoretical maximum concurrency, leaving headroom for traffic spikes and for the cluster to absorb a node failure without cascading overload onto the remaining nodes.

## A Starting Dispatcher Setup

Two pieces make the pattern work: a list of media nodes and health probes.

\`\`\`
# dispatcher.list  (set id, destination, flags, priority)
1 sip:10.0.0.11:5080 0 0
1 sip:10.0.0.12:5080 0 0
1 sip:10.0.0.13:5080 0 0
\`\`\`

New calls are sent with \`ds_select_dst("1", "4")\` for round robin, and \`record_route()\` keeps later messages of the dialog flowing through Kamailio. Algorithm and probe options are covered in our [dispatcher configuration guide](/blog/kamailio-dispatcher-load-balancing-config).

## State That Lives on a Node

Dispatching is the easy part. Decide how each of these works when there are three nodes:

- **Conferences:** everyone in one room must land on the same node. Hash on the conference number instead of rotating.
- **Queues:** agent and caller state is local to the node running the queue. Keep a queue on one node with a standby, or move queue logic to an external application.
- **Call parking and pickup:** a call parked on one node is not visible on another without extra design.
- **Recordings and voicemail:** write to shared or object storage, not a local disk.
- **Configuration:** serve it from one source, for example with \`mod_xml_curl\`, so nodes cannot drift apart.

## Draining a Node for Maintenance

Mark the node inactive in the dispatcher, wait for its channel count to reach zero (\`fs_cli -x "show channels count"\`), do the work, then re-enable it. Set a maximum call duration so one stuck channel cannot delay you for days.

## Test the Failure, Not Only the Load

Run a steady call load, then stop a node without warning. Calls on that node will drop. What matters is how quickly new calls avoid it and whether the remaining nodes can carry the extra traffic. With three nodes at 60% each, losing one puts the other two at 90%, which is uncomfortably close to the limit. Add a node or lower the target.

Record calls per second, concurrent channels, CPU and failed call rate per node, so you can see which one is struggling before callers do.

## Where Registrations Live

If phones register to your platform, decide which layer holds that knowledge. Keeping the registrar on Kamailio lets any media node reach any phone through the proxy, so a node can be replaced without devices noticing. Registering phones directly to individual FreeSWITCH nodes is simpler at first, but it ties each user to one server and makes both failover and rebalancing harder.

---

**Outgrowing a single FreeSWITCH instance and need a clustering architecture that won't break mid-call?** Controva LLC designs and deploys production Kamailio + FreeSWITCH clusters built for real failover, not just theoretical scale.
`
  },
  {
    id: '45',
    title: 'Mod_callcenter Deep Dive: Building Enterprise Call Queues in FreeSWITCH',
    excerpt: 'A practical guide to configuring FreeSWITCH mod_callcenter for skills-based routing, queue strategies, and real-time agent management.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Aug 24, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'mod-callcenter-freeswitch-queues',
    image: 'https://images.unsplash.com/photo-1640552435388-a54879e72b28?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'FreeSWITCH mod_callcenter: Queues, Tiers and Strategies',
    seoDescription: 'Configure FreeSWITCH mod_callcenter queues: tiers, agent states, ring strategies, skills-based routing, overflow, abandonment and monitoring.',
    content: `
Building a real call center queue — not just a ring group — requires genuine queue management: agent states, skills-based routing, overflow handling, and real-time reporting. FreeSWITCH's **mod_callcenter** provides this natively, but configuring it correctly for production traffic requires understanding a handful of concepts that aren't obvious from the documentation alone.

## Core Concepts

* **Queues** — the holding structure for inbound calls waiting for an available agent, each with its own strategy and settings
* **Tiers** — agents can be assigned to a queue at different priority tiers, so calls route to tier-1 agents first and only overflow to tier-2 when tier-1 is fully occupied
* **Agent states** — Available, On Break, Logged Out — controlling whether an agent receives new calls
* **Strategies** — the algorithm determining which available agent receives the next call

## Queue Strategies and When to Use Them

| Strategy | Behavior | Best Fit |
| :--- | :--- | :--- |
| Ring All | Rings every available agent simultaneously | Small teams, urgency-driven queues |
| Longest Idle Agent | Routes to whoever has been idle longest | Fair distribution across a large team |
| Round Robin | Cycles through agents in order | Even workload distribution |
| Top Down | Always tries agents in a fixed priority order | Skills-based routing, tiered support |

## Skills-Based Routing in Practice

Real enterprise queues rarely use a single flat queue — calls typically need to reach agents with specific skills (language, product line, technical tier). This is implemented by routing calls into different queues based on IVR selection or CRM lookup (existing customer vs. new), each queue staffed by agents with the relevant tier assignment, with **overflow logic** cascading to a general queue if specialized agents are all occupied beyond a wait threshold.

## Handling Overflow and Abandonment

Production queue configurations need explicit answers to:
* What happens when max queue depth is reached — busy signal, voicemail, or overflow to a different number entirely?
* What's the maximum hold time before a caller is offered a callback instead of continuing to wait?
* How is abandonment (caller hangs up while waiting) tracked and reported, since abandonment rate is one of the most important call center health metrics?

## Real-Time Monitoring

\`mod_callcenter\` exposes real-time queue state via the Event Socket Library (ESL) — current queue depth, agent states, and wait times — which is what powers any live supervisor dashboard. Building this integration correctly is what separates a functional queue from an operationally manageable one.

## A Minimal Queue Definition

Queues, agents and tiers are defined in \`callcenter.conf.xml\`:

\`\`\`xml
<queue name="support@default">
  <param name="strategy" value="longest-idle-agent"/>
  <param name="moh-sound" value="$\${hold_music}"/>
  <param name="max-wait-time" value="300"/>
  <param name="max-wait-time-with-no-agent" value="30"/>
  <param name="tier-rules-apply" value="true"/>
  <param name="tier-rule-wait-second" value="30"/>
</queue>

<agent name="1001@default" type="callback"
       contact="user/1001" status="Available"
       wrap-up-time="10" max-no-answer="3"
       no-answer-delay-time="10"/>

<tier agent="1001@default" queue="support@default" level="1" position="1"/>
\`\`\`

Send a call to it from the dialplan:

\`\`\`xml
<action application="answer"/>
<action application="callcenter" data="support@default"/>
<action application="transfer" data="1000 XML default"/>
\`\`\`

The action after \`callcenter\` runs if the caller leaves the queue without being connected, so use it for your overflow.

## Settings That Cause Surprises

- \`max-no-answer\` takes an agent out after that many unanswered rings. Agents will report that they "stopped getting calls".
- \`wrap-up-time\` is the pause after a call before the next one. Too short and agents reject calls while writing notes.
- \`max-wait-time-with-no-agent\` should be short, so callers are not left holding when nobody is signed in.

## Commands for Daily Operation

\`\`\`
callcenter_config agent set status 1001@default 'Available'
callcenter_config queue list agents support@default
callcenter_config queue list members support@default
callcenter_config queue reload support@default
\`\`\`

Run these from \`fs_cli\`, or over ESL to build agent sign-in buttons and wallboards.

## Reporting

The module raises \`CUSTOM callcenter::info\` events when members join and leave, agents are offered calls and bridges start and end. Store those events with timestamps and you can calculate wait time, abandonment and handle time per queue and agent, which configuration alone cannot tell you.

## How Tiers Work

A tier links an agent to a queue with a level and a position. Level 1 agents are offered calls first. With \`tier-rules-apply\` enabled, level 2 agents are brought in only after the caller has waited the number of seconds in \`tier-rule-wait-second\`. This is the usual way to add backup staff without putting them on the front line all day.

Position decides the order within a level for strategies that follow a fixed sequence, such as \`top-down\`.

## Agent Types

A \`callback\` agent is rung when there is a call for them, which suits desk phones and softphones. A \`uuid-standby\` agent stays connected on an open call and is bridged to callers directly, which connects faster but keeps a channel busy for the whole shift. Start with \`callback\` unless connection delay is a measured problem.

---

**Building a call center queue that needs to scale past basic ring groups?** Controva LLC configures production \`mod_callcenter\` deployments with skills-based routing and live monitoring built in.
`
  },
  {
    id: '59',
    title: 'AI Voice Agents for Logistics: Automating Dispatch and Delivery Status Calls',
    excerpt: 'How logistics and delivery companies use AI voice agents to handle driver dispatch calls, delivery status inquiries, and reschedule requests at scale.',
    category: 'Industry Solutions',
    author: 'Muhammad Aafaq',
    date: 'Sep 07, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'ai-voice-agents-logistics-dispatch',
    image: 'https://images.unsplash.com/photo-1772298783095-be38fa901232?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'AI Voice Agents for Logistics | Controva',
    seoDescription: 'How logistics and delivery companies use AI voice agents to handle driver dispatch calls, delivery status inquiries, and reschedule requests at scale.',
    content: `
Logistics and delivery operations generate an enormous volume of routine, predictable phone traffic — "where is my delivery," "I need to reschedule," driver check-in calls — that scales linearly with order volume but doesn't require the judgment of a trained dispatcher for the overwhelming majority of cases. **AI voice agents** are increasingly absorbing this volume directly.

## The Two Call Populations: Customers and Drivers

Logistics phone volume splits into two distinct use cases that both benefit from automation, but require different integration depth:

### Customer-Facing: Delivery Status and Rescheduling
Connected to live tracking and routing data, an AI agent can answer "where is my package" with an actual current status rather than a generic estimate, and handle rescheduling requests by checking real route capacity — the same task a human dispatcher would otherwise interrupt their work to handle.

### Driver-Facing: Check-Ins and Exception Reporting
Outbound and inbound calls to and from drivers — route check-ins, delay reporting, address clarification — are a substantial and often underappreciated call volume category. AI voice agents can handle routine check-in calls and route genuine exceptions (an accident, a blocked delivery address) to a human dispatcher immediately, rather than every call requiring dispatcher time.

## Why This Matters More During Peak Season

Delivery volume — and the associated call volume — spikes dramatically during peak periods (holiday shipping season, promotional events), exactly when staffing additional dispatch and support capacity is hardest and most expensive to do on short notice. AI voice agents scale with call volume without a hiring and training lag.

## Integration Requirements

The value here is entirely dependent on live system integration — dispatch/routing software, real-time GPS tracking data, and delivery management platforms. An AI agent without live data access can only offer generic responses, which for delivery status inquiries specifically is close to useless; customers calling about a delivery want the actual current status, not a canned answer.

## Reducing Dispatcher Burnout

Beyond the direct cost savings, absorbing routine call volume measurably reduces the cognitive load on human dispatchers, who are then able to focus attention on the calls that actually require judgment — route conflicts, driver safety issues, customer escalations — rather than fielding the same "where's my package" question dozens of times per shift.

## A Delivery Status Call, Step by Step

1. The caller's number is looked up. If it matches an open order, the agent confirms the postcode or order reference before sharing anything.
2. The agent reads the current status from the tracking system, not from a cached copy.
3. If the caller wants to reschedule, it offers only slots the routing system reports as available.
4. It repeats the new date and address and asks for confirmation before writing the change.
5. It sends a text with the confirmed details.
6. Damage, loss, refunds or an unhappy caller go straight to a person with a summary.

## Verification Without Friction

Delivery details reveal where someone lives and when they will be out. Require more than the order number before reading an address aloud or changing it, for example a postcode plus the phone number on the order. Never let the agent read out a full address to an unverified caller.

## Driver Calls Need Different Design

Drivers call from moving vehicles with road noise and have no patience for long prompts. Keep questions short, accept brief answers, and confirm by repeating only the key fact. Do not design anything that encourages a driver to look at a phone while driving. Accidents, threats and medical problems must bypass automation at once, with a dedicated path that does not depend on the speech service being healthy.

## Data You Need Before Starting

- An API for order status, with a sensible response time.
- Route capacity that can be queried, not a spreadsheet updated at night.
- A list of exception types and who owns each.
- A fallback when the tracking system is unreachable: take a message and promise a callback, and make sure someone gets it.

## What to Measure

Calls resolved without dispatcher involvement, repeat calls about the same order within a day, wrong or failed reschedules, and time for a genuine exception to reach a human. The last is the one that protects you.

Start with status calls only. Add rescheduling after the lookups have proved reliable. Our [AI voice agent service](/services/ai-voice-agents-usa) covers the integration work.

## Preparing for Peak Days

Call volume rises exactly when the tracking and routing systems are busiest. Load test the lookups as well as the telephony, cache only what can safely be a few minutes old, and decide in advance which request types are dropped to message-taking if a system slows down. Write a short announcement for known disruption, such as bad weather, so callers hear the situation before they ask.

---

**Scaling delivery or logistics operations and drowning in routine status and dispatch calls?** Controva LLC builds AI voice agents connected to live tracking and dispatch systems for logistics operations.
`
  },
  {
    id: '66',
    title: 'SIP ALG: What It Is, Why It Breaks VoIP Calls, and How to Disable It',
    excerpt: 'SIP ALG rewrites SIP packets inside routers and firewalls and is a leading cause of one-way audio, failed registrations, and calls that drop. How to diagnose it and fix it.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 14, 2026',
    updated: 'Nov 18, 2026',
    readTime: '6 min read',
    slug: 'sip-alg-what-it-is-how-to-disable',
    image: 'https://images.unsplash.com/photo-1594915440248-1e419eba6611?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP ALG: What It Is and How to Disable It | Controva',
    seoDescription: 'SIP ALG rewrites VoIP packets and often causes one-way audio and dropped calls. Learn how to confirm it with a packet capture and how to disable or avoid it.',
    content: `**SIP ALG** (Session Initiation Protocol Application Layer Gateway) is a router or firewall feature that inspects SIP packets and rewrites IP addresses and ports inside them so that VoIP can work through NAT. In practice it is one of the most common causes of one-way audio, phones that will not register, and calls that drop after about 30 seconds. For most modern VoIP setups the right answer is to disable it.

## What SIP ALG is supposed to do

SIP carries IP addresses and ports inside its own messages, in the \`Via\`, \`Contact\`, and SDP \`c=\` and \`m=\` lines. When a phone behind NAT sends these, they contain private addresses (for example \`192.168.1.50\`) that the outside world cannot reach.

A SIP ALG tries to help. It watches SIP traffic passing through the router and rewrites those private addresses to the router's public address and opens the matching media ports. In theory this makes NAT transparent to VoIP.

## Why SIP ALG breaks calls

The idea is sound, but implementations vary widely and many are buggy. Common failure modes:

* **Wrong or partial rewriting.** Headers or SDP are changed inconsistently, so the far end sends media or signaling to an unreachable address.
* **Conflict with modern clients and servers.** Phones and PBXs now handle NAT themselves using \`rport\`, keep-alives, STUN, or ICE. An ALG that also rewrites packets can corrupt what they already fixed.
* **Broken timers and registrations.** Bad handling of \`Expires\` or connection tracking causes registrations to drop and inbound calls to stop ringing.
* **No help with encryption.** An ALG cannot rewrite SIP carried over TLS, and it cannot touch SRTP media, so it only adds risk to the part it can see.

### Symptoms that point to SIP ALG

| Symptom | Likely mechanism |
|---|---|
| One-way audio or no audio | SDP or media ports rewritten incorrectly |
| Calls drop at ~30 seconds | ACK or in-dialog requests sent to a wrong address after \`Contact\` rewrite |
| Phones show registered, but inbound calls never ring | Stale or wrong NAT binding for the \`Contact\` |
| Registration fails intermittently | ALG mishandles \`Expires\` or retransmissions |
| Works on mobile data, fails on office Wi-Fi | The office router's ALG is interfering |

## How to confirm SIP ALG is the problem

Do not guess. Compare what the phone sent with what the provider received.

1. **Capture at the phone or PBX side.** Run \`tcpdump -n -i any -w sip-local.pcap port 5060\` (or capture on the LAN interface), then place a call.
2. **Capture at the provider or server side** if you control it, or ask your provider for a trace.
3. **Open both in Wireshark** and compare the \`Via\`, \`Contact\`, and SDP \`c=\` lines of the same INVITE.

If the addresses and ports in the packet that arrived differ from the ones the phone sent, in a way your own NAT handling did not intend, something in the path is rewriting SIP. An ALG on the router is the usual cause.

**A quick test:** move SIP signaling to a non-standard port, or switch to SIP over TLS. ALGs usually key on port 5060, and they cannot inspect TLS. If problems disappear, suspect the ALG.

## How to disable SIP ALG

Exact steps depend on the device and firmware, so always check the vendor documentation for your model. The setting is usually called one of these:

* SIP ALG
* SIP passthrough
* SIP helper
* SIP transformations or SIP inspection

**Consumer and small-office routers.** Log in to the admin page (commonly \`192.168.1.1\` or \`192.168.0.1\`) and look under WAN, NAT, Advanced, or Firewall settings for the options above, then disable and save. Reboot the router if the setting does not take effect.

**Firewalls and routers with a command line (examples).**

\`\`\`
# MikroTik RouterOS
/ip firewall service-port set sip disabled=yes

# Ubiquiti EdgeOS
set system conntrack modules sip disable

# Juniper SRX
set security alg sip disable

# Cisco ASA
policy-map global_policy
 class inspection_default
  no inspect sip
\`\`\`

**Linux routers.** The kernel's SIP connection-tracking helper is \`nf_conntrack_sip\`. Make sure it is not loaded and that automatic helper assignment is off.

**Other vendors.** Fortinet, SonicWall, Palo Alto, and others expose this as a SIP helper, SIP transformations, or an ALG toggle in their firewall or VoIP settings. Vendor knowledge-base articles cover model-specific steps. SignalWire's FreeSWITCH documentation also has a [page on ALG behavior](https://developer.signalwire.com/freeswitch/FreeSWITCH-Explained/Networking/ALG_3375419).

If the device has no option to disable it, place the phones or PBX behind a router that does, or put the ISP device in bridge mode.

## Better than disabling: make NAT handling explicit

Disabling the ALG removes the interference. For reliable VoIP, also make NAT handling deliberate:

* **Use \`rport\` and symmetric responses** (RFC 3581) so replies return to the real source port.
* **Send keep-alives** (SIP OPTIONS or CRLF) to hold NAT bindings open.
* **Use TLS for signaling and SRTP for media** where supported. This also protects calls from eavesdropping and makes ALG interference impossible.
* **Use STUN or ICE** on clients that support them. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup).
* **Anchor media on the server side** with a media proxy such as rtpengine so endpoints only need to reach one public address.

### Server-side settings that help

On FreeSWITCH, NAT-related options in the SIP profile (such as \`ext-rtp-ip\`, \`ext-sip-ip\`, and aggressive NAT detection) control which addresses are advertised. On Kamailio, the \`nathelper\` module and \`rtpengine\` handle NAT detection and media anchoring. See [Kamailio load balancing](/blog/kamailio-dispatcher-load-balancing-config) and [open-source SBC with Kamailio and rtpengine](/blog/open-source-sbc-kamailio-rtpengine).

## When SIP ALG is actually fine

Almost never, for modern deployments. The rare exceptions are old, unmanaged endpoints that cannot do any NAT handling themselves on a simple network. Even then, a controlled alternative such as a session border controller or a SIP-aware proxy is more predictable than a router feature you cannot inspect. See [what a session border controller does](/blog/session-border-controller-architecture).

## Frequently asked questions

### Should SIP ALG be on or off?
Off, in nearly all cases. Modern phones, PBXs, and cloud voice providers handle NAT themselves, and an active ALG usually causes more problems than it solves.

### Will disabling SIP ALG break anything else?
It does not affect web traffic or normal applications. It only stops the router from rewriting SIP. If a very old endpoint relied on it, you may need to configure NAT settings on that device instead.

### Why do I still get one-way audio after disabling it?
Other causes include blocked RTP ports, double NAT, wrong external IP settings on the PBX, or codec mismatches. See [VoIP latency, jitter and quality troubleshooting](/blog/voip-quality-testing-mos-jitter-packet-loss) and [SIP response codes and troubleshooting](/blog/sip-response-codes-403-408-503-troubleshooting).

### Does SIP over TLS avoid SIP ALG problems?
Largely yes, because the ALG cannot read encrypted SIP. You still need correct NAT handling for the media, which is why SRTP plus a media proxy is the most robust setup.

## References

* [RFC 3581: Symmetric Response Routing (rport)](https://datatracker.ietf.org/doc/html/rfc3581)
* [RFC 4787: NAT Behavioral Requirements for Unicast UDP](https://datatracker.ietf.org/doc/html/rfc4787)
* [RFC 8445: Interactive Connectivity Establishment (ICE)](https://datatracker.ietf.org/doc/html/rfc8445)
* [SignalWire FreeSWITCH documentation: ALG](https://developer.signalwire.com/freeswitch/FreeSWITCH-Explained/Networking/ALG_3375419)

---

**Chasing intermittent one-way audio or registration problems?** Our [custom VoIP development and troubleshooting](/services/custom-voip-development) team diagnoses NAT and SIP issues with packet-level evidence.
`
  },
  {
    id: '67',
    title: 'Twilio Alternatives for Voice: CPaaS, SIP Trunks and Open-Source Stacks Compared',
    excerpt: 'The right Twilio alternative depends on why you are leaving. A practical comparison of CPaaS rivals, BYOC SIP trunking, and self-hosted open-source voice, with a migration plan.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 15, 2026',
    updated: 'Nov 18, 2026',
    readTime: '8 min read',
    slug: 'twilio-alternatives-voice-engineering-guide',
    image: 'https://images.unsplash.com/photo-1758873269013-d914addd5d3b?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Twilio Alternatives for Voice (2026 Guide) | Controva',
    seoDescription: 'Compare Twilio alternatives for voice: CPaaS rivals, SIP trunks with your own call control, and open-source stacks, plus how to choose and migrate.',
    content: `**There is no single best Twilio alternative. The right one depends on why you want to leave.** If the problem is price at volume, you need cheaper minutes and more control. If it is call quality or coverage, you need a different carrier mix. If it is lock-in, you need an architecture you own. This guide sorts the options into four categories and shows how to choose, model cost, and migrate without an outage.

## Why teams look beyond Twilio

Twilio is a strong platform for getting started quickly. Teams usually start searching for alternatives when one of these shows up:

* **Per-minute cost at scale.** Platform markups on voice minutes, numbers, and add-ons become a large line item as volume grows.
* **Limited low-level control.** You cannot tune routing, codecs, media paths, or failover the way you can on your own infrastructure.
* **Carrier and coverage needs.** You need specific carriers, direct routes, or better quality to certain countries.
* **Vendor lock-in.** Call logic written around one vendor's proprietary markup and webhooks is costly to move.
* **Compliance or data residency.** You need recordings, transcripts, or signaling to stay on infrastructure you control.
* **Latency-sensitive use.** Voice AI and real-time agents benefit from shorter, more controllable media paths.

Be honest about which of these applies to you. Each points to a different alternative.

## Four ways to replace or reduce Twilio

| Approach | What you change | Best when | Trade-off |
|---|---|---|---|
| **1. Another CPaaS** | Swap the API provider | You like the API model but want different pricing, coverage, or quality | Still a platform dependency |
| **2. SIP trunks + your own call control (BYOC)** | Buy minutes from carriers, run call logic yourself | Voice minutes dominate cost | You own the platform and its uptime |
| **3. Self-hosted open-source stack** | FreeSWITCH or Asterisk, Kamailio, rtpengine, your carriers | You need control, scale, or data ownership | Requires telephony engineering |
| **4. Hybrid** | Keep the API for some features, move bulk voice | You want savings without a big-bang migration | Two systems to run |

## Option 1: other CPaaS providers

Several providers offer programmable voice APIs comparable to Twilio's. Common names include Telnyx, Plivo, Vonage, Bandwidth, SignalWire, and Sinch. They differ in ways that matter more than the feature checklists suggest:

* **Network ownership.** Some operate their own carrier network or hold direct interconnects, which can affect quality and pricing. Others resell upstream carriers.
* **API compatibility.** Some advertise Twilio-compatible markup or similar webhooks, which lowers migration effort. Compatibility is rarely complete, so test your real call flows.
* **Number coverage and porting.** Check inventory and porting timelines in the countries you need.
* **Pricing structure.** Compare per-minute rates, number rental, concurrency limits, and fees for recording, transcription, and SIP trunking.
* **Support and SLAs.** Voice outages are urgent. Review support channels, status history, and contractual commitments.

Features and prices change often, so verify current details directly with each vendor before deciding.

## Option 2: SIP trunks plus your own call control (BYOC)

With **BYOC (bring your own carrier)** you buy voice minutes from one or more SIP trunk providers and run the call logic yourself. Your application decides routing and behavior, and the carrier simply delivers calls.

Typical building blocks:

* A **SIP edge** such as an SBC or Kamailio tier for security, routing, and failover. See [what a session border controller does](/blog/session-border-controller-architecture).
* One or more **media or application servers** such as FreeSWITCH or Asterisk for IVR, queues, recording, and bridging.
* **Two or more carriers** for redundancy and least-cost routing.
* A **CDR and monitoring pipeline** to track quality and cost per route.

This is often the biggest cost lever because carrier minutes are far cheaper than platform minutes at volume. See [The CPaaS Margin Trap: Building a Twilio Alternative with Custom SIP & BYOC](/blog/cpaas-margin-trap-byoc-sip-savings).

## Option 3: a self-hosted open-source stack

The full open-source route uses FreeSWITCH or Asterisk for media and call features, Kamailio or OpenSIPS for the SIP edge, and rtpengine for media relay. You control everything: routing, codecs, recording, data location, and upgrade timing.

What you gain:

* Lower marginal cost per call
* Full control over routing and media paths
* No per-feature platform fees
* Data and recordings on your own infrastructure

What you take on:

* Telephony engineering and on-call operations
* Security hardening against constant SIP scanning
* Compliance work for numbers, emergency calling, and caller ID authentication

See [FreeSWITCH vs Asterisk vs Kamailio](/blog/freeswitch-vs-asterisk) for choosing components.

## Option 4: hybrid

Many teams do not need to leave entirely. A common pattern is to keep a CPaaS for things like SMS, verification, and long-tail countries, while moving the bulk, steady voice traffic to BYOC. You capture most of the savings and keep the migration low-risk. This is also the safest first step if you want to prove the approach before committing.

## How to evaluate alternatives

Use the same checklist for every option, including your current provider:

| Criterion | What to check |
|---|---|
| Call quality | MOS, jitter, post-dial delay, and answer rates to your top destinations |
| Coverage | Countries, number types, toll-free, and short codes you need |
| Number porting | Timelines and process for moving your existing numbers |
| Compliance | STIR/SHAKEN attestation, emergency calling, call recording rules |
| API and tooling | SDKs, webhooks, sandbox, observability, error reporting |
| Pricing model | Per-minute, channel-based, or committed; fees for add-ons |
| Scale and limits | Calls per second, concurrent channels, burst behavior |
| Resilience | Redundant carriers, failover behavior, status history |
| Exit options | How hard is it to leave this vendor later |

Run **real traffic tests** before committing: a pilot on a slice of calls shows quality and cost far better than a demo.

## Modeling the cost honestly

A useful comparison counts everything:

> **Total cost = carrier minutes + numbers + emergency-calling fees + platform fees + infrastructure + engineering time + operations and support**

Platform-based options are heavy on the first terms and light on engineering. Owning the stack flips that: lower per-minute cost, higher fixed cost and engineering effort. The break-even depends on your minutes, team, and risk tolerance. Model your own volumes rather than relying on generic claims, and include the cost of an on-call rotation if you self-host. See [the CPaaS margin trap and BYOC savings](/blog/cpaas-margin-trap-byoc-sip-savings).

## A safe migration plan

1. **Inventory.** List numbers, call flows, webhooks, recordings, integrations, and compliance obligations.
2. **Pick the target and design the edge.** Decide which option fits, and build the SIP edge, call control, and monitoring.
3. **Port numbers in waves.** Start with low-risk numbers. Number porting takes time, so begin early.
4. **Shadow and compare.** Run the new path in parallel and compare quality, answer rates, and cost.
5. **Shift traffic gradually.** Move a small percentage, then increase, with the ability to roll back instantly.
6. **Decommission last.** Keep the old path available until the new one has proven stable.

See [Migrating from Avaya to a Cloud Phone System: A Planning Guide](/blog/avaya-to-cloud-phone-system-migration-guide) for cutover techniques that apply here.

## When staying on Twilio is the right call

Staying is reasonable if your voice volume is modest, your team has no telephony expertise, you depend on its ecosystem, or the engineering cost of leaving exceeds the savings. A good alternative is not always a different vendor. Sometimes it is a smaller hybrid step.

## Building voice AI? Consider the telephony layer carefully

If your goal is an AI voice agent, the telephony choice affects latency and cost. Direct SIP into your own media layer can shorten the audio path compared with several hops through a platform. See [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes), [Pipecat vs LiveKit](/blog/pipecat-vs-livekit-agents-voice-ai-framework), and [OpenAI Realtime API with SIP telephony](/blog/openai-realtime-api-sip-telephony).

## Frequently asked questions

### What is the best open-source alternative to Twilio?
There is no single drop-in replacement. The usual open-source approach combines FreeSWITCH or Asterisk, Kamailio, and rtpengine with SIP trunks from carriers. It gives you control but requires telephony engineering.

### Is Telnyx a good Twilio alternative?
It is one of several credible CPaaS rivals. Whether it fits depends on your countries, call quality needs, API requirements, and pricing at your volume. Test it with real traffic and compare against the alternatives in your shortlist.

### Can I migrate from Twilio without changing my application?
Partly. Some providers offer compatible markup or webhooks, which reduces rewrite effort. A BYOC or open-source approach usually requires re-implementing call control, but can be done behind an abstraction layer so your application changes little.

### How long does a migration take?
It depends mostly on number porting and testing, not coding. Plan weeks to months for a phased move, especially with large number inventories.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [RFC 8224: Authenticated Identity Management in SIP (STIR)](https://datatracker.ietf.org/doc/html/rfc8224)
* [FreeSWITCH documentation](https://developer.signalwire.com/freeswitch/)
* [Kamailio documentation](https://www.kamailio.org/docs/)

---

**Thinking about moving voice off a CPaaS?** Our [telecom API and middleware](/services/telecom-api-middleware) and [custom VoIP development](/services/custom-voip-development) teams design carrier-abstracted platforms and run low-risk, phased migrations.
`
  },
  {
    id: '68',
    title: 'White Label VoIP: How to Build or Choose a Platform That Scales',
    excerpt: 'What goes into a white label VoIP platform, from softswitch and billing to multi-tenancy and U.S. compliance, and how to decide whether to build, buy, or combine both.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 16, 2026',
    updated: 'Nov 18, 2026',
    readTime: '7 min read',
    slug: 'white-label-voip-platform-architecture',
    image: 'https://images.unsplash.com/photo-1598746095597-b10285aaf183?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'White Label VoIP Platform: Build vs Buy Guide | Controva',
    seoDescription: 'What a white label VoIP platform needs: architecture, billing, multi-tenancy, compliance, and economics. Build, buy, or hybrid: how to decide before you launch.',
    content: `**White label VoIP means selling a voice platform that someone else built under your own brand.** The customer sees your name, your portal, and your pricing. Behind it sits a platform you either license, assemble from open-source parts, or build yourself. The right choice depends on how fast you must launch, how much you want to differentiate, and who will operate the platform.

## White label, private label, and reseller: what is the difference?

The terms overlap, and vendors use them loosely. A practical way to separate them:

| Model | Who owns the platform | Who owns the customer relationship | Your control |
|---|---|---|---|
| **Reseller or agent** | The provider | The provider (you earn commission or margin) | Low |
| **White label** | The provider | You, under your brand | Medium: branding, pricing, packaging |
| **Private label / own platform** | You (built or licensed with deep control) | You | High: features, routing, carriers, roadmap |

Always clarify who is the *service provider* in the eyes of regulators, because that decides who carries compliance obligations. See the compliance section below.

## What kinds of VoIP services get white labeled?

* **Hosted PBX and UCaaS.** Business phone systems with extensions, call queues, voicemail, and a softphone.
* **SIP trunking.** Origination and termination for customers' own PBXs.
* **CPaaS and voice APIs.** Programmable voice for developers.
* **Contact center.** Queues, agents, dialers, and reporting.
* **Wholesale and prepaid.** Termination and calling services with rating and balance control.

Each model needs a different mix of components, but they share a common core.

## What a white label VoIP platform needs

| Layer | Purpose | Typical technologies |
|---|---|---|
| **Call core** | Registration, call setup, routing, features | FreeSWITCH, Asterisk, Kamailio, or a commercial softswitch |
| **SIP edge / SBC** | Security, topology hiding, carrier interop | Kamailio or OpenSIPS plus rtpengine, or commercial SBC |
| **Media services** | IVR, voicemail, conferencing, recording, transcoding | FreeSWITCH, Asterisk |
| **Rating and billing** | Rates, invoices, prepaid balances, taxes, reseller commissions | Custom or commercial billing |
| **Provisioning** | Auto-configuration of phones and softphones | DHCP and HTTP(S) provisioning |
| **Portals and APIs** | Admin, reseller, and end-customer interfaces, branded | Web apps plus REST APIs |
| **Number management** | DID inventory, porting, caller ID | Carrier APIs plus internal tooling |
| **Monitoring and fraud control** | Quality, alerts, spend limits | CDR analytics, SIP capture, alerting |

See [softswitch architecture](/blog/what-is-a-softswitch-architecture), [Class 4 vs Class 5 softswitches](/blog/class-4-vs-class-5-softswitch), and [VoIP billing system architecture](/blog/voip-billing-system-architecture) for deeper detail on individual layers.

## Multi-tenancy and the reseller hierarchy

The defining engineering problem for white label is **many brands on one platform** without them interfering with each other.

Design for these from day one:

* **Tenant isolation.** Separate domains, numbers, routing, and data per customer, and per reseller brand above them.
* **A hierarchy of roles.** Platform owner, resellers, sub-resellers, and end customers, each with scoped permissions and their own pricing.
* **Per-tenant limits.** Concurrent calls, calls per second, spend caps, and allowed destinations, so one tenant cannot harm others or run up fraud.
* **Branding.** Custom domains, logos, colors, email templates, and softphone branding per reseller.
* **Per-tenant reporting and billing.** Usage and invoices rolled up correctly through the hierarchy.



## Build, buy, or combine?

| Factor | Buy a white label platform | Assemble from open source | Build custom |
|---|---|---|---|
| Time to market | Fastest | Moderate | Slowest |
| Upfront cost | Low | Moderate | Highest |
| Ongoing cost | Per-seat or per-minute fees | Infrastructure and engineering | Infrastructure and engineering |
| Differentiation | Limited | Good | Maximum |
| Control of roadmap | Vendor's | Yours | Yours |
| Margin potential | Lower | Higher | Highest at scale |
| Engineering needed | Little | Significant | Significant |

**Buy** when speed matters, your differentiation is in sales and service rather than technology, and volume is modest. **Assemble or build** when you need unique features, your own carrier relationships, higher margins at scale, or must avoid dependence on one vendor. **Combine** by launching on a white label platform and gradually replacing components, such as moving carrier routing or billing in-house, as you grow.

## Compliance: what regulators care about (U.S. overview)

Telecom is regulated, and white label does not remove your responsibility if you are the provider to the customer. Depending on your role and services, obligations can include:

* **Provider registration and reporting** with the FCC for interconnected VoIP, including contributions to universal service funds
* **Emergency calling (E911)** obligations, including location handling
* **Caller ID authentication (STIR/SHAKEN)** and robocall mitigation registration
* **Customer proprietary network information (CPNI)** protections for call detail data
* **Law-enforcement assistance** requirements for interconnected VoIP
* **State and local taxes and fees**
* **Number porting** rules and timelines

Requirements depend on your exact role, services, and customers, and they change. This is not legal advice. Engage telecom counsel early. See E911 compliance for VoIP and [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels).

## Economics: where margin comes from

Typical cost components:

* Carrier minutes and number rental
* Emergency-calling and regulatory fees
* Infrastructure and bandwidth
* Software licensing or engineering
* Support and operations staff
* Payment processing and bad debt

Typical margin levers:

* **Carrier strategy.** Multiple carriers with least-cost routing, and BYOC at volume. See [Wholesale VoIP Termination: How It Works, Pricing, Quality Metrics and Vendor Checklist](/blog/voip-wholesale-termination-business-guide).
* **Packaging.** Bundling per-seat pricing with included minutes and add-ons.
* **Reducing churn and support load** through good provisioning and a clear portal.
* **Fraud control**, since one compromised account can erase a month of margin.

## Common pitfalls

* **Underestimating billing.** Rating, taxes, proration, prepaid balances, and reseller commissions are harder than they look.
* **Treating E911 as an afterthought.** It is a legal obligation and a safety issue.
* **No fraud limits.** Always set spend and destination caps per tenant.
* **Noisy neighbors.** Without per-tenant limits, one customer can degrade everyone.
* **Weak provisioning.** Phone setup problems drive support cost and churn.
* **No exit plan from the vendor.** Negotiate data export and carrier portability before you depend on a platform.

## A phased launch roadmap

1. **Define the offer.** Services, target customers, pricing, and which compliance role you hold.
2. **Choose the platform approach** using the table above.
3. **Launch an MVP** with core calling, branded portal, billing, and one or two carriers.
4. **Add resilience.** Redundant carriers, failover, monitoring, and fraud controls.
5. **Scale and differentiate.** Own carrier routing, advanced features, integrations, and analytics.

## Frequently asked questions

### What is a white label VoIP provider?
A company that provides a ready-made voice platform that other businesses sell under their own brand, usually with a branded portal, billing, and support behind the scenes.

### How much does it cost to start a white label VoIP business?
It varies widely by approach. Costs include platform fees or engineering, carrier deposits, compliance work, and support staff. Model your own plan rather than relying on generic figures.

### Can I build a white label platform with open-source software?
Yes. Many providers use FreeSWITCH, Asterisk, and Kamailio as the core, then add billing, provisioning, and branded portals. It offers more control and margin but needs telephony engineering.

### Who is responsible for compliance in a white label arrangement?
It depends on who is the regulated provider to the customer. Do not assume your platform vendor handles it. Confirm responsibilities in writing and consult telecom counsel.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [FreeSWITCH documentation](https://developer.signalwire.com/freeswitch/)
* [Kamailio documentation](https://www.kamailio.org/docs/)

---

**Planning a white label or multi-tenant voice platform?** Our [custom VoIP development](/services/custom-voip-development) team designs and builds platforms with branding, billing, and carrier-grade routing built in. See also [custom VoIP development](/services/custom-voip-development).
`
  },
  {
    id: '69',
    title: 'AI Outbound Calling: Architecture, Compliance, and What Actually Works',
    excerpt: 'AI outbound calling uses voice agents to place calls at scale, from appointment reminders to lead follow-up. Here is how the system is built, what the legal guardrails are in the US, and where teams go wrong.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Sep 17, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'ai-outbound-calling-architecture-compliance',
    image: 'https://images.unsplash.com/photo-1771758249853-415175dc29b9?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'AI Outbound Calling | Controva',
    seoDescription: 'AI outbound calling uses voice agents to place calls at scale, from appointment reminders to lead follow-up.',
    content: `
AI outbound calling means a voice agent, rather than a human, places the call, holds a natural conversation, and takes an action: confirming an appointment, following up on a lead, collecting a payment promise, or running a survey. Done well, it extends your team's reach. Done badly, it generates complaints, blocked numbers, and legal exposure.

This guide covers how the system is built and the compliance rules you must design around from day one.

## How an AI Outbound Calling System Works

An outbound AI call has four layers:

1. **Campaign and dialing logic.** A scheduler selects contacts, respects calling windows and rate limits, and decides when to place each call. It also handles retries and suppression lists.
2. **Telephony.** SIP trunks to one or more carriers place the call. A media server such as FreeSWITCH bridges the call to your AI pipeline. Call setup, answering-machine detection, and call transfer happen here.
3. **The voice AI pipeline.** Streaming speech recognition converts the callee's speech to text, a language model decides what to say and which tools to call, and streaming text-to-speech speaks the response. End-to-end latency decides whether the conversation feels natural. See [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes).
4. **Integrations.** The agent reads and writes your CRM, calendar, or ticketing system through function calls. See [AI voice agent development](/services/ai-voice-agents-usa).

## The Technical Details That Make or Break Quality

* **Answering-machine detection.** Leaving a scripted message on a voicemail is different from starting a live conversation. Detection is imperfect, so design graceful behavior for both outcomes.
* **Barge-in.** Callees interrupt. Your agent must stop speaking quickly and respond to what was said. See [barge-in detection for voice AI agents](/blog/barge-in-detection-voice-ai-agents).
* **Latency budget.** Every hundred milliseconds of silence reduces trust. Stream every stage and keep the pipeline physically close to your media server.
* **Fallback to a human.** Define clear triggers for transferring to a live agent, and make the transfer warm, with context passed along.
* **Observability.** Record outcomes, transcripts where lawful, and disposition codes so you can measure answer rate, completion rate, and failure reasons.

## Compliance: Design It In, Do Not Bolt It On

Outbound calling is among the most regulated uses of the phone network in the United States. The following is a general overview, not legal advice, and you should confirm requirements with counsel for your specific use case and states.

* **TCPA.** The Telephone Consumer Protection Act restricts autodialed and prerecorded or artificial-voice calls, and generally requires appropriate consent. The FCC has stated that AI-generated voices fall under the artificial-voice rules, so treat AI outbound calling as a regulated activity. Our post on TCPA compliance for AI outbound calling covers this in detail.
* **Do Not Call.** Scrub against the national registry and applicable state lists, and maintain your own internal suppression list.
* **Calling hours and state rules.** Many states have their own time-of-day limits and registration requirements.
* **Caller ID authentication.** STIR/SHAKEN attestation affects whether your calls are labeled or blocked. See [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels).
* **Call recording consent.** Recording laws vary by state, with some requiring all-party consent. See our call recording compliance state guide.
* **Disclosure.** Be transparent when the caller is an AI. It is increasingly expected, and in some places required.

## Where Teams Go Wrong

* Treating it as a purely technical problem and skipping consent management
* Blasting numbers without monitoring reputation, which leads to spam labeling
* Using a voice agent for conversations that need human judgment
* Ignoring latency and ending up with an agent that talks over people
* Not measuring outcomes beyond "calls placed"

## Start With a Narrow, Consented Use Case

The strongest deployments start small: appointment reminders and confirmations for existing customers who have opted in, or follow-up to inbound inquiries. These have clear consent, a clear goal, and measurable results. Expand only after the pipeline, compliance process, and monitoring have proven themselves.

## A Pre-Dial Gate in Code

Compliance rules work only if the dialer cannot skip them. Put one function between the contact list and the carrier, and make it refuse by default:

1. Is there recorded consent for this number and this purpose?
2. Is the number on your internal suppression list or an applicable Do Not Call list?
3. Is it inside permitted hours in the recipient's local time zone?
4. Has the attempt limit for this contact been reached?
5. Is the campaign approved and still active?

Log the answer to each check with a timestamp. When someone asks why a call was placed, that log is your evidence.

## Handling Opt-Outs on the Call

The agent must recognise "stop calling me" in its many forms, confirm, add the number to suppression immediately and end the call politely. Test this as carefully as the sales path, including interruptions and mild swearing. A missed opt-out is the most expensive recognition error you can make.

## Rollout in Stages

Run the first campaign at very low volume and listen to calls, where recording is lawful and disclosed. Check answer rate, early hang-ups, transfer rate and complaints before increasing pace. A sharp fall in answer rate often means your numbers are being labelled; see [caller ID reputation](/blog/caller-id-reputation-spam-likely-fix).

---

**Planning an outbound voice AI program?** Our [AI voice agent development](/services/ai-voice-agents-usa) team builds low-latency voice agents with the telephony, consent controls, and CRM integrations described above, and can pair them with an [AI receptionist](/services/ai-receptionist) for inbound coverage.
`
  },
  {
    id: '70',
    title: 'HIPAA Compliant VoIP: Requirements, Architecture, and a Practical Checklist',
    excerpt: 'What makes a VoIP system HIPAA compliant? This guide covers the technical safeguards, business associate agreements, call recording and voicemail rules, and the architecture decisions that matter for healthcare practices.',
    category: 'Healthcare & Compliance',
    author: 'Muhammad Aafaq',
    date: 'Sep 18, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'hipaa-compliant-voip-requirements-architecture',
    image: 'https://images.unsplash.com/photo-1581982231900-6a1a46b744c9?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'HIPAA Compliant VoIP | Controva',
    seoDescription: 'What makes a VoIP system HIPAA compliant? This guide covers the technical safeguards, business associate agreements, call recording and voicemail rules…',
    content: `
Healthcare practices run on the phone. Patients call to book appointments, discuss symptoms, and ask about test results, which means voice calls, voicemails, and recordings routinely contain protected health information (PHI). When that traffic runs over VoIP, the system carrying it falls under the HIPAA Security Rule.

There is no such thing as a VoIP product that is "HIPAA certified" by a government body. Compliance is a combination of how the system is built, how it is configured, and the agreements and processes around it. This guide is a technical overview, not legal advice, so involve your compliance officer or counsel for your specific situation.

## Does HIPAA Apply to Your Phone System?

If your organization is a covered entity (a provider, health plan, or clearinghouse) or a business associate handling PHI, then yes, whenever calls, voicemails, call recordings, or transcripts contain PHI. The vendor or engineering partner operating your phone infrastructure is generally a business associate and must sign a **Business Associate Agreement (BAA)** with you.

## The Technical Safeguards That Matter

The Security Rule's technical safeguards map onto VoIP like this:

### Encryption in transit

Signaling and media should be encrypted. That means **SIP over TLS** for signaling and **SRTP** for media, so calls cannot be read or modified in transit. Encryption of data in transit is addressable under HIPAA, meaning you must implement it or document an equivalent alternative, and in practice there is little justification for skipping it. See [SIP over TLS and SRTP: How to Secure VoIP Signaling and Media](/blog/sip-tls-srtp-secure-voip-setup).

### Encryption at rest

Call recordings, voicemail audio, and transcripts must be stored encrypted, with managed keys and restricted access.

### Access controls and audit logging

Only authorized staff should be able to retrieve recordings or voicemail. Use unique user IDs, role-based access, and automatic session timeouts. Log who accessed which recording and when, and retain those logs.

### Integrity and availability

PHI must not be improperly altered, and the system must stay available. This is why redundancy and disaster recovery belong in the compliance conversation, not just the engineering one.

### Retention and disposal

Define how long recordings are kept, where, and how they are securely deleted. Retention rules also depend on state law and your own policies.

## Architecture Decisions That Affect Compliance

* **Where media and recordings are stored.** Know exactly which systems and vendors touch PHI, and ensure each has a BAA.
* **Third-party services in the call path.** Transcription, analytics, and AI services that receive audio or text containing PHI also need appropriate agreements and safeguards. This applies directly to AI receptionists. See our [HIPAA-compliant voice AI guide](/blog/hipaa-compliant-voice-ai-guide).
* **Network isolation.** Segment voice infrastructure, restrict administrative access, and keep management interfaces off the public internet.
* **SBC at the edge.** A session border controller hides internal topology, enforces encryption policy, and blocks malicious traffic. See [session border controller architecture](/blog/session-border-controller-architecture).
* **Call recording consent.** HIPAA is not the only law. State recording-consent rules also apply. See our call recording compliance state guide.

## Practical Checklist

* Signed BAA with every vendor that touches PHI
* TLS for signaling and SRTP for media enforced, not optional
* Recordings, voicemail, and transcripts encrypted at rest
* Role-based access with audit logs
* Documented retention and disposal policy
* Redundancy and a tested recovery plan
* Staff training on what can and cannot be discussed or left in voicemail
* Periodic risk assessment, as the Security Rule requires

## A Note on Cloud Phone Providers

Many UCaaS vendors will sign a BAA, but often only for specific plans, and the BAA may exclude features such as certain integrations, transcription, or AI add-ons. Read the scope carefully. If your requirements go beyond what a packaged product covers, a purpose-built architecture can give you precise control over where PHI lives.

## Map Where the Patient Information Goes

Before choosing controls, list every place a call can leave a trace:

| Item | Questions to answer |
| --- | --- |
| Call audio | Is it encrypted on every leg? |
| Recordings | Where are they stored, who can play them, when are they deleted? |
| Voicemail | Is it emailed as an attachment to a personal mailbox? |
| Transcripts | Which service creates them, and is there a BAA? |
| Call records | Do numbers and names appear in exports or dashboards? |
| Backups | Are they encrypted and covered by the same retention? |

Gaps are usually found in the last four rows, not in the call itself.

## Voicemail and Messages

Agree on what staff may leave in a message: typically the caller's name, the practice and a number to call back, without diagnoses or results, unless the patient has asked otherwise. This follows the "minimum necessary" idea that runs through HIPAA.

## Evidence to Keep

Keep signed BAAs, your risk assessment, access review records, training records and incident notes. The rules require compliance documentation to be kept for six years, which is separate from how long you keep recordings.

## Rules Can Change

HHS proposed updates to the Security Rule in early 2025 that would state several safeguards, including encryption, more strictly. Check the current status with your compliance adviser before relying on older summaries, including this one.

---

**Building or auditing a phone system for a healthcare organization?** Our [healthcare VoIP engineering](/services/healthcare-voip-usa) team designs encrypted, redundant telephony for practices and health-tech companies, and our [AI receptionist](/services/ai-receptionist) service handles inbound patient calls with HIPAA-aware architecture.
`
  },
  {
    id: '71',
    title: 'Pipecat vs LiveKit Agents: Choosing a Framework for Real-Time Voice AI',
    excerpt: 'Pipecat and LiveKit Agents are two popular open-source frameworks for building voice AI agents. Here is how they differ in architecture, transport, and operations, and how to choose between them.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Sep 19, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'pipecat-vs-livekit-agents-voice-ai-framework',
    image: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Pipecat vs LiveKit Agents | Controva',
    seoDescription: 'Pipecat and LiveKit Agents are two popular open-source frameworks for building voice AI agents.',
    content: `
Building a voice AI agent from scratch means wiring together streaming speech recognition, a language model, text-to-speech, turn detection, interruption handling, and a transport that carries audio to and from the caller. Two open-source frameworks have become common starting points for that work: **Pipecat** and **LiveKit Agents**.

Both are good. They make different assumptions, and the right choice depends on how your calls reach the agent and how you plan to run it. Details change quickly in this space, so verify current features against each project's documentation before committing.

## What Each Framework Is

**Pipecat** is an open-source Python framework for building real-time voice and multimodal agents. Its core idea is a **pipeline of processors**: audio frames flow through stages such as voice activity detection, speech-to-text, the LLM, and text-to-speech, and each stage can be swapped for a different provider. It supports multiple transports, so the same pipeline can sit behind a WebRTC connection, a websocket, or a telephony integration.

**LiveKit Agents** is a framework built on top of **LiveKit**, an open-source WebRTC platform with a selective forwarding unit (SFU). Agents join a LiveKit room as participants, alongside human users, and exchange audio and data over the same real-time infrastructure. LiveKit also provides telephony features for connecting SIP calls into rooms.

## Architectural Differences That Matter

### Transport and where the call lives

With LiveKit, the call becomes a participant in a room. That fits products that mix humans and agents, such as a support session where a person can join, a video call with an AI participant, or a multi-party conversation. The SFU handles media routing, scaling, and reconnection.

With Pipecat, the framework is transport-agnostic. It is a strong fit when you already have a media path, for example a FreeSWITCH or SIP stack delivering audio over a websocket, and you want to plug the AI pipeline into it.

### Control over the pipeline

Pipecat exposes the frame-level pipeline, so custom processors, filters, and unusual provider combinations are straightforward. LiveKit Agents provides a higher-level agent abstraction with built-in turn detection and plugin support for common providers, which can be faster to get running but may be less flexible for unusual flows.

### Operations and scaling

LiveKit gives you an SFU and room model to scale, whether self-hosted or on its cloud offering. Pipecat agents are processes you deploy and scale yourself. In both cases, the agent workers, not the framework, are usually where latency and cost accumulate.

## Telephony Is Where Choices Get Real

Most business voice AI is a phone call, so how the framework meets the PSTN matters more than a framework comparison on paper.

* If you already run SIP infrastructure, you can bridge calls into either framework. Our post on [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes) covers the latency budget across carrier, media server, and AI pipeline.
* Codec and sample-rate conversion between 8 kHz telephony audio and the 16 or 24 kHz audio many models prefer affects both quality and latency. See [Opus vs G.711 for voice AI](/blog/opus-vs-g711-codec-voice-ai).
* Carrier choice, regional placement, and media anchoring affect round-trip time as much as model choice does.

## Which One Should You Choose?

| Situation | Better fit |
| --- | --- |
| Humans and agents share a session, or you need video | LiveKit Agents |
| You already run SIP/FreeSWITCH and want to attach AI to existing calls | Pipecat |
| You need fine-grained control over each pipeline stage | Pipecat |
| You want a managed or self-hosted SFU with rooms included | LiveKit Agents |
| You are building a browser or mobile voice experience | Either |

These are tendencies, not rules. Teams ship excellent products on both.

## What Neither Framework Solves for You

* Carrier connectivity, number provisioning, and call routing
* Compliance such as consent, recording rules, and HIPAA where relevant
* Turn-taking quality tuned to your callers and domain
* Monitoring, evaluation, and regression testing of conversations
* High availability and failover under real call volume

Choosing a framework is perhaps ten percent of a production voice AI system. The rest is telephony, integration, and operations.

## Run the Same Call Through Both

A one week spike settles this better than any table. Build one narrow agent, such as taking an appointment request, in each framework with the same speech, model and voice providers. Then compare:

- Time from the caller finishing to the first audio of the reply, at the median and the 95th percentile.
- What happens when the caller interrupts.
- How a transfer to a person is done.
- What you can see in the logs when a call goes wrong.
- How many lines of your own code each needed.
- How you would deploy a new version without cutting off live calls.

Keep your business logic, prompts and tool definitions in plain modules that neither framework owns. That makes the comparison fair, and it keeps a later switch from becoming a rewrite.

---

**Deciding how to build your voice agent stack?** Our [AI voice agent development](/services/ai-voice-agents-usa) team builds production voice agents on Pipecat, LiveKit, and custom pipelines, connected to real carrier infrastructure through our [FreeSWITCH engineering](/services/freeswitch-development) practice.

**Related reading:** The Future of Voice AI: What's Next After the AI Receptionist
    `
  },
  {
    id: '73',
    title: 'VoIP Quality Testing: MOS, Jitter, Packet Loss, and the Tools to Measure Them',
    excerpt: 'Bad call quality is rarely random. This guide explains the metrics that define VoIP quality, how to test them before and after launch, and which open-source tools are used to do it.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 21, 2026',
    readTime: '8 min read',
    slug: 'voip-quality-testing-mos-jitter-packet-loss',
    image: 'https://images.unsplash.com/photo-1680992046626-418f7e910589?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP Quality Testing | Controva',
    seoDescription: 'Bad call quality is rarely random. This guide explains the metrics that define VoIP quality, how to test them before and after launch…',
    content: `
"The calls sound bad" is the most common and least useful bug report in telephony. Quality problems are measurable. Once you know which metric is off, you can usually trace the cause to the network, the codec, the media path, or the capacity of a specific node.

This guide covers the core VoIP quality metrics, the kinds of testing worth doing, and the tools engineers use.

## The Metrics That Define Call Quality

### Latency (one-way delay)

The time audio takes to travel from speaker to listener. A commonly cited guideline from ITU-T G.114 is to keep one-way delay under about 150 ms for good interactive conversation. Beyond that, people start talking over each other.

### Jitter

Variation in packet arrival time. Packets sent at even intervals arrive unevenly, and the receiver uses a **jitter buffer** to smooth them out. A bigger buffer hides more jitter but adds delay. Persistent jitter shows up as choppy or robotic audio.

### Packet loss

Packets that never arrive. Modern codecs conceal small amounts of loss, but sustained loss causes dropouts. Loss usually points to congestion, a bad link, wireless interference, or an overloaded device.

### MOS (Mean Opinion Score)

A score from 1 to 5 estimating perceived call quality. It was originally collected from human listeners; in practice, systems **estimate** MOS from measurements using models such as the ITU-T E-model (R-factor). A score above roughly 4.0 is generally considered good for traditional voice, though wideband codecs can change what "good" sounds like. Treat estimated MOS as a trend indicator, not an absolute truth.

### Call setup success and post-dial delay

Quality is not only audio. Failed call attempts and long delays before the far end rings are quality problems too.

## Types of VoIP Testing

### Network readiness testing

Before deploying, measure the network between sites and carriers for latency, jitter, and loss under realistic load. Test at busy hours, not at midnight.

### Functional and interoperability testing

Verify registration, call flows, transfers, DTMF, codec negotiation, and behavior with each phone model and carrier you will use. Many production incidents are interoperability bugs between two systems that are each individually correct.

### Load and capacity testing

Generate concurrent calls to find where the system degrades. This tells you your real concurrency limit and how it fails: gracefully, or by collapsing. We cover this in depth in [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial) and [FreeSWITCH horizontal scaling with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio).

### Failover testing

Pull the plug on a media node, a carrier, or a database replica during active calls and observe what happens. Redundancy that has never been tested is a hypothesis.

### Continuous monitoring

Testing before launch is not enough. Quality changes as networks, carriers, and load change. Passive monitoring of live calls and active synthetic test calls catch regressions early.

## Common VoIP Test Tools

* **SIPp** is an open-source SIP traffic generator widely used to simulate call load and run scripted call flows.
* **sipvicious and similar scanners** help test your exposure to hostile SIP traffic, which is a security test rather than a quality test, and should only be run against systems you own or are authorized to test.
* **Wireshark** decodes SIP and RTP, and its telephony features include RTP stream analysis that reports jitter and loss per stream.
* **Homer (HEP-based capture)** collects SIP and RTCP data from servers such as Kamailio and FreeSWITCH for ongoing troubleshooting and call-flow visualization.
* **RTCP and RTCP-XR reports** supply per-call quality statistics from endpoints and media servers.
* **Commercial synthetic-call and monitoring platforms** run scheduled test calls across carriers and regions.

## A Practical Troubleshooting Order

When quality drops, work from the outside in:

1. **Is it everywhere or isolated?** One user, one site, one carrier, or one node narrows the cause quickly.
2. **Check the network path** for loss and jitter between the endpoints and the media server.
3. **Check codec and transcoding.** Unnecessary transcoding adds delay and degrades audio. See [Opus vs G.711 codecs](/blog/opus-vs-g711-codec-voice-ai).
4. **Check NAT and media anchoring.** Misrouted media causes one-way audio and long paths. See [SIP ALG: what it is and how to disable it](/blog/sip-alg-what-it-is-how-to-disable).
5. **Check server resources.** CPU saturation on a media node produces jitter that looks like a network problem.
6. **Compare SIP traces with RTP statistics** to link call events to quality changes.

## Set Targets Before You Test

Decide what "good" means for your product: maximum acceptable post-dial delay, target estimated MOS, acceptable loss under peak load, and recovery time after a node failure. Without targets, test results are just numbers.

---

**Need to prove your VoIP platform can handle production load, or find why quality drops?** Our [enterprise VoIP DevOps](/services/enterprise-voip-devops) team builds monitoring, load testing, and failover validation for telephony platforms, and our [FreeSWITCH engineering](/services/freeswitch-development) team tunes media servers for high concurrency.
`
  },
  {
    id: '74',
    title: 'Building an Open-Source SBC with Kamailio and rtpengine',
    excerpt: 'You can build a capable session border controller from open-source parts. This guide explains how Kamailio and rtpengine work together, what they do well, and where a commercial SBC is still the better choice.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 22, 2026',
    readTime: '9 min read',
    slug: 'open-source-sbc-kamailio-rtpengine',
    image: 'https://images.unsplash.com/photo-1489436969537-cf0c1dc69cba?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Building an Open-Source SBC with Kamailio and rtpengine',
    seoDescription: 'You can build a capable session border controller from open-source parts.',
    content: `
A session border controller (SBC) sits at the edge of a voice network and handles the jobs that raw SIP servers should not: hiding internal topology, normalizing messages between incompatible systems, enforcing security policy, and anchoring media. Commercial SBCs do this well, and they are priced accordingly.

For many platforms, an **open-source SBC** built from Kamailio and rtpengine is a practical alternative. It is a common pattern in carrier and SaaS telephony, and it is worth understanding what you are signing up for.

## The Two Building Blocks

### Kamailio: the signaling layer

Kamailio is a high-performance open-source SIP server. In an SBC role it acts as a **stateful SIP proxy**. It receives requests from the outside, applies logic written in its routing script, and forwards them to internal systems. Its strengths are speed, a rich module ecosystem, and flexible routing logic.

Typical SBC functions implemented in Kamailio:

* **Topology hiding**, so external parties never see internal addresses
* **Authentication and access control**, including IP allow-lists and digest authentication
* **Rate limiting and flood protection**, using modules such as pike and htable
* **Load balancing and failover** across internal FreeSWITCH or Asterisk nodes, using the dispatcher module
* **Header manipulation** and normalization for carriers with quirks
* **Routing** by dialed number, source, or tenant, including least-cost decisions

### rtpengine: the media layer

Kamailio handles signaling only; it does not touch audio. rtpengine is an open-source media proxy that relays RTP so that media flows through your controlled address rather than directly between endpoints. Kamailio talks to it through the rtpengine module, instructing it when to start and stop relaying a call.

What rtpengine adds:

* **Media anchoring and NAT traversal**, which fixes many one-way audio cases
* **Transcoding** between codecs where needed
* **SRTP and DTLS** handling, so you can encrypt on one side and use plain RTP on the other
* **Interworking between WebRTC and traditional SIP** endpoints
* Optional packet-forwarding in the Linux kernel for high throughput

## How They Fit Together

A simplified call flow looks like this:

1. A SIP INVITE arrives at Kamailio from a carrier or customer.
2. Kamailio authenticates or allows the source, checks rate limits, and decides the destination.
3. Kamailio asks rtpengine to rewrite the SDP so media is anchored through rtpengine.
4. Kamailio forwards the INVITE to an internal node, such as FreeSWITCH, chosen by the dispatcher.
5. Audio then flows through rtpengine, while signaling continues through Kamailio for the life of the call.

This separation of signaling and media lets each scale independently. For scaling patterns on the media side, see [FreeSWITCH horizontal scaling with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio).

## Where an Open-Source SBC Excels

* **Cost and flexibility.** No per-session license fees, and you can implement exactly the routing logic you need.
* **Scale.** Kamailio is capable of handling very large registration and call-setup rates when configured well.
* **Integration.** Routing decisions can query your own databases and APIs, which suits multi-tenant platforms and custom billing.
* **WebRTC.** Combining Kamailio with rtpengine is a common way to bridge browser clients into SIP infrastructure.

## Where It Falls Short

* **You build and maintain it.** The routing script is code that needs testing and version control.
* **Carrier certification and support.** Some carriers or enterprises require a specific certified SBC vendor.
* **Built-in features.** Commercial SBCs ship with polished management interfaces, extensive interoperability profiles, and vendor support. You assemble equivalents yourself.
* **Security responsibility.** You must harden the edge, keep software patched, and monitor for attacks, which is a significant ongoing commitment.

## Design Considerations Before You Build

* **High availability.** Run at least two Kamailio instances with a floating IP or DNS-based failover, and multiple rtpengine nodes, so a single failure does not drop calls. See VoIP disaster recovery and failover design.
* **Capacity planning.** Size rtpengine for the media load, since it carries every audio packet. Test it, as covered in [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial).
* **Security.** Rate limit aggressively, restrict by IP where possible, use TLS, and monitor for scanning and toll-fraud attempts.
* **Observability.** Capture SIP traces and metrics from day one so you can troubleshoot.
* **Encryption policy.** Decide which legs use TLS and SRTP. See [SIP over TLS and SRTP: How to Secure VoIP Signaling and Media](/blog/sip-tls-srtp-secure-voip-setup).

For a vendor-neutral look at how SBC responsibilities divide, read our overview of [session border controller architecture](/blog/session-border-controller-architecture).

## Build, Buy, or Hybrid?

If you operate a carrier-style platform, run multi-tenant telephony, or need custom routing logic, an open-source SBC is often the right foundation. If you are an enterprise that needs certified interoperability with a specific PBX or carrier and prefers vendor support, a commercial SBC may be worth the license. Some organizations use a commercial SBC at the customer edge and open-source components internally.

---

**Designing or hardening a SIP edge?** Our [Kamailio load balancing and SBC engineering](/services/kamailio-load-balancing) team builds highly available Kamailio and rtpengine deployments, and our [FreeSWITCH engineering](/services/freeswitch-development) team builds the media tier behind them.
`
  },
  {
    id: '75',
    title: 'SIP Response Codes Explained: Troubleshooting 403, 408, and 503 Errors',
    excerpt: 'SIP response codes tell you exactly where a call failed, if you know how to read them. This guide explains the 4xx, 5xx, and 6xx families and gives a practical troubleshooting path for 403 Forbidden, 408 Request Timeout, and 503 Service Unavailable.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 23, 2026',
    readTime: '8 min read',
    slug: 'sip-response-codes-403-408-503-troubleshooting',
    image: 'https://images.unsplash.com/photo-1682559736721-c2e77ff4c650?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP Response Codes Explained | Controva',
    seoDescription: 'SIP response codes tell you exactly where a call failed, if you know how to read them.',
    content: `
Every SIP request gets a response, and the response code is the single most useful clue you have when a call fails. SIP borrows its numbering from HTTP, so if you have read web server logs, the families will feel familiar. Reading them accurately saves hours of guessing.

## The Response Code Families

| Range | Meaning | Example |
| --- | --- | --- |
| 1xx | Provisional: still working on it | 100 Trying, 180 Ringing, 183 Session Progress |
| 2xx | Success | 200 OK |
| 3xx | Redirection | 302 Moved Temporarily |
| 4xx | Client error: the request cannot be fulfilled as sent | 401, 403, 404, 408, 486 |
| 5xx | Server error: the server failed to fulfill a valid request | 500, 503 |
| 6xx | Global failure: the call will not succeed anywhere | 603 Decline |

The distinction between 4xx and 5xx matters for troubleshooting. A 4xx usually means look at the request, the credentials, or the dial plan. A 5xx usually means look at the server or the next hop.

## 403 Forbidden

**What it means:** the server understood the request and refuses to fulfill it. Unlike 401, authenticating again will not help.

**Common causes:**

* The source IP is not on the carrier's or SBC's allow-list
* The account is disabled, out of balance, or blocked for the destination (for example international calls)
* The caller ID or number format is not permitted
* A fraud-prevention or rate-limit rule fired
* Registration succeeded, but the account lacks permission for that route

**How to troubleshoot:**

1. Confirm the public IP your traffic is coming from. NAT or a changed ISP address is a frequent culprit.
2. Check the carrier or platform account for balance, status, and destination permissions.
3. Compare the From, P-Asserted-Identity, and dialed number formats against what the provider requires.
4. Review the server logs for the reason string, which is often included in the response.

## 408 Request Timeout

**What it means:** no final response arrived in time, so a transaction timed out.

**Common causes:**

* The request never reached the destination: firewall, routing, or wrong port
* The response never came back: asymmetric routing or NAT issues, which is a classic SIP ALG symptom (see [SIP ALG: what it is and how to disable it](/blog/sip-alg-what-it-is-how-to-disable))
* The far-end server is overloaded or down
* Transport mismatch, such as sending UDP to a TLS-only endpoint
* MTU problems that fragment large SIP messages over UDP

**How to troubleshoot:**

1. Capture on both sides and check whether the request arrived at all.
2. Verify the transport (UDP, TCP, TLS) and port both ends expect.
3. Look for retransmissions in the trace. Repeated identical requests indicate a lost response or a silent far end.
4. Check NAT, firewall rules, and keep-alive settings. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup).
5. Switch large messages to TCP or TLS if fragmentation is suspected.

## 503 Service Unavailable

**What it means:** the server is temporarily unable to handle the request, due to overload or maintenance. It may include a Retry-After header.

**Common causes:**

* All trunks or gateways are busy or down, so the dispatcher has nowhere to send the call
* Capacity limits reached, such as concurrent call caps or CPS (calls per second) limits
* A downstream dependency such as a database or billing check failed
* Health checks have marked a backend as down
* A carrier is rejecting traffic because of congestion

**How to troubleshoot:**

1. Find out which hop generated the 503, since a 503 can be passed along from further downstream. The Server and Via headers help.
2. Check capacity: concurrent calls and calls per second against configured limits.
3. Check dispatcher or load balancer health status and the state of each backend.
4. Review upstream carrier status, and confirm that failover to a secondary route is configured and working.
5. Run a load test to confirm the real limit. See [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial).

## Other Codes Worth Knowing

* **401 / 407:** authentication required. Normal during registration challenge, a problem only if it repeats after valid credentials.
* **404 Not Found:** the dialed number or user does not exist at that destination.
* **486 Busy Here:** the callee is busy.
* **480 Temporarily Unavailable:** the user is not currently reachable, often because they are not registered.
* **488 Not Acceptable Here:** codec or media negotiation failed. Check the SDP offered against what the far end supports.
* **603 Decline:** the callee rejected the call outright.

## A General Troubleshooting Method

1. **Get a trace of the failing call.** Without one you are guessing.
2. **Identify who sent the final response.** The code means different things from a phone, a proxy, a carrier, or a PBX.
3. **Follow the dialog from INVITE to final response,** noting timing and retransmissions.
4. **Change one variable at a time** and retest.
5. **Add monitoring.** Capturing SIP traces continuously, for example with HEP, makes the next failure a five-minute investigation instead of a five-hour one. See [VoIP quality testing](/blog/voip-quality-testing-mos-jitter-packet-loss).

---

**Chasing intermittent call failures in a production platform?** Our [FreeSWITCH engineering](/services/freeswitch-development) team debugs and hardens media and signaling stacks, and our [Kamailio load balancing](/services/kamailio-load-balancing) team builds routing and failover that fails over cleanly instead of returning 503s.

**Related reading:** [SIP Forking Explained: Parallel and Serial Ringing for Hunt Groups and Multi-Device Users](/blog/sip-forking-parallel-serial-ringing)
    `
  },
  {
    id: '76',
    title: 'What Is SIP? The Session Initiation Protocol Explained for Engineers',
    excerpt: 'SIP is the signaling protocol that sets up, modifies, and ends voice and video sessions over IP. This guide explains SIP methods and requests, response codes, a real message example, the call flow, and where SIP fits next to RTP, SDP, and WebRTC.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 24, 2026',
    updated: 'Dec 16, 2026',
    readTime: '7 min read',
    slug: 'what-is-sip-protocol-how-it-works',
    image: 'https://images.unsplash.com/photo-1548544027-1a96c4c24c7a?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'What Is SIP? Methods, Call Flow and How It Works | Controva',
    seoDescription: 'SIP starts, changes and ends calls over IP. Learn SIP methods and requests, response codes, an example INVITE, the call flow, components, and common problems.',
    content: `**SIP (Session Initiation Protocol) is the signaling protocol that starts, changes, and ends real-time sessions such as voice calls over an IP network.** It does not carry the audio itself. SIP negotiates the call; a separate protocol, RTP, carries the media. Understanding that split explains most VoIP behavior and most VoIP bugs.

SIP is defined by the IETF in RFC 3261 and extended by many later RFCs. It is the signaling protocol behind most business phone systems, SIP trunks, and carrier voice networks.

## How SIP works in one paragraph

SIP is a text-based, request/response protocol modeled on HTTP. A device sends a request such as \`INVITE\`, and the far side answers with a numbered response such as \`180 Ringing\` or \`200 OK\`. Along the way, the two sides exchange a description of the media they can handle using SDP, then audio flows directly between them over RTP. When one side hangs up, a \`BYE\` request ends the session.

## SIP requests and responses

Everything in SIP is either a **request** or a **response**.

* A **request** names a method (what you want to do) and a target, written as a SIP URI such as \`sip:alice@example.com\`.
* A **response** carries a three-digit status code that says what happened.

Response codes group by their first digit:

| Class | Meaning | Examples |
|---|---|---|
| **1xx** | Provisional: working on it | 100 Trying, 180 Ringing, 183 Session Progress |
| **2xx** | Success | 200 OK |
| **3xx** | Redirection | 301 Moved Permanently, 302 Moved Temporarily |
| **4xx** | Client error | 401 Unauthorized, 403 Forbidden, 404 Not Found, 408 Request Timeout |
| **5xx** | Server error | 500 Server Internal Error, 503 Service Unavailable |
| **6xx** | Global failure | 603 Decline |

Our guide to [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting) explains the ones you will meet most often.

## SIP methods

A method is the verb of a SIP request. RFC 3261 defines six core methods, and extensions add more.

| Method | Purpose | Defined in |
|---|---|---|
| **INVITE** | Start a session, or change one that is active (a re-INVITE) | RFC 3261 |
| **ACK** | Confirm the final response to an INVITE | RFC 3261 |
| **BYE** | End an established session | RFC 3261 |
| **CANCEL** | Abandon an INVITE that has not been answered | RFC 3261 |
| **REGISTER** | Tell a registrar where a user can be reached | RFC 3261 |
| **OPTIONS** | Ask what the far end supports; often used as a keep-alive | RFC 3261 |
| **PRACK** | Acknowledge a provisional response reliably | RFC 3262 |
| **UPDATE** | Change session parameters before the call is answered | RFC 3311 |
| **REFER** | Ask the other party to contact a third party, used for call transfer | RFC 3515 |
| **SUBSCRIBE** and **NOTIFY** | Subscribe to and deliver event notifications, such as presence or voicemail lamps | RFC 6665 |
| **PUBLISH** | Publish event state such as presence | RFC 3903 |
| **MESSAGE** | Send an instant message | RFC 3428 |
| **INFO** | Carry mid-session information such as DTMF in some setups | RFC 6086 |

The full flow of the most important method is in [SIP INVITE call flow explained](/blog/sip-invite-call-flow-explained).

## What a SIP message looks like

Here is a simplified INVITE, using documentation addresses:

\`\`\`
INVITE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 203.0.113.10:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
From: "Alice" <sip:alice@example.com>;tag=1928301774
To: <sip:bob@example.com>
Call-ID: a84b4c76e66710@203.0.113.10
CSeq: 314159 INVITE
Contact: <sip:alice@203.0.113.10:5060>
Content-Type: application/sdp
Content-Length: 142

(SDP body here)
\`\`\`

* **Via** records the path the request took, so responses can return the same way.
* **From** and **To** identify the parties.
* **Call-ID** and the From/To tags identify the dialog, so both sides know which call a message belongs to.
* **CSeq** orders requests inside a dialog.
* **Contact** says where to send later requests directly.
* The **body** carries SDP. A full reference to the headers is in our [SIP headers guide](/blog/sip-headers-reference-guide).

## A SIP call session, step by step

A simple call between two phones follows this pattern:

1. Alice's phone sends \`INVITE\` to Bob, with an SDP offer.
2. The network replies \`100 Trying\`, then Bob's phone replies \`180 Ringing\`.
3. Bob answers. His phone sends \`200 OK\` with an SDP answer.
4. Alice's phone sends \`ACK\`.
5. Audio now flows in both directions over **RTP**, directly between the two sides or through a media server.
6. When Bob hangs up, his phone sends \`BYE\`, and Alice's replies \`200 OK\`.

The session ends there. The signaling and the audio take different network paths, which is why a call can ring perfectly and still have no sound.

## The core components

| Component | Role |
| --- | --- |
| User agent (UA) | The endpoint: a desk phone, softphone, or server application that sends and receives SIP requests |
| Registrar | Stores where a user can currently be reached (see [SIP registration](/blog/sip-registration-authentication-explained)) |
| Proxy server | Routes requests toward their destination and applies policy |
| Redirect server | Tells the caller where to try next instead of forwarding |
| Session border controller | Secures and normalizes SIP at the network edge (see [SBC architecture](/blog/session-border-controller-architecture)) |
| Back-to-back user agent (B2BUA) | Terminates one call leg and originates another, used by PBXs and media servers such as FreeSWITCH |

## SIP, SDP, and RTP: who does what

SIP carries the conversation about the call. Inside the SIP body, **SDP** describes codecs, IP addresses, and ports (covered in [SDP offer/answer explained](/blog/sdp-offer-answer-explained)). Then **RTP** moves the audio packets, optionally protected by SRTP (see [SIP over TLS and SRTP: How to Secure VoIP Signaling and Media](/blog/sip-tls-srtp-secure-voip-setup)). Because signaling and media take different paths, NAT and firewalls often break one and not the other, which is the cause of one-way audio.

## SIP transports and ports

SIP can run over several transports:

* **UDP**, the traditional default, on port 5060
* **TCP**, on port 5060, useful for large messages
* **TLS**, on port 5061, which encrypts signaling
* **WebSocket**, used to carry SIP in browsers

Encrypting signaling with TLS and media with SRTP is the standard way to secure SIP. See [SIP over TLS and SRTP](/blog/sip-tls-srtp-secure-voip-setup).

## SIP vs WebRTC

WebRTC is a browser technology for real-time media, but it deliberately leaves signaling undefined. Many WebRTC systems use SIP over WebSocket or bridge to SIP through a gateway. The full comparison is in [WebRTC to SIP Gateway Architecture: Bridging Browsers and Phone Networks](/blog/webrtc-to-sip-gateway-architecture).

## SIP trunking

A **SIP trunk** is a SIP connection between your phone system and a carrier. It replaces older physical lines such as PRI and lets a single connection carry many calls and many phone numbers. See our [SIP trunking buyer's guide](/blog/sip-trunking-buyers-guide-2026) and the comparison of [The Complete Buyer's Guide to SIP Trunking Providers in 2026](/blog/sip-trunking-buyers-guide-2026).

## Common SIP problems

* One-way or no audio caused by NAT, SDP addresses, or [SIP ALG](/blog/sip-alg-what-it-is-how-to-disable)
* Registration failures from wrong credentials or blocked ports
* Unexpected rejections, which are decoded in [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting)
* Poor audio quality, covered in [VoIP quality testing](/blog/voip-quality-testing-mos-jitter-packet-loss)

When you are debugging, capture the actual SIP messages. Our guide to [SIP capture with Homer and HEP](/blog/voip-monitoring-homer-hep-sip-capture) shows how to do this at scale.

## Frequently asked questions

### Is SIP the same as VoIP?
No. VoIP is the general idea of voice over IP. SIP is one signaling protocol used to implement it.

### What port does SIP use?
UDP and TCP port 5060 for unencrypted signaling and TCP port 5061 for SIP over TLS are the conventional defaults.

### Does SIP carry the voice?
No. Voice travels over RTP, negotiated through SDP.

### What are the main SIP methods?
INVITE, ACK, BYE, CANCEL, REGISTER and OPTIONS are the core six. Others such as REFER, SUBSCRIBE, NOTIFY and MESSAGE add transfer, event and messaging features.

### Is SIP secure?
SIP by default is not encrypted. Use TLS for signaling and SRTP for audio, and add protections such as authentication, rate limiting and an SBC at the edge. See [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention).

### What is the difference between SIP and H.323?
Both set up real-time sessions. H.323 is an older, more complex standard from the telephony world. SIP is simpler, text-based and now far more widely used.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [RFC 3262: Reliability of Provisional Responses](https://datatracker.ietf.org/doc/html/rfc3262)
* [RFC 3515: The SIP REFER Method](https://datatracker.ietf.org/doc/html/rfc3515)
* [RFC 6665: SIP-Specific Event Notification](https://datatracker.ietf.org/doc/html/rfc6665)
* [RFC 8866: SDP: Session Description Protocol](https://datatracker.ietf.org/doc/html/rfc8866)

---

**Building or fixing a SIP platform?** Our [custom VoIP development](/services/custom-voip-development) team designs SIP infrastructure end to end, our [Kamailio load balancing](/services/kamailio-load-balancing) team builds the routing layer that keeps it reliable at scale, and you can [hire VoIP developers](/services/hire-voip-developers) for a defined project.
`
  },
  {
    id: '77',
    title: 'SIP Registration and Authentication Explained: Digest, Nonces, and Expiry',
    excerpt: 'How a SIP device registers, why the first REGISTER gets a 401, and how digest authentication, expiry, and keep-alives work. Includes a troubleshooting checklist for failed registrations.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 25, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'sip-registration-authentication-explained',
    image: 'https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP Registration and Authentication Explained | Controva',
    seoDescription: 'How a SIP device registers, why the first REGISTER gets a 401, and how digest authentication, expiry, and keep-alives work.',
    content: `
**SIP registration is how a device tells a registrar server where it can currently be reached, and digest authentication is how the server confirms the device is allowed to say so.** A registration binds an address of record, such as \`sip:alice@example.com\`, to a contact address such as \`sip:alice@203.0.113.7:5060\`. Calls to Alice are then routed to that contact.

## The Registration Handshake

1. The device sends \`REGISTER\` with its address of record and a requested expiry.
2. The server replies **401 Unauthorized** (or 407 from a proxy) with a \`WWW-Authenticate\` header containing a realm and a one-time **nonce**.
3. The device hashes its credentials with the nonce and sends the same \`REGISTER\` again with an \`Authorization\` header.
4. If the response is valid, the server answers **200 OK** and returns the granted expiry.

The 401 on the first attempt is normal. It is a challenge, not a failure. A problem exists only when the challenge repeats after the device has sent valid credentials.

## How Digest Authentication Works

The password never crosses the wire. The device computes a hash of the username, realm, password, nonce, and request details, and the server performs the same calculation and compares. Modern deployments should use a strong hash algorithm and TLS so the exchange is also protected from observation (see [SIP over TLS and SRTP setup](/blog/sip-tls-srtp-secure-voip-setup)).

## Expiry and Re-registration

A registration is temporary. The server grants an expiry in seconds, and the device must refresh before it lapses. Typical engineering trade-offs:

* **Short expiry** reacts quickly to a device moving networks but increases signaling load.
* **Long expiry** reduces load but leaves stale contacts if a device vanishes.
* **NAT keep-alives** are separate from expiry. Devices behind NAT need frequent traffic to keep the firewall mapping open, which is a common reason for calls failing to reach a registered phone.

## Registration at Scale

With thousands of devices, the registrar becomes a core component. Practical points:

* Store contacts in a fast shared store so that any proxy node can find any user
* Rate-limit failed attempts to blunt password-guessing (see [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention))
* Use consistent hashing or a dispatcher so a device's traffic reaches the right node (see [Kamailio dispatcher load balancing](/blog/kamailio-dispatcher-load-balancing-config))

## Troubleshooting Failed Registrations

| Symptom | Likely cause |
| --- | --- |
| Repeated 401 or 403 | Wrong username, password, or realm; account disabled; source IP not permitted |
| 408 Timeout | Firewall, wrong port or transport, or [SIP ALG](/blog/sip-alg-what-it-is-how-to-disable) interference |
| Registers, but inbound calls fail | NAT mapping closed; contact address not reachable; missing keep-alive |
| Registers, then drops | Expiry too long for the NAT timeout |

For the meaning of each code, see [SIP response codes explained](/blog/sip-response-codes-403-408-503-troubleshooting).

## Registration vs Trunk Authentication

Carrier SIP trunks often skip registration entirely and authenticate by source IP instead. Others register like a phone. Know which model your provider uses before debugging (see the [SIP trunking buyer's guide](/blog/sip-trunking-buyers-guide-2026)).

## What the Headers Look Like

The challenge carries the values the device must use:

\`\`\`
SIP/2.0 401 Unauthorized
WWW-Authenticate: Digest realm="pbx.example.com", nonce="f84f1cec41e6cbe5", algorithm=MD5, qop="auth"
\`\`\`

The retried \`REGISTER\` answers with an \`Authorization\` header containing the same realm and nonce, the username, the request URI and a computed \`response\`. If the realm your server sends does not match the one the account was created with, authentication fails even though the password is right.

## Expiry Negotiation

The device asks for a lifetime and the server decides. If the request is shorter than the server allows, it replies \`423 Interval Too Brief\` with a \`Min-Expires\` header, and a well behaved client retries with a longer value. To log out, a device registers with \`Expires: 0\`.

## Seeing Who Is Registered

| Platform | Command |
| --- | --- |
| Asterisk (PJSIP) | \`pjsip show contacts\` |
| FreeSWITCH | \`sofia status profile internal reg\` |
| Kamailio | \`kamcmd ul.dump\` |

Compare the stored contact address with where you believe the device is. A private address there, with no record of the real source, explains most "registered but unreachable" reports.

## When Everything Registers at Once

After a power cut or a server restart, thousands of devices can retry together and overload the registrar. Spread expiry values slightly, make sure failed clients back off, and test this case with a load tool rather than discovering it during an outage.

## Several Devices on One Account

A registrar can hold more than one contact for the same address, so a desk phone and a mobile app both ring. Set a sensible maximum per account. Without one, reinstalled apps leave old contacts behind, and with too low a limit a new device silently pushes out an existing one. When someone reports that their phone stopped ringing, look at the list of contacts before anything else.

---

**Need a registrar that holds up under real load?** Our [Kamailio load balancing](/services/kamailio-load-balancing) team builds scalable, secure SIP registration and routing layers.
`
  },
  {
    id: '78',
    title: 'SIP INVITE Call Flow Explained: From First Request to BYE',
    excerpt: 'A step-by-step walkthrough of a SIP call: INVITE, 100 Trying, 180 Ringing, 200 OK, ACK, media, and BYE. Learn what each message does and how to read a call flow when something goes wrong.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 26, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'sip-invite-call-flow-explained',
    image: 'https://images.unsplash.com/photo-1617240016072-d92174e44171?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP INVITE Call Flow Explained: From First Request to BYE',
    seoDescription: 'A step-by-step walkthrough of a SIP call: INVITE, 100 Trying, 180 Ringing, 200 OK, ACK, media, and BYE.',
    content: `
**A basic SIP call is a three-way handshake plus a teardown: INVITE, a final response such as 200 OK, then ACK, followed by media and finally BYE.** Learning to read this sequence is the fastest way to debug call setup problems.

## The Standard Successful Call

\`\`\`
Caller                    Proxy                    Callee
  | --- INVITE (SDP offer) --->|--- INVITE ------------>|
  |<-- 100 Trying -------------|<-- 180 Ringing --------|
  |<-- 180 Ringing ------------|                        |
  |                            |<-- 200 OK (SDP answer)-|
  |<-- 200 OK -----------------|                        |
  | --- ACK ------------------>|--- ACK -------------->|
  |============ RTP media both ways =====================|
  | --- BYE ------------------>|--- BYE -------------->|
  |<-- 200 OK ------------------|<-- 200 OK ------------|
\`\`\`

## What Each Message Does

* **INVITE** requests a session and normally carries an SDP offer listing codecs and the media address (see [SDP offer/answer](/blog/sdp-offer-answer-explained)).
* **100 Trying** is hop-by-hop. It tells the sender the request was received and to stop retransmitting.
* **180 Ringing** or **183 Session Progress** indicates alerting. A 183 with SDP allows early media such as ringback tones or announcements.
* **200 OK** means the callee answered and includes the SDP answer.
* **ACK** completes the INVITE transaction. It is its own message and is easy to lose to a firewall, which causes calls to drop after about 32 seconds as the 200 OK is retransmitted.
* **BYE** terminates the dialog, answered by a 200 OK.

## Transactions vs Dialogs

A **transaction** is one request and its responses. A **dialog** is the longer-lived relationship identified by the Call-ID plus the From and To tags. INVITE creates the dialog; BYE ends it. Mid-call changes such as hold or codec change are re-INVITEs inside the same dialog.

## Failed and Cancelled Calls

* **CANCEL** abandons an INVITE that has not yet been answered, for example when the caller hangs up while it rings.
* **4xx, 5xx, and 6xx** final responses end the attempt. A 486 means busy, a 404 means no such destination, a 503 means the next hop is overloaded (see [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting)).
* A **302** redirect tells the caller to try another address.

## Reading a Trace Fast

1. Find the Call-ID and filter to that one call.
2. Check who sent the final response. The meaning changes between phone, proxy, and carrier.
3. Look for retransmissions, which show a lost packet or a silent far end.
4. Compare the SDP in the offer and answer for codec and address mismatches.
5. Confirm ACK and BYE actually arrive at both ends.

Continuous capture makes this routine. See [SIP monitoring with Homer and HEP](/blog/voip-monitoring-homer-hep-sip-capture).

## Why Calls Connect but Have No Audio

Signaling succeeded, so the failure is in media: the SDP advertised a private address, an RTP port range is blocked, or a media relay is missing. Review [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup) and the [fundamentals of SIP](/blog/what-is-sip-protocol-how-it-works).

## A Real INVITE, Line by Line

\`\`\`
INVITE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.0.2.10:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
From: "Alice" <sip:alice@example.com>;tag=1928301774
To: <sip:bob@example.com>
Call-ID: a84b4c76e66710@192.0.2.10
CSeq: 314159 INVITE
Contact: <sip:alice@192.0.2.10:5060>
Content-Type: application/sdp
\`\`\`

\`Via\` records where responses must return. \`Contact\` says where later requests in the dialog should go. The \`To\` header has no tag yet; the answering side adds one, and that completes the dialog identifiers. If \`Contact\` contains a private address that the other side cannot reach, the call connects and then fails at the ACK or BYE.

## When the Server Asks for a Password

Most trunks and registrars challenge the first INVITE. You will see \`INVITE\`, then \`401\` or \`407\`, then \`ACK\`, then a second \`INVITE\` carrying credentials with a higher \`CSeq\`. That is normal. A loop of repeated challenges means the username, password or realm is wrong.

## Timers That Explain "32 Seconds"

Over UDP, an unanswered INVITE is retransmitted with a doubling interval that starts at 500 ms, and the transaction gives up after about 32 seconds. A 200 OK that never receives its ACK is retransmitted on a similar schedule. So a call that drops just after half a minute points to a lost ACK, while a call that fails 32 seconds after dialing with no response at all points to a firewall or a wrong destination address.

## How Cancel Really Works

\`CANCEL\` gets its own \`200 OK\`, and then the original INVITE receives \`487 Request Terminated\`, which is acknowledged. If the callee answers at the same instant, the caller must ACK the 200 OK and send BYE. Systems that skip this leave ghost calls and incorrect billing records.

## Ringing Tone: Who Generates It

A \`180 Ringing\` without a media description tells the caller's device to play its own ringback. A \`183 Session Progress\` with SDP asks it to play audio arriving from the far side, such as a network announcement or a custom tone. Silence while a call rings usually means the device expected early media that a firewall blocked, or an intermediate system passed the 183 on without opening the media path.

---

**Stuck on a call-setup bug in production?** Our [FreeSWITCH engineering](/services/freeswitch-development) team traces and fixes signaling and media issues in live VoIP platforms.

**Related reading:** [SIP Forking Explained: Parallel and Serial Ringing for Hunt Groups and Multi-Device Users](/blog/sip-forking-parallel-serial-ringing)
    `
  },
  {
    id: '79',
    title: 'SIP Headers Reference Guide: Via, From, To, Contact, and Call-ID',
    excerpt: 'A practical reference for the SIP headers engineers touch most: Via, From, To, Call-ID, CSeq, Contact, Record-Route, and P-Asserted-Identity, with what each does and what commonly breaks.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 27, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'sip-headers-reference-guide',
    image: 'https://images.unsplash.com/photo-1607743386760-88ac62b89b8a?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP Headers Reference Guide | Controva',
    seoDescription: 'A practical reference for the SIP headers engineers touch most: Via, From, To, Call-ID, CSeq, Contact, Record-Route, and P-Asserted-Identity…',
    content: `
**SIP headers carry the routing, identity, and transaction information that proxies and endpoints need to process a message.** Most real-world SIP faults can be traced to one mishandled header, so knowing the core set pays off quickly.

## Mandatory Headers

Every SIP request must contain these:

| Header | Purpose |
| --- | --- |
| **Via** | Records the path the request took. Responses retrace it in reverse |
| **From** | Who originated the request, with a \`tag\` that identifies the caller's side of the dialog |
| **To** | The intended recipient. The callee adds its own \`tag\` in responses |
| **Call-ID** | Unique identifier of the call or registration |
| **CSeq** | A sequence number plus method name, ordering requests within a dialog |
| **Max-Forwards** | Hop limit to prevent loops |

## Via

Each hop adds its own Via header on top. The \`branch\` parameter identifies the transaction. The \`received\` and \`rport\` parameters help a server route responses back through NAT when a client's advertised address differs from the real source.

## From, To, and Tags

The combination of Call-ID, From tag, and To tag identifies a dialog. A missing or reused tag produces mysterious "call leg does not exist" behavior in B2BUAs.

## Contact

Contact tells the far end where to send *subsequent* requests in the dialog. If a device behind NAT puts a private address here, in-dialog requests like BYE can never reach it. This is the single most common source of calls that cannot be hung up cleanly or that drop at the 32-second mark. See [SIP INVITE call flow](/blog/sip-invite-call-flow-explained).

## Record-Route and Route

A proxy that needs to stay in the signaling path adds **Record-Route**. Endpoints then store it and use **Route** headers on later requests so those requests traverse the proxy. Session border controllers and load balancers rely on this (see [Kamailio dispatcher configuration](/blog/kamailio-dispatcher-load-balancing-config)).

## Identity Headers

* **P-Asserted-Identity (PAI)** is a trusted network assertion of the caller's identity, used between trusted domains.
* **Privacy** requests that identity be withheld from the callee.
* **Identity** carries a signed attestation as part of caller authentication (see [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels)).
* **Diversion** and **History-Info** record call forwarding, which carriers use for billing and for presenting the original called number.

## Headers Often Seen in Production

* **User-Agent** and **Server** identify software, helpful in tracing which hop generated an error
* **Allow** and **Supported** list the methods and extensions an endpoint supports
* **Session-Expires** enables session timers so dead calls get cleaned up
* **Content-Type** and **Content-Length** describe the body, usually SDP (see [SDP explained](/blog/sdp-offer-answer-explained))

## Debugging Tips

1. Compare the top Via on a request with the actual source IP to spot NAT.
2. Check that Contact is routable from the other side.
3. Confirm Record-Route is added once, not duplicated.
4. When identity looks wrong, find the earliest hop that altered PAI or From.

## Normalization

Interop problems often come from vendors using headers differently. A session border controller can rewrite or strip headers so each side sees what it expects (see [SBC architecture](/blog/session-border-controller-architecture)).

## Headers That Explain Why a Call Ended

A \`Reason\` header on a \`BYE\`, \`CANCEL\` or error response often carries the telephone network's own cause code:

\`\`\`
Reason: Q.850;cause=17;text="USER_BUSY"
\`\`\`

| Q.850 cause | Meaning |
| --- | --- |
| 16 | Normal clearing |
| 17 | User busy |
| 19 | No answer |
| 21 | Call rejected |
| 34 | No circuit available |

When a customer reports that calls "just fail", this is often more informative than the SIP status code beside it.

## Passing Your Own Data

Custom headers, conventionally starting with \`X-\`, carry things like an account or CRM identifier between your systems. In FreeSWITCH, set \`sip_h_X-Account\` on the outbound leg. In Asterisk with PJSIP, add it with \`PJSIP_HEADER(add,X-Account)\` in a pre-dial handler. Carriers may remove unknown headers, and you should remove them yourself at the edge so internal details never leave your network or arrive from outside unchecked.

## Extension Negotiation

\`Supported\` lists optional features a side can do. \`Require\` insists that the other side does them, and a device that cannot will reject the call with \`420 Bad Extension\`. If one vendor's calls fail immediately, check for a \`Require\` header the other end does not understand.

## Compact Header Names

To keep messages small, SIP allows single letter forms of common headers, and you will meet them in traces from some devices:

| Compact | Full name |
| --- | --- |
| \`v\` | Via |
| \`f\` | From |
| \`t\` | To |
| \`i\` | Call-ID |
| \`m\` | Contact |
| \`c\` | Content-Type |
| \`l\` | Content-Length |

Scripts that search logs for \`Call-ID:\` will miss messages that use \`i:\`, so parse with a SIP-aware tool where you can.

---

**Facing carrier interop issues or header-mangling problems?** Our [custom VoIP development](/services/custom-voip-development) team builds the normalization and routing logic that makes mixed-vendor networks behave.
`
  },
  {
    id: '80',
    title: 'SDP Offer/Answer Explained: How VoIP Endpoints Negotiate Codecs and Media',
    excerpt: 'SDP describes the media in a SIP call: codecs, IP address, and ports. Learn how to read an SDP body, how the offer/answer model works, how hold and re-INVITE change it, and the mistakes that cause one-way audio and failed codec negotiation.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 28, 2026',
    updated: 'Dec 16, 2026',
    readTime: '6 min read',
    slug: 'sdp-offer-answer-explained',
    image: 'https://images.unsplash.com/photo-1714846201700-35b42d937158?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SDP Offer/Answer Explained: Fields and Examples | Controva',
    seoDescription: 'Learn how SDP works in SIP: reading an SDP body line by line, the offer/answer model, early vs late offer, hold, WebRTC attributes and one-way audio fixes.',
    content: `**SDP (Session Description Protocol) is the text format SIP uses to describe the media of a call: which codecs each side supports, where to send audio, and in which direction.** SIP carries the SDP, and two parties use an offer/answer exchange to agree on a single media configuration.

SDP does not carry any media and does not set up a call by itself. It is only a description. It is defined in RFC 8866 (which replaced RFC 4566), and the offer/answer rules are in RFC 3264.

## Reading an SDP body

\`\`\`
v=0
o=- 2890844526 2890844526 IN IP4 203.0.113.10
s=-
c=IN IP4 203.0.113.10
t=0 0
m=audio 16384 RTP/AVP 0 8 101
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=ptime:20
a=sendrecv
\`\`\`

Each line is \`type=value\`. The main ones:

| Line | Meaning |
|---|---|
| \`v=\` | Protocol version, always 0 |
| \`o=\` | Origin: who created the session, a session ID and version, and an address |
| \`s=\` | Session name, often just \`-\` |
| \`c=\` | **Connection address**: where media should be sent. A wrong or private address here is a leading cause of one-way audio |
| \`t=\` | Timing; \`0 0\` means not time-limited |
| \`m=\` | **Media description**: type, port, transport profile and payload types |
| \`a=\` | Attributes that add detail to the session or a media line |

In the example, \`m=audio 16384 RTP/AVP 0 8 101\` means audio on UDP port 16384, offering payload types 0, 8, and 101 in order of preference.

### Common attributes

| Attribute | What it does |
|---|---|
| \`a=rtpmap\` | Maps each payload type to a codec and clock rate |
| \`a=fmtp\` | Gives codec-specific parameters |
| \`a=ptime\` | Preferred packet length in milliseconds |
| \`a=sendrecv\`, \`sendonly\`, \`recvonly\`, \`inactive\` | Set the direction of media, which is how hold works |
| \`telephone-event\` | Carries DTMF digits in RTP (see RFC 4733) |
| \`a=crypto\` | SRTP keys in SDES-style setups |
| \`a=fingerprint\` and \`a=setup\` | DTLS-SRTP parameters, used by WebRTC |
| \`a=ice-ufrag\`, \`a=ice-pwd\`, \`a=candidate\` | ICE details used for NAT traversal |
| \`a=rtcp-mux\` | Send RTP and RTCP on the same port |

## The offer/answer model

1. The caller's INVITE contains an **offer** listing its codecs in preference order.
2. The callee picks codecs it also supports and returns an **answer** with the chosen subset.
3. Both sides now send RTP to the address and port in the other side's SDP.

The answer can only choose from what was offered. It must have the same number of \`m=\` lines, in the same order, as the offer. If there is no overlap in codecs, the callee responds **488 Not Acceptable Here** (see [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting)). A side can also refuse one media stream, for example video, by answering it with port \`0\`.

The exchange rides on the SIP messages described in [what SIP is and how it works](/blog/what-is-sip-protocol-how-it-works): the offer in the INVITE, the answer in the 200 OK (or in a provisional response).

## Early offer vs late offer

With **early offer**, the INVITE carries the SDP. With **late offer**, the INVITE has none and the offer arrives in the 200 OK, with the answer in the ACK. Late offer is legal but trips up equipment that assumes early offer, and it complicates media handling in gateways.

## Hold, transfer and re-INVITEs

SDP is not only used at call setup. Any later change to the call is another offer/answer exchange, usually in a **re-INVITE**.

* **Hold:** one side re-offers with \`a=sendonly\` (or \`a=inactive\`), and the other answers \`recvonly\` or \`inactive\`.
* **Resume:** a new offer switches back to \`a=sendrecv\`.
* **Codec or address change:** a re-INVITE carries a new SDP with the new details, which happens during transfers or when media moves between servers.

Many one-way-audio bugs that only appear after hold or transfer are caused by a re-INVITE whose direction or address was handled incorrectly.

## SDP in WebRTC

WebRTC uses the same format with more attributes. A browser's offer includes ICE candidates, DTLS fingerprints, \`a=rtcp-mux\`, and \`a=group:BUNDLE\` to send audio and video over one connection. When you bridge WebRTC to SIP, a gateway has to translate between this form and the plainer SDP a SIP phone expects. See our guides to [WebRTC to SIP gateways](/blog/webrtc-to-sip-gateway-architecture) and [WebRTC to SIP Gateway Architecture: Bridging Browsers and Phone Networks](/blog/webrtc-to-sip-gateway-architecture).

## Common failure modes

| Problem | Cause |
| --- | --- |
| One-way or no audio | Private IP in \`c=\`, blocked RTP ports, no media relay (see [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup)) |
| 488 on call setup | No common codec between the two sides |
| DTMF not detected | Mismatched telephone-event payload type or in-band vs out-of-band handling |
| Call goes silent on hold or transfer | Re-INVITE direction or address handled incorrectly |
| Choppy audio | Different \`ptime\` values or transcoding load (see [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai)) |
| Video rejected | The answer did not include the video \`m=\` line, or set its port to 0 |

## Encryption in SDP

For SRTP, SDP carries key material or fingerprints. WebRTC uses DTLS-SRTP, which is negotiated through SDP fingerprints and ICE candidates. See [SIP over TLS and SRTP: How to Secure VoIP Signaling and Media](/blog/sip-tls-srtp-secure-voip-setup).

## Practical advice

* Offer a short, ordered codec list rather than everything you support
* Keep \`ptime\` consistent end to end where possible
* Let a media relay such as RTPengine rewrite addresses at the network edge (see [open-source SBC with Kamailio and RTPengine](/blog/open-source-sbc-kamailio-rtpengine))
* Capture both signaling and media when debugging, since the SDP alone does not prove packets flowed
* Test hold, resume and transfer, not just a basic call

## Frequently asked questions

### What is SDP in SIP?
SDP is the text format SIP uses to describe the media in a session: codecs, addresses, ports and direction.

### Is SDP a protocol that sets up calls?
No. SDP only describes media. SIP, or another protocol, carries it.

### What is the difference between an SDP offer and an answer?
The offer lists what the sender can do. The answer says which of those options the receiver accepts. The answer can only choose from what was offered.

### Which port does SDP use?
SDP itself uses none. It travels inside SIP messages, and the \`m=\` line states the port for the media.

### Why do I get one-way audio?
Usually the address in the \`c=\` line is not reachable by the other side because of NAT, or RTP ports are blocked. A media relay or ICE usually fixes it.

## References

* [RFC 8866: SDP: Session Description Protocol](https://datatracker.ietf.org/doc/html/rfc8866)
* [RFC 3264: An Offer/Answer Model with SDP](https://datatracker.ietf.org/doc/html/rfc3264)
* [RFC 4733: RTP Payload for DTMF Digits](https://datatracker.ietf.org/doc/html/rfc4733)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Need media handling that just works across carriers and NAT?** Our [FreeSWITCH development](/services/freeswitch-development) team builds media servers with correct codec negotiation, transcoding, and relay behavior, and you can [hire VoIP developers](/services/hire-voip-developers) to debug an existing system.
`
  },
  {
    id: '81',
    title: 'SIP Forking Explained: Parallel and Serial Ringing for Hunt Groups and Multi-Device Users',
    excerpt: 'SIP forking lets one call ring several destinations at once or one after another. Learn how parallel and serial forking work, how proxies and B2BUAs implement them, and the pitfalls around early media and voicemail.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 29, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'sip-forking-parallel-serial-ringing',
    image: 'https://images.unsplash.com/photo-1591439657848-9f4b9ce436b9?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP Forking Explained | Controva',
    seoDescription: 'SIP forking lets one call ring several destinations at once or one after another.',
    content: `
**SIP forking is when a proxy sends one incoming call to several destinations, either simultaneously (parallel) or one after another (serial).** It is how one number can ring a desk phone, a mobile app, and a softphone, and how hunt groups and ring groups are built.

## Parallel Forking

The proxy copies the INVITE to every registered contact for the user at once. The first endpoint to answer with a 200 OK wins, and the proxy sends CANCEL to the others.

**Use it for:** multi-device users, ring-all groups, "simultaneous ring" to a mobile number.

**Watch for:**

* **Multiple 200 OK responses.** Two devices can answer within milliseconds. Only one dialog should survive; the proxy or B2BUA must BYE or reject the extra.
* **Early media from several branches.** Several 183 responses with SDP can produce overlapping ringback or announcements. Decide which branch's early media the caller hears.
* **Voicemail answering early.** If a forked branch is a mobile carrier, its voicemail can answer before a human does and win the race.

## Serial Forking (Sequential Hunt)

The proxy tries one destination, waits for a timeout or failure response, then tries the next.

**Use it for:** escalation chains, on-call rotas, failover to a backup number.

**Watch for:**

* **Total ring time.** Three branches with 20-second timers means 60 seconds of ringing, long enough for callers to hang up.
* **Which failures advance the chain.** Typically a 408, 480, 486, or 503 moves on, while a 603 Decline usually should not.

## Forking in Proxies vs B2BUAs

A **stateful proxy** such as Kamailio forks natively and is efficient, with no media involved. A **B2BUA** such as FreeSWITCH originates separate outbound legs (for example with \`originate\` and the \`,\` and \`:\` separators) and bridges the winner. The B2BUA approach gives more control over media, recording, and logic, at higher resource cost. For the trade-offs, see [FreeSWITCH vs Asterisk](/blog/freeswitch-vs-asterisk) and [Kamailio dispatcher configuration](/blog/kamailio-dispatcher-load-balancing-config).

## Combining Strategies

Real routing often mixes both: ring the desk phone and the mobile app in parallel for 15 seconds, then move serially to a colleague, then to voicemail. In a contact center, ring strategies move into the queue layer (see [call queue and ACD routing design](/blog/call-queue-acd-routing-design)).

## Registration and Forking

Forking depends on knowing every live contact for a user, which comes from registrations (see [SIP registration explained](/blog/sip-registration-authentication-explained)). Stale contacts waste time in parallel groups, so expiry and keep-alive tuning matter.

## Testing Checklist

1. Answer on each branch in turn and confirm the others stop ringing.
2. Answer two at nearly the same instant and confirm exactly one call results.
3. Let all branches time out and confirm the fallback (voicemail or next hop) fires.
4. Verify caller ID and CDR records show the answering branch (see [CDR explained](/blog/call-detail-records-cdr-explained)).

## Serial Forking in Kamailio

Registered contacts carry a priority value (\`q\`). Kamailio can try them in that order:

\`\`\`
route[SERIAL] {
    if (!t_load_contacts() || !t_next_contacts()) {
        sl_send_reply("500", "No contacts");
        exit;
    }
    t_on_failure("NEXT_CONTACT");
    t_relay();
}

failure_route[NEXT_CONTACT] {
    if (t_is_canceled()) exit;
    if (t_next_contacts()) {
        t_on_failure("NEXT_CONTACT");
        t_relay();
    }
}
\`\`\`

## The Same Idea in FreeSWITCH

\`\`\`xml
<!-- ring both at once -->
<action application="bridge" data="user/1001,user/1002"/>

<!-- try one, then the other -->
<action application="bridge" data="[leg_timeout=15]user/1001|[leg_timeout=15]user/1002"/>
\`\`\`

## Stopping Voicemail From Winning

When one branch is a mobile number, require a key press before connecting. FreeSWITCH supports this with \`group_confirm_key\` and \`group_confirm_file\`: the person hears a short prompt and presses a key to accept, and a voicemail box, which cannot, never claims the call.

## Reporting on Forked Calls

Forking creates several legs for one call. Decide in advance that reports count the call once, and record which branch answered. Otherwise every ring group looks as though most of its calls were missed.

## Ring Groups in Asterisk

The dialplan separates destinations with \`&\` to ring them together. Calling \`Dial\` twice in a row rings them in turn:

\`\`\`ini
; both at once for 20 seconds
exten => 600,1,Dial(PJSIP/1001&PJSIP/1002,20)

; one after the other
exten => 601,1,Dial(PJSIP/1001,15)
 same => n,Dial(PJSIP/1002,15)
 same => n,Voicemail(1001@default,u)
\`\`\`

For anything larger than a few people, or where callers should wait in order, use a queue. Forking has no memory: it cannot tell you who has been waiting longest or who took the last call.

## Mobile Apps and Sleeping Phones

A mobile app in the background may not be registered when a call arrives, so there is no contact to fork to. The usual answer is a push notification that wakes the app, followed by a short wait for it to register before the call is offered to it. Plan for that delay in your ring timers, and make sure the desk phone is not left ringing alone for so long that the caller gives up.

---

**Designing complex routing like ring groups, escalation, and failover?** Our [custom VoIP development](/services/custom-voip-development) team builds routing logic tailored to how your business actually takes calls.
`
  },
  {
    id: '82',
    title: 'SIP over TLS and SRTP: How to Secure VoIP Signaling and Media',
    excerpt: 'Plain SIP and RTP travel unencrypted. This guide explains how TLS protects signaling and SRTP protects audio, how to set them up, and the certificate and interoperability issues that cause most failed rollouts.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Sep 30, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'sip-tls-srtp-secure-voip-setup',
    image: 'https://images.unsplash.com/photo-1660644808219-1f103401bc85?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP over TLS and SRTP | Controva',
    seoDescription: 'Plain SIP and RTP travel unencrypted. This guide explains how TLS protects signaling and SRTP protects audio, how to set them up…',
    content: `
**To secure a VoIP call you need two layers: SIP over TLS to encrypt the signaling, and SRTP to encrypt the audio.** Using only one leaves the other exposed. Signaling reveals who is calling whom, and credentials; media reveals what was said.

## What Each Layer Protects

| Layer | Protocol | Protects |
| --- | --- | --- |
| Signaling | SIP over TLS (SIPS, typically TCP 5061) | Caller and callee identity, headers, authentication, key exchange |
| Media | SRTP (or DTLS-SRTP for WebRTC) | The audio payload itself |

Without TLS, SRTP keys sent in SDP are visible to anyone who can read the signaling. Pair them. Background on SRTP is in RTP and SRTP voice encryption.

## Setting It Up

**1. Certificates.** Use a certificate from a trusted CA for the public name of your SIP service, and automate renewal. Expired certificates are the number one cause of outages in TLS SIP deployments.

**2. Enable TLS listeners.** On Kamailio, load the \`tls\` module and define a TLS socket; on FreeSWITCH, configure the Sofia profile with a TLS port and certificate chain.

**3. Require TLS where possible.** Accept plain UDP only from known peers that cannot do better, and prefer TLS for end-user devices.

**4. Negotiate SRTP.** Offer SRTP using SDES (keys in SDP, requires TLS) or DTLS-SRTP, and decide whether plain RTP is allowed as a fallback. Mandatory SRTP is stricter but breaks calls to peers that do not support it.

**5. Set a minimum TLS version** and disable weak ciphers.

## Common Interop Problems

* **Certificate name mismatch.** The device validates the server name, so the certificate must match the hostname it dials.
* **Incomplete chain.** Missing intermediate certificates work in some clients and fail in others.
* **SRTP offered but not accepted.** Some carriers require plain RTP, so an SBC often bridges SRTP on one side to RTP on the other (see [SBC architecture](/blog/session-border-controller-architecture)).
* **Re-INVITE crypto changes** causing audio to drop mid-call.
* **NAT and TLS keep-alives.** TCP connections time out in firewalls, so use persistent connections with keep-alives.

## Performance

Encryption adds modest CPU cost. At high call volume, plan capacity and test (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial)). Media encryption is usually the larger cost because it applies to every packet.

## Compliance Context

Regulated sectors typically expect encryption in transit, plus access control and audit logging. See [HIPAA-compliant VoIP requirements](/blog/hipaa-compliant-voip-requirements-architecture) and financial services VoIP compliance. Encryption is necessary but not sufficient on its own.

## Verification

1. Capture traffic and confirm signaling is unreadable.
2. Confirm RTP is replaced by SRTP and cannot be played back.
3. Test certificate renewal before it matters.
4. Broader hardening is covered in [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention).

## A Kamailio TLS Example

\`\`\`
enable_tls=yes
loadmodule "tls.so"
modparam("tls", "config", "/etc/kamailio/tls.cfg")
listen=tls:203.0.113.10:5061
\`\`\`

And in \`tls.cfg\`:

\`\`\`
[server:default]
method = TLSv1.2+
certificate = /etc/kamailio/certs/fullchain.pem
private_key = /etc/kamailio/certs/privkey.pem
\`\`\`

After the certificate renews, reload it with \`kamcmd tls.reload\`. Put that in your renewal hook so nobody has to remember it.

## Check It From Outside

\`\`\`bash
openssl s_client -connect sip.example.com:5061 -servername sip.example.com
\`\`\`

Confirm the certificate chain is complete, the name matches, the expiry date is what you expect and the protocol is TLS 1.2 or higher.

## Reading the SDP

An SDES offer advertises a secure profile and carries the key:

\`\`\`
m=audio 49170 RTP/SAVP 0 101
a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:<base64 key>
\`\`\`

A DTLS-SRTP offer, as browsers send, uses \`UDP/TLS/RTP/SAVPF\` with \`a=fingerprint\` and \`a=setup\` lines, and no key in the SDP. If one side offers the first style and the other expects the second, you will see \`488 Not Acceptable Here\` and need a media relay that can convert between them.

On FreeSWITCH, the \`rtp_secure_media\` channel variable set to \`mandatory\`, \`optional\` or \`forbidden\` controls the behaviour per call, which is useful when one carrier cannot do SRTP but your internal devices must.

## What This Does Not Protect

TLS and SRTP secure each hop. Your server, and your carrier's servers, can still read the signaling and hear the audio where they terminate the encryption. Calls that continue to the public telephone network are not encrypted end to end. Recordings, voicemail and call records need their own protection where they are stored.

Be accurate when you describe this to customers. "Encrypted between your devices and our platform" is a claim you can support. "Fully encrypted calls" usually is not.

## A Rollout Order That Avoids Breakage

1. Enable TLS alongside the existing transport.
2. Move a test group of phones and watch for a week.
3. Turn on optional SRTP and check how many calls actually use it.
4. Move the remaining users in batches.
5. Only then refuse unencrypted registrations from end-user devices.

---

**Rolling out encrypted voice across carriers and endpoints?** Our [Kamailio and SBC engineering](/services/kamailio-load-balancing) team builds secure edges that translate between encrypted and legacy peers.
`
  },
  {
    id: '84',
    title: 'VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them',
    excerpt: 'Toll fraud turns a compromised phone system into a source of huge call charges. Learn the common attack patterns, the controls that prevent them, and how to detect and contain an incident quickly.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Oct 02, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'voip-toll-fraud-prevention',
    image: 'https://images.unsplash.com/photo-1584291527908-033f4d6542c8?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP Toll Fraud Prevention | Controva',
    seoDescription: 'Toll fraud turns a compromised phone system into a source of huge call charges.',
    content: `
**Toll fraud is the unauthorized use of a phone system to place calls, usually to high-cost international or premium-rate numbers, leaving the victim with the bill.** Attackers rarely need advanced skills. They need one weak password, one exposed port, or one misconfigured trunk.

## How the Attacks Usually Work

1. **Scan and discover.** Bots probe public IP ranges for SIP services on port 5060 and common alternatives.
2. **Guess credentials.** Weak or default passwords are tried against extensions, or an open relay that needs no authentication is found.
3. **Place calls.** Traffic is pumped to numbers the attacker profits from, often overnight, on weekends, or during holidays when nobody is watching.
4. **Disappear.** By the time the invoice arrives, the damage is done.

Variants include compromised softphone accounts, stolen web-portal or API credentials, and abuse of voicemail dial-out and call-forward features.

## Preventive Controls

| Control | What it stops |
| --- | --- |
| Strong, unique SIP passwords | Credential guessing |
| IP allow-lists and firewall rules | Unauthenticated access from random hosts |
| Default-deny international dialing | Calls to unexpected countries |
| Per-account spend and concurrency limits | Large losses from one compromised account |
| Disable voicemail-to-outbound and unrestricted forwarding | Abuse of features that bypass dial rules |
| Fail2ban or rate limiting | Brute-force registration attempts (see [FreeSWITCH Fail2ban hardening](/blog/freeswitch-fail2ban-firewall-hardening)) |



## Detection

Prevention fails sometimes. Detection shortens the loss window:

* Real-time alerts when an account's spend or call count crosses a threshold
* Alerts on new destination countries per account
* Alerts for after-hours calling by accounts that never call then
* Spikes in failed authentication followed by a success, a classic compromise signature

Methods for analyzing call records are covered in VoIP fraud detection with CDR analysis.

## Incident Response Playbook

1. **Contain:** disable the compromised account or block the destination immediately.
2. **Preserve:** save CDRs, SIP traces, and logs before they rotate.
3. **Notify:** contact your upstream carrier, who can block traffic and discuss billing disputes.
4. **Root cause:** find how access was obtained and fix it, not just the symptom.
5. **Rotate:** change credentials for related accounts and integrations.

## Carrier and Contract Considerations

Many carriers hold customers responsible for traffic that passed through their account, regardless of how it started. Ask providers about fraud alerts, spend caps, and their dispute process before an incident (see the [SIP trunking buyer's guide](/blog/sip-trunking-buyers-guide-2026)). Resellers and platform operators should enforce limits per customer, not only in aggregate.

## Platform Operators: Per-Tenant Limits

If you run a multi-tenant or white-label platform, one compromised tenant can exhaust your carrier relationship. Build per-tenant limits in from day one (see [white-label VoIP platform architecture](/blog/white-label-voip-platform-architecture)).

## Put a Hard Limit on Concurrent Calls

A limit on simultaneous calls per account turns a disaster into a nuisance. In Kamailio, with the \`dialog\` module and \`modparam("dialog", "profiles_with_value", "caller")\`:

\`\`\`
get_profile_size("caller", "$au", "$var(active)");
if ($var(active) >= 3) {
    sl_send_reply("486", "Concurrent call limit reached");
    exit;
}
set_dlg_profile("caller", "$au");
\`\`\`

In Asterisk the same idea uses channel groups:

\`\`\`ini
 same => n,Set(GROUP(outbound)=\${CHANNEL(endpoint)})
 same => n,GotoIf($[\${GROUP_COUNT(\${CHANNEL(endpoint)}@outbound)} > 3]?busy,1)
\`\`\`

## Catch It Within the Hour

Run a query like this every few minutes and send the results to someone who is awake:

\`\`\`sql
SELECT account_id, count(*) AS calls, sum(billsec) / 60 AS minutes
FROM cdr
WHERE started_at > now() - interval '1 hour'
  AND destination NOT LIKE '1%'
GROUP BY account_id
HAVING count(*) > 20 OR sum(billsec) > 3600;
\`\`\`

The filter assumes domestic numbers start with \`1\`. Change it and the thresholds to match your own traffic.

## A Five Minute Check for Any Small Business

1. Is international dialing off unless someone needs it?
2. Does every extension have a long, random SIP password?
3. Can the PBX admin page be reached from the public internet?
4. Does your provider cap daily spend, and what is the cap?
5. Who gets the alert on a Saturday night?

## Early Warning Signs

- Calls to countries you have no business with, often many in quick succession.
- Traffic from an extension belonging to someone on leave, or an unused spare.
- Lines that are busy when staff are not on the phone.
- A login to the admin portal from an unfamiliar place.
- Your provider contacting you about unusual usage.

Treat any one of these as a reason to look at the call records the same day. Block first and investigate afterwards, because re-enabling a legitimate destination takes a minute and recovering money rarely succeeds.

## Give Every Account Only What It Needs

A lobby phone does not need international dialling. A fax extension does not need a mobile app login. Fewer permissions mean less for a stolen password to do.

---

**Running a platform where fraud controls must be built in?** Our [custom VoIP development](/services/custom-voip-development) team implements spend limits, destination rules, and real-time alerting into the call path.
`
  },
  {
    id: '86',
    title: 'FreeSWITCH Fail2ban and Firewall Hardening: Blocking SIP Attacks Automatically',
    excerpt: 'A practical guide to protecting a FreeSWITCH server from SIP scanners and brute-force attempts using firewall rules, Fail2ban jails, and sensible Sofia profile settings.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 04, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'freeswitch-fail2ban-firewall-hardening',
    image: 'https://images.unsplash.com/photo-1548092372-0d1bd40894a3?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'FreeSWITCH Fail2ban and Firewall Hardening | Controva',
    seoDescription: 'A practical guide to protecting a FreeSWITCH server from SIP scanners and brute-force attempts using firewall rules, Fail2ban jails…',
    content: `
**A FreeSWITCH server on a public IP will be scanned within hours. The standard defence is layered: a default-deny firewall, Fail2ban to ban sources that fail authentication, and Sofia settings that avoid answering unknown callers.** None of these is exotic, and together they remove most automated attack traffic.

## Layer 1: Firewall

Start from default deny and open only what you need:

* SIP signaling port(s) from known carrier IPs and, if needed, rate-limited from the wider internet
* The RTP range you configured (for example 16384 to 32768), not the whole UDP space
* Management (SSH, ESL port 8021) only from VPN or admin IPs. **Never expose the event socket publicly.**

Use \`ipset\` or equivalent with iptables/nftables so you can maintain large allow- and block-lists efficiently.

## Layer 2: Fail2ban

FreeSWITCH logs failed authentication, and Fail2ban can watch those log lines and add firewall bans.

**Make sure logging captures auth failures.** Set the \`sofia\` log level so that lines like \`SIP auth failure (REGISTER)\` and \`SIP auth challenge\` are written to the log file Fail2ban reads.

**Filter:** a regex matching auth-failure lines and capturing the source IP.

**Jail (example values to tune):**

\`\`\`
[freeswitch]
enabled  = true
port     = 5060,5061
filter   = freeswitch
logpath  = /var/log/freeswitch/freeswitch.log
maxretry = 5
findtime = 600
bantime  = 3600
action   = iptables-allports
\`\`\`

Adjust \`maxretry\` and \`findtime\` to your traffic. Legitimate devices that mistype a password or sit behind NAT with many users can be banned together, so allow-list known office IPs.

## Layer 3: Sofia Profile Settings

* Require authentication for registrations and inbound calls from unknown sources
* Use ACLs on the profile so that only trusted IPs can send INVITEs without authenticating
* Disable \`accept-blind-reg\` and \`accept-blind-auth\`, which skip checks
* Avoid default users and the sample extensions (such as 1000 to 1019) with default passwords
* Rate-limit with \`mod_limit\` or at an upstream proxy

## Layer 4: Put an Edge in Front

A hardened Kamailio or SBC absorbs scanning and floods so FreeSWITCH never sees them (see [open-source SBC with Kamailio and RTPengine](/blog/open-source-sbc-kamailio-rtpengine) and [FreeSWITCH horizontal scaling with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio)).

## Verify It Works

1. From a test host, send repeated failed REGISTER attempts and confirm a ban appears.
2. Confirm your own carrier and office IPs are not banned.
3. Check that a banned IP is released after the ban time.
4. Monitor for ban volume spikes, which signal an active attack (see [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention)).

## What Fail2ban Does Not Do

It reacts after failures, so a distributed attack from many IPs with few attempts each may slip through. Strong passwords, default-deny rules, and spend limits remain essential (see [toll fraud prevention](/blog/voip-toll-fraud-prevention)).

## The Setting Fail2ban Depends On

Failed attempts are only logged with the source address if the Sofia profile says so:

\`\`\`xml
<param name="log-auth-failures" value="true"/>
\`\`\`

Reload the profile after changing it.

## A Working Filter

Fail2ban ships a \`freeswitch\` filter on many distributions. If you write your own, match failures only:

\`\`\`
[Definition]
failregex = SIP auth failure \\((REGISTER|INVITE)\\) on sofia profile '[^']+' for \\[[^\\]]*\\] from ip <HOST>
ignoreregex =
\`\`\`

Do not ban on \`SIP auth challenge\` lines. Every normal registration is challenged once, so that rule would block your own users.

## Test the Filter Before Trusting It

\`\`\`bash
fail2ban-regex /var/log/freeswitch/freeswitch.log /etc/fail2ban/filter.d/freeswitch.conf
fail2ban-client status freeswitch
\`\`\`

The first command shows how many lines match. Zero matches on a busy public server almost always means the log path, the logging setting or the pattern is wrong. The second shows what is currently banned.

## Unbanning a Real User

\`\`\`bash
fail2ban-client set freeswitch unbanip 203.0.113.25
\`\`\`

Then find out why they failed five times, usually an old password saved on a forgotten device.

## Keep Logs From Filling the Disk

Scanning generates a lot of log lines. Rotate the FreeSWITCH log, watch free space, and make sure rotation does not leave Fail2ban reading a file that is no longer written to.

## Longer Bans for Repeat Offenders

Fail2ban includes a \`recidive\` jail that watches its own log and bans addresses that keep coming back:

\`\`\`
[recidive]
enabled  = true
logpath  = /var/log/fail2ban.log
findtime = 86400
maxretry = 3
bantime  = 604800
\`\`\`

This example bans for a week after three bans in a day.

## Protect Yourself From Lockout

Add your own administration addresses and your carrier's signaling addresses to \`ignoreip\` in the jail configuration. Keep an out-of-band way into the server, such as the provider's console, so a mistake in a rule does not leave you unable to correct it.

## What to Review Monthly

Check which countries and user agents appear in blocked attempts, confirm the jail is still matching after upgrades, and list the extensions that exist. Accounts created for a test and never removed are a common way in.

---

**Want your FreeSWITCH platform audited and hardened?** Our [FreeSWITCH development](/services/freeswitch-development) team secures and tunes production media servers.
`
  },
  {
    id: '87',
    title: 'Call Detail Records (CDR): Fields, Formats, KPIs and How to Build a CDR Pipeline',
    excerpt: "A call detail record (CDR) is the system's record of every call attempt. What fields it holds, how phone systems generate it, which KPIs to compute, and how to build a pipeline you can trust.",
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 05, 2026',
    updated: 'Dec 16, 2026',
    readTime: '8 min read',
    slug: 'call-detail-records-cdr-explained',
    image: 'https://images.unsplash.com/photo-1686061593213-98dad7c599b9?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Call Detail Records (CDR): Format, Fields and KPIs',
    seoDescription: 'What a call detail record (CDR) contains, how FreeSWITCH, Asterisk and Kamailio create them, key KPIs like ASR and ACD, and how to build a pipeline.',
    content: `A **call detail record (CDR)** is a record that a phone system writes for each call attempt. It captures who called whom, when the call started, answered, and ended, how long it lasted, which route carried it, and why it ended. CDRs are the foundation of billing, analytics, fraud detection, troubleshooting, and reporting in any VoIP platform.

If you operate a PBX, a contact center, a carrier-facing platform, or a voice AI service, your CDRs are your most reliable source of truth about what actually happened on your network.

## What a CDR contains

Exact fields vary by system, but most CDRs include:

| Field | Meaning |
|---|---|
| **Call ID / UUID** | Unique identifier for the call, used to correlate records and logs |
| **Caller (CLI/ANI)** | The calling number or identity |
| **Called number (DNIS)** | The dialed destination |
| **Start time** | When the call attempt began |
| **Answer time** | When the call was answered, if it was |
| **End time** | When the call ended |
| **Duration** | Total time from start to end |
| **Billable duration (billsec)** | Time from answer to end, which is usually what is billed |
| **Disposition / hangup cause** | Why the call ended (answered, busy, no answer, failed, rejected) |
| **SIP response code** | Final SIP result such as 200, 486, 503 |
| **Direction** | Inbound, outbound, or internal |
| **Trunk / route / carrier** | Which path carried the call |
| **Source and destination IP** | Where signaling came from and went to |
| **Codec** | Negotiated audio codec |
| **Account or tenant** | Which customer or extension the call belongs to |
| **Rate and cost** | Price per minute and computed charge, if rated |

Some platforms add quality data such as jitter and packet loss, and custom tags like campaign ID.

## Call detail record example

Exact fields vary by platform, but a typical record for one completed call looks like this:

| Field | Example value |
|---|---|
| Call ID | \`a84b4c76e66710@203.0.113.10\` |
| Start time | \`2026-12-01 14:02:11 UTC\` |
| Answer time | \`2026-12-01 14:02:15 UTC\` |
| End time | \`2026-12-01 14:07:40 UTC\` |
| Duration | \`329\` seconds (start to end) |
| Billable seconds | \`325\` (answer to end) |
| Calling number | \`+14155550100\` |
| Called number | \`+442071230000\` |
| Direction | \`outbound\` |
| Hangup cause | \`NORMAL_CLEARING\` |
| Trunk or carrier | \`carrier-a\` |

Notice that duration and billable seconds differ: duration counts ringing time, while billable time starts when the call is answered. In a CSV export the same call is one row with these fields in columns.

## CDR types and use cases

People use "CDR" for several related things:

* **Billing CDRs** record what a customer used so it can be rated and invoiced.
* **Signaling CDRs** are built from SIP messages and show how each call was set up and why it ended.
* **Media quality records** add measurements such as jitter and packet loss, usually from RTCP.
* **Carrier or network CDRs** are produced by the switches and carriers you connect to, and are what you reconcile against their invoices.

Common uses include:

1. **Billing and rating** for customers or internal cost allocation
2. **Fraud detection**, such as spikes of calls to expensive destinations
3. **Capacity planning**, by finding peak concurrent calls
4. **Quality and SLA reporting**, such as answer rates and call setup success
5. **Troubleshooting**, tracing a single customer complaint to one call
6. **Compliance and retention**, where rules require call records to be kept

## CDR vs call log vs SIP trace

* **CDR.** One summary row per call, designed for billing and analytics.
* **Call log.** A user-facing history, usually a subset of CDR data.
* **SIP trace.** Every signaling message for a call, designed for debugging.

Use CDRs to find *which* calls had a problem, then use SIP traces to find *why*. See [VoIP monitoring with Homer and HEP](/blog/voip-monitoring-homer-hep-sip-capture) and [SIP response codes and troubleshooting](/blog/sip-response-codes-403-408-503-troubleshooting).

## How phone systems generate CDRs

### FreeSWITCH
FreeSWITCH can write CDRs through modules such as \`mod_cdr_csv\`, \`mod_json_cdr\`, and \`mod_xml_cdr\`, or you can build your own by listening for the \`CHANNEL_HANGUP_COMPLETE\` event over the Event Socket and storing the channel variables. Commonly used variables include \`uuid\`, \`start_stamp\`, \`answer_stamp\`, \`end_stamp\`, \`duration\`, \`billsec\`, and \`hangup_cause\`. See [the FreeSWITCH Event Socket guide](/blog/freeswitch-event-socket-esl-guide).

### Asterisk
Asterisk has a CDR engine and Channel Event Logging (CEL), with backends for CSV and databases through ODBC. CEL records finer-grained events, which is useful when one call has several legs.

### Kamailio
Kamailio is a SIP router, not a media server, but its \`acc\` module records transactions and, together with the dialog module, can produce call-level records. See the [acc module documentation](https://www.kamailio.org/docs/modules/stable/modules/acc.html).

### SBCs and carriers
Session border controllers and carrier softswitches also write CDRs, often with richer routing and rating data. If you buy termination, your vendor's CDRs are the basis for their invoice. See [wholesale VoIP termination](/blog/voip-wholesale-termination-business-guide).

## Multi-leg calls: the common trap

Many systems act as a back-to-back user agent, so a single customer call can produce two or more CDRs: one for the inbound leg and one for each outbound leg. If you count them naively, you will double-count calls and misreport revenue.

To handle this correctly:

* Store a **correlation ID** that ties legs of the same call together, such as a custom header or channel variable.
* Decide which leg is the **billable record** and which are informational.
* Be explicit about direction, so reports do not mix inbound and outbound legs.

## Duration and time pitfalls

* **Duration vs billable duration.** Total duration includes ring time, which usually is not billed. Billable duration starts at answer.
* **Billing increments.** Carriers round durations (for example in 6-second blocks), so your computed cost must apply the same rules.
* **Clock accuracy.** Keep all servers synchronized with NTP, or timestamps across systems will not match.
* **Time zones.** Store timestamps in UTC and convert only when displaying.

## KPIs you can calculate from CDRs

| KPI | Formula | What it tells you |
|---|---|---|
| **ASR** | Answered calls ÷ call attempts × 100 | How often calls succeed |
| **ACD** | Total billable seconds ÷ answered calls | Typical conversation length |
| **NER** | Attempts not failing for network reasons ÷ attempts | Network-level health |
| **PDD** | Time from INVITE to first ringing response | Setup delay as experienced by callers |
| **Concurrent calls** | Overlap of start and end times | Capacity usage and peaks |
| **Cost and margin per route** | Revenue minus carrier cost | Which vendors and routes are profitable |
| **Calls by hour/day** | Counts over time | Traffic patterns and capacity planning |

### Example: ASR and ACD per route, per hour

\`\`\`sql
SELECT
  date_trunc('hour', start_time) AS hour,
  route,
  COUNT(*) AS attempts,
  COUNT(*) FILTER (WHERE billsec > 0) AS answered,
  ROUND(100.0 * COUNT(*) FILTER (WHERE billsec > 0) / COUNT(*), 1) AS asr_pct,
  ROUND(AVG(billsec) FILTER (WHERE billsec > 0), 1) AS acd_seconds
FROM cdr
WHERE start_time >= now() - interval '24 hours'
GROUP BY 1, 2
ORDER BY 1 DESC, 2;
\`\`\`

Adjust the definition of "answered" to your platform. Some systems treat any 200 OK as answered, others use \`billsec > 0\`.

## Building a reliable CDR pipeline

A CDR pipeline must never silently lose records, because lost records mean lost revenue and blind spots in fraud detection.

1. **Capture at hangup.** Write the record when the call ends, from the call engine or by listening to its events.
2. **Buffer durably.** Send records to a queue or local spool first so a database outage does not drop data.
3. **Normalize.** Convert to a consistent schema: UTC timestamps, E.164 numbers, standard disposition codes.
4. **Deduplicate.** Use the call UUID as an idempotency key so retries and replays do not create duplicates.
5. **Store for the access pattern.** A relational database with time-based partitioning works well for operational and billing needs. Analytical columnar stores suit large-scale reporting.
6. **Rate and enrich.** Apply rates, tenant mapping, and route names to produce cost and revenue.
7. **Reconcile.** Compare your CDRs with vendor invoices and flag disputes.
8. **Alert.** Trigger notifications on ASR drops, cost spikes, and unusual destinations.

## Using CDRs to detect fraud

CDRs make abuse visible. Typical signals include:

* Sudden spikes in short international calls
* Calls to high-cost or premium destinations that an account never called before
* Calls at unusual hours for that customer
* Many calls from a single account in a short window

Combine alerts with automatic limits, such as pausing an account that exceeds a spend threshold. See [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention) and [VoIP toll fraud prevention](/blog/voip-toll-fraud-prevention).

## Privacy, retention, and compliance

Call detail data is sensitive. In the U.S., call detail information is protected as customer proprietary network information (CPNI) for regulated carriers, and privacy laws such as GDPR can apply to data about people in other regions. Retention rules also exist: for example, FCC rules require certain carriers to retain toll billing records for a set period. Your obligations depend on your role and location, so confirm them with counsel.

Practical safeguards:

* Restrict access to CDRs by role
* Encrypt data in transit and at rest
* Define retention periods and delete data on schedule
* Mask or hash numbers in analytics where full numbers are not needed

## Common CDR mistakes

* Counting every leg as a separate customer call
* Using total duration instead of billable duration for billing
* Letting server clocks drift
* Writing CDRs directly to a database with no buffer
* Keeping CDRs forever with no retention policy
* Not reconciling against carrier invoices

## Frequently asked questions

### What does CDR stand for?
Call detail record, sometimes called call data record. It is the record a telephone system creates for each call.

### What is the difference between a CDR and a call log?
A CDR is a detailed technical and billing record for each call. A call log is a simplified history shown to users.

### How long should CDRs be kept?
It depends on law, contract, and business need. Billing and dispute handling usually require months, and some regulated services have longer requirements. Set a documented policy.

### Can CDRs be used as evidence?
CDRs can support investigations and disputes, but their weight depends on how they were generated, stored, and protected, and on local law. Keep records secure and unaltered.

### What is the full form of CDR?
CDR stands for **Call Detail Record**. It is also called a call data record. It is a record of the details of one call, such as who called whom, when, and for how long.

### What is a call detail record used for?
Billing, fraud detection, capacity planning, quality reporting, troubleshooting and compliance.

### What is the difference between a CDR and a call log?
A call log is what a user sees on a phone. A CDR is a structured record produced by the phone system or carrier, with more fields, and is used for billing and analysis.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [Kamailio acc module](https://www.kamailio.org/docs/modules/stable/modules/acc.html)
* [FreeSWITCH documentation](https://developer.signalwire.com/freeswitch/)

---

**Need billing-grade CDRs, rating, and fraud alerts on your platform?** Our [custom VoIP development](/services/custom-voip-development) and [Telecom API and middleware](/services/telecom-api-middleware) teams build CDR pipelines, billing integrations, and monitoring for voice platforms.
`
  },
  {
    id: '88',
    title: 'VoIP Billing System Architecture: Rating, Invoicing, and Real-Time Balance Control',
    excerpt: 'How to design a VoIP billing system: ingesting CDRs, rating calls against rate decks, handling prepaid and postpaid balances, and enforcing limits in real time without losing records.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 06, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'voip-billing-system-architecture',
    image: 'https://images.unsplash.com/photo-1516383274235-5f42d6c6426d?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP Billing System Architecture | Controva',
    seoDescription: 'How to design a VoIP billing system: ingesting CDRs, rating calls against rate decks, handling prepaid and postpaid balances…',
    content: `
**A VoIP billing system turns raw call records into correct charges, and for prepaid or credit-limited customers it must also decide in real time whether a call is allowed to start or continue.** Designing it as two cooperating parts, an authorization path and a rating path, avoids most painful rework.

## The Two Paths

**Real-time path (authorize and control):** before and during a call, check that the account is active, has sufficient balance or credit, is within concurrency limits, and is permitted to call that destination. This runs in the call setup path, so it must be fast and resilient.

**Batch or streaming path (rate and invoice):** after a call, convert the CDR into a priced charge, update balances, and eventually produce invoices.

## Core Components

1. **Account and plan store:** customers, tenants, plans, balances, credit limits
2. **Rate deck store:** prefix-based prices per destination, with effective dates
3. **Rating engine:** longest-prefix match, increments and minimum durations, free minutes, taxes
4. **Authorization service:** real-time allow/deny and maximum call time
5. **CDR ingestion:** reliable intake (see [call detail records explained](/blog/call-detail-records-cdr-explained))
6. **Ledger:** an append-only record of every charge and payment
7. **Invoicing and payments:** invoice generation, payment provider integration, dunning

## Rating Essentials

* **Longest prefix match** on the dialed number finds the rate (for example +44 20 beats +44)
* **Billing increments** such as 6/6 or 60/60 seconds change what customers pay
* **Connection fees** and **minimum charge** per call
* **Peak and off-peak** rates by time band
* Keep **rate versions** so that a call is priced with the rates in effect at that time

## Prepaid Control

For prepaid accounts:

1. At call setup, compute the **maximum allowed duration** from balance and rate.
2. Reserve the estimated amount, or enforce a timer that ends the call at that limit.
3. On hangup, reconcile the actual charge and release the reservation.

Platforms like FreeSWITCH can enforce this with channel timers set per call, driven by an API of your own.

## Reliability Rules

* **Idempotency:** processing the same CDR twice must not double-charge. Use the call UUID as a key.
* **Never silently drop:** failed CDR writes go to a retry queue.
* **Audit trail:** a ledger, not an edited balance field.
* **Reconciliation:** compare your CDR totals with carrier invoices to find leakage (see [The CPaaS Margin Trap: Building a Twilio Alternative with Custom SIP & BYOC](/blog/cpaas-margin-trap-byoc-sip-savings)).

## Multi-Tenant and Reseller Models

White-label platforms need nested accounts and separate rates per level (see [white-label VoIP platform architecture](/blog/white-label-voip-platform-architecture) and [White Label VoIP: How to Build or Choose a Platform That Scales](/blog/white-label-voip-platform-architecture)). Each reseller marks up from its own cost.

## Buy or Build?

Off-the-shelf billing suits standard cases. Build or customize when pricing models, tenancy, or real-time controls are unusual. Pair either with spend limits (see [toll fraud prevention](/blog/voip-toll-fraud-prevention)).

## How Increments Change a Bill

Take a 130 second call at a rate of 0.012 per minute:

| Increment | Billed seconds | Charge |
| --- | --- | --- |
| 60/60 | 180 | 0.0360 |
| 6/6 | 132 | 0.0264 |
| 1/1 | 130 | 0.0260 |

The first number is the minimum billed period and the second is the step after it. Show customers which applies, because it is a common source of disputes.

## The Concurrent Prepaid Problem

A prepaid account with a small balance can start ten calls at the same moment, and if each is authorised against the full balance the account ends up deeply negative. Reserve funds in slices: authorise a few minutes for each call, hold that amount, and extend it while the call continues. Make the reservation an atomic operation in the database or cache so two calls cannot claim the same money.

## An Append-Only Ledger

\`\`\`sql
CREATE TABLE ledger (
    id          bigserial PRIMARY KEY,
    account_id  bigint      NOT NULL,
    call_uuid   text,
    amount      numeric(14,6) NOT NULL,
    rate_id     bigint,
    created_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (account_id, call_uuid)
);
\`\`\`

Storing \`rate_id\` lets you prove how any charge was calculated. Corrections are new rows, never edits. Use exact numeric types for money, not floating point.

## Test Cases to Keep

Zero duration, an unanswered call, a call crossing a rate change or midnight, a destination with no matching prefix, a duplicate record and a record that arrives a day late. Each should have a defined, tested outcome.

## Handling Disputes

A customer who questions an invoice needs to see each call, the rate applied, the increment and the time zone used. Build that view early. Keep rate history so an old invoice can be reproduced exactly, and record adjustments with a reason and the person who made them.

---

**Planning custom billing and rating logic?** Our [custom VoIP development](/services/custom-voip-development) team builds rating engines and real-time balance control around your pricing model.
`
  },
  {
    id: '90',
    title: 'Class 4 vs Class 5 Softswitch: Which One Does Your VoIP Business Need?',
    excerpt: 'Class 4 softswitches route carrier-to-carrier wholesale traffic, while Class 5 softswitches provide subscriber features such as extensions and voicemail. This guide explains the difference and how to choose.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 08, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'class-4-vs-class-5-softswitch',
    image: 'https://images.unsplash.com/photo-1680992046615-065f58bcb4d8?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Class 4 vs Class 5 Softswitch | Controva',
    seoDescription: 'Class 4 softswitches route carrier-to-carrier wholesale traffic, while Class 5 softswitches provide subscriber features such as extensions and voicemail.',
    content: `
**A Class 4 softswitch moves wholesale traffic between carriers, while a Class 5 softswitch serves end subscribers with features like extensions, voicemail, and call forwarding.** The terms come from the legacy telephone switching hierarchy, and they still describe two different jobs.

## Quick Comparison

| | Class 4 | Class 5 |
| --- | --- | --- |
| Main role | Trunk-to-trunk routing, interconnect | Subscriber services, business or residential |
| Typical customers | Carriers, wholesale resellers, termination businesses | Businesses, hosted PBX users, consumers |
| Key features | Routing, LCR, rate decks, capacity and CPS control, billing between carriers | Registration, extensions, IVR, voicemail, ring groups, call forwarding |
| Scale | High call volume, mostly signaling and media passthrough | Many users, rich per-user features |
| Billing | Per-minute, per-prefix wholesale | Per-seat, plan-based, plus usage |
| Common interfaces | SIP trunks between networks | SIP phones, softphones, apps |

## What a Class 4 System Does

* Accepts traffic from many customers and routes it to many suppliers
* Applies [Wholesale VoIP Termination: How It Works, Pricing, Quality Metrics and Vendor Checklist](/blog/voip-wholesale-termination-business-guide) and quality-based failover
* Enforces per-customer limits on concurrency and CPS
* Normalizes numbers and signaling between carriers
* Produces accurate CDRs for inter-carrier settlement (see [CDR explained](/blog/call-detail-records-cdr-explained))

## What a Class 5 System Does

* Registers and authenticates end devices (see [SIP registration](/blog/sip-registration-authentication-explained))
* Provides the user-facing PBX features and dial plan
* Handles voicemail, conferencing, auto attendant, and IVR (see [IVR Testing: Automated Strategies to Catch Broken Menus Before Callers Do](/blog/ivr-testing-automation-strategies))
* Often multi-tenant, as described in [White Label VoIP: How to Build or Choose a Platform That Scales](/blog/white-label-voip-platform-architecture)

## Do You Need One or Both?

* **Wholesale or termination business:** Class 4.
* **Hosted PBX, UCaaS, or call center product:** Class 5, connected upstream to carriers through trunks.
* **Full-service provider:** both, with the Class 5 layer sending outbound traffic through a Class 4 layer that manages carrier relationships.

Many modern platforms blur the line, using Kamailio for the routing and edge function and FreeSWITCH for media and features (see [FreeSWITCH horizontal scaling with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio)).

## Build, Buy, or Open Source?

Commercial softswitches bundle routing, billing, and portals. Open-source building blocks offer flexibility and no per-channel licensing, at the cost of engineering effort. For a broader view of this decision, read [Twilio Alternatives for Voice: CPaaS, SIP Trunks and Open-Source Stacks Compared](/blog/twilio-alternatives-voice-engineering-guide) and [what a softswitch is](/blog/what-is-a-softswitch-architecture).

## Questions to Decide

1. Do you sell minutes to other carriers or features to end users?
2. How many concurrent calls and CPS do you expect at peak?
3. Do you need multi-tenancy and white-label branding?
4. What billing and reporting do your customers expect?

## One Call Through Both Layers

A user in a hosted PBX dials a customer. The Class 5 layer authenticates the phone, applies the user's permissions, chooses the caller ID and starts recording if required. It then hands the call to the Class 4 layer, which looks up the destination, picks a carrier by price and quality, applies that carrier's number format and capacity limits, and retries another carrier if the first fails. Two call records result, one for what the customer is charged and one for what the carrier charges you.

## Numbers a Class 4 Operator Watches

- **ASR**, the share of attempts that are answered.
- **ACD**, the average duration of answered calls.
- **PDD**, the delay between dialling and ringing.
- **CPS**, new call attempts per second, which loads signaling.
- **Concurrent calls**, which load media and capacity.

A route with a very low price and poor ASR or ACD often costs more in complaints than it saves.

## Numbers a Class 5 Operator Watches

Registration success, audio quality per user, feature errors, and support tickets per hundred seats. Users judge a phone system by whether transfer and voicemail work, not by route economics.

## Mistakes When Combining Them

Putting per-customer features into the routing layer makes it slow and fragile. Letting the PBX layer choose carriers scatters routing rules across many servers. Keep a clean boundary: one SIP interface between them, with the account identifier passed in a header that only your own systems can set.

## Security Differs Too

The Class 4 edge usually authenticates by IP address and enforces rate limits between businesses. The Class 5 edge faces the public internet with passwords and user devices, so it needs brute force protection and tighter monitoring.

## Where to Start

If you are unsure which you need, write down who sends you a call and who receives it. Calls from your own users point to Class 5 features first. Calls from other businesses that you only pass on point to Class 4.

---

**Deciding what to build for your VoIP business?** Our [custom VoIP development](/services/custom-voip-development) team designs and builds Class 4 and Class 5 platforms tuned to your market.
`
  },
  {
    id: '91',
    title: 'What Is a Softswitch? Architecture, Components, and Use Cases',
    excerpt: 'A softswitch is software that controls call routing and signaling between networks, replacing legacy telephone exchange hardware. Learn how softswitch architecture works and how it relates to SBCs, media servers, and PBXs.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 09, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'what-is-a-softswitch-architecture',
    image: 'https://images.unsplash.com/photo-1785682117394-4c8d27afc12a?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'What Is a Softswitch? Architecture, Components | Controva',
    seoDescription: 'A softswitch is software that controls call routing and signaling between networks, replacing legacy telephone exchange hardware.',
    content: `
**A softswitch is software that handles call control, routing, and interconnection between telephone networks, doing in a general-purpose server what legacy telephone exchanges did in dedicated hardware.** It separates the *control* of calls from the *transport* of media, which is what makes IP telephony flexible.

## The Control/Media Split

A traditional switch combined decision-making and voice transport in one box. A softswitch divides them:

* **Call control (signaling):** decides who can call whom, picks routes, applies policy. Handled with SIP (see [what SIP is](/blog/what-is-sip-protocol-how-it-works)).
* **Media handling:** moves or transforms audio via RTP, including transcoding, mixing, and recording.
* **Gateways:** connect IP networks to legacy TDM or PSTN circuits where still needed.

## Main Building Blocks

| Block | Function |
| --- | --- |
| Signaling proxy / routing engine | Parses SIP, applies routing and policy, distributes load |
| Media server / relay | Anchors RTP, transcodes, plays announcements, records |
| Session border controller | Edge security, NAT handling, normalization (see [SBC architecture](/blog/session-border-controller-architecture)) |
| Database | Accounts, rate decks, routes, dial plans |
| Billing and CDR | Records and prices calls (see [billing system architecture](/blog/voip-billing-system-architecture)) |
| Management API and portal | Provisioning, reporting, customer self-service |
| Monitoring | Health, KPIs, traces (see [SIP capture with HEP](/blog/voip-monitoring-homer-hep-sip-capture)) |

## Softswitch vs PBX vs SBC

* A **PBX** serves a business's internal phones and features.
* An **SBC** protects and normalizes the border between networks.
* A **softswitch** routes between many parties, often at carrier scale. The categories are described in [Class 4 vs Class 5 softswitch](/blog/class-4-vs-class-5-softswitch).

In practice, products overlap, and one deployment often assembles all three roles from components.

## Open-Source Building Blocks

* **Kamailio / OpenSIPS** for high-throughput SIP routing and registrar roles (compare them in [OpenSIPS vs Kamailio](/blog/opensips-vs-kamailio))
* **FreeSWITCH / Asterisk** for media and call features (see [FreeSWITCH vs Asterisk](/blog/freeswitch-vs-asterisk))
* **RTPengine** for media relay and NAT handling
* **PostgreSQL / MySQL / Redis** for state

These combine into a scalable architecture with no per-channel licensing (see [Twilio Alternatives for Voice: CPaaS, SIP Trunks and Open-Source Stacks Compared](/blog/twilio-alternatives-voice-engineering-guide)).

## Design Considerations

1. **Scale signaling and media independently.** Signaling nodes are light; media nodes are CPU- and bandwidth-bound.
2. **No single point of failure** in the signaling path.
3. **Stateless where possible,** with shared state in a fast store.
4. **Observability from day one,** including per-call tracing.
5. **Security at the edge** (see [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention)).

## Typical Use Cases

* Wholesale voice termination and origination
* Hosted PBX and UCaaS platforms
* Contact center infrastructure
* Enterprise voice backbones connecting multiple sites and carriers

## Follow One Call Through It

1. A customer's PBX sends an INVITE to the signaling edge.
2. The edge checks the source address or credentials and the account's limits.
3. The routing engine normalises the dialled number and looks up candidate carriers.
4. A media relay is inserted so both sides send audio to a public, controlled address.
5. The first carrier is tried. On a suitable failure, the next one is tried.
6. At hangup, a call record is written and rated.

## The Heart of Routing: Longest Prefix Match

Rate decks are lists of dial prefixes. The most specific prefix wins, then price:

\`\`\`sql
SELECT carrier_id, prefix, rate
FROM rates
WHERE '442071234567' LIKE prefix || '%'
ORDER BY length(prefix) DESC, rate ASC
LIMIT 5;
\`\`\`

Production systems keep this in memory and add quality, capacity and time-of-day rules, because the cheapest route is not useful if its calls do not connect.

## Rough Sizing Arithmetic

Suppose you handle 50 call attempts per second, half are answered and answered calls last 180 seconds. Concurrent calls are about 50 × 0.5 × 180 = 4,500. With G.711 at roughly 87 kbps per stream, a relay carrying both legs moves close to 800 Mbps in each direction and handles hundreds of thousands of packets per second. Signaling is light by comparison, which is why media capacity is usually planned first.

## What to Build First

For a first version, keep the scope small: one signaling server, one media server, one database, two carriers and reliable call records. Add a second node of each before adding features, then build the portal. Teams that start with the dashboard often discover late that their records cannot answer billing questions or that a single server failure stops every call.

Write down the number of concurrent calls and attempts per second the first release must handle, and load test to that figure before the first customer.

## Questions for a Vendor

Ask how configuration is backed up, how an upgrade is done without dropping calls, how call records can be exported and what happens to routing if the database is unavailable. The answers show how the system behaves on a bad day, which a feature list does not.

---

**Planning a softswitch or carrier-grade routing layer?** Our [Kamailio load balancing](/services/kamailio-load-balancing) and [custom VoIP development](/services/custom-voip-development) teams build them from open-source components.
`
  },
  {
    id: '92',
    title: 'Wholesale VoIP Termination: How It Works, Pricing, Quality Metrics and Vendor Checklist',
    excerpt: 'A practical guide to wholesale VoIP termination: how calls reach the PSTN, how rates and increments work, which quality metrics to track, and how to evaluate carriers safely.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 10, 2026',
    updated: 'Nov 18, 2026',
    readTime: '7 min read',
    slug: 'voip-wholesale-termination-business-guide',
    image: 'https://images.unsplash.com/photo-1785682231847-93265d8e633d?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Wholesale VoIP Termination Guide: Rates, ASR, ACD | Controva',
    seoDescription: 'How wholesale VoIP termination works: rate decks, billing increments, ASR/ACD/PDD quality metrics, fraud risks, compliance, and a vendor checklist.',
    content: `**Wholesale VoIP termination is the service of delivering your calls to the public telephone network (PSTN) in a given country or region.** You send a call over SIP to a carrier. That carrier routes it onward until it reaches the destination phone, and charges you per minute. Businesses that run call centers, voice platforms, dialers, and VoIP services buy termination in bulk from wholesale carriers because it is far cheaper than retail rates.

## Termination vs origination

* **Termination** is outbound: your call goes *to* the PSTN. You pay per minute, typically by destination.
* **Origination** is inbound: calls come *from* the PSTN to your numbers (DIDs). You usually pay for numbers plus a per-minute fee.

Together they are what a **SIP trunk** provides. This guide focuses on termination.

## How a terminated call travels

\`\`\`
Your platform  -->  Wholesale carrier  -->  Transit carrier(s)  -->  Terminating carrier  -->  Phone
 (SBC / softswitch)   (your vendor)         (optional hops)          (owns the number)
\`\`\`

At each hop the call is passed on under an interconnect agreement. Your vendor may own routes directly to the terminating network or buy from others. More hops generally means more points of failure and sometimes lower quality.

## How wholesale pricing works

### Rate decks
Carriers publish a **rate deck**: a list of destination prefixes with a price per minute. Prices are quoted with several decimal places because margins are thin. A rate deck also states the **effective date**, and vendors usually give notice before changes.

### Billing increments
Increments determine how call duration is rounded for billing. Common examples:

| Increment | Meaning | Effect |
|---|---|---|
| 1/1 | Billed per second | Fairest for short calls |
| 6/6 | Billed in 6-second blocks after a 6-second minimum | Common compromise |
| 60/60 | Billed in full minutes | Costly for short calls, such as dialer traffic |

Short-duration traffic, like automated dialing, can cost far more under 60/60 than under 1/1, so match the increment to your calls.

### Other pricing factors

* **Route quality tier.** Higher-quality routes usually cost more. See below.
* **Capacity.** Limits on concurrent calls and calls per second.
* **Payment model.** Prepaid balance or postpaid with a credit limit.
* **Minimums and fees.** Monthly commitments, setup fees, or minimum spend.

## Quality metrics to track

Price is only half of the decision. Measure quality per vendor and per destination using your own CDRs.

| Metric | What it measures | How to calculate |
|---|---|---|
| **ASR** (answer seizure ratio) | Share of attempts that are answered | Answered calls ÷ call attempts × 100 |
| **ACD** (average call duration) | Typical length of answered calls | Total talk time ÷ answered calls |
| **PDD** (post-dial delay) | Time from dialing to ringback | Time between INVITE and first 180 or 183 |
| **NER** (network efficiency ratio) | Network-level success, excluding user-caused failures | Attempts not failing for network reasons ÷ attempts |
| **CLI delivery** | Whether your caller ID reaches the called party | Test calls to known numbers |
| **Media quality** | Jitter, packet loss, MOS | RTCP and call quality monitoring |

Sudden drops in ASR or ACD, or rising PDD, often signal a degraded route. Build alerts for them and be able to shift traffic automatically. See [call detail records explained](/blog/call-detail-records-cdr-explained) and [VoIP quality testing](/blog/voip-quality-testing-mos-jitter-packet-loss).

## Route quality tiers, and a warning

Vendors sell traffic at different quality and price levels. In general:

* **Premium or "CLI" routes** pass your caller ID reliably, use direct or reputable interconnects, and tend to have high ASR and consistent quality.
* **Standard routes** are cheaper and may involve more hops, with weaker caller ID handling or variable quality.

Be cautious of rates that are far below the market. Extremely cheap traffic can come from questionable routing, including illegal practices that bypass proper interconnect. It can cause poor quality, blocked calls, lost caller ID, legal exposure, and sudden disappearance of the vendor. Cheap is not an advantage if your calls do not complete.

### Caller ID authentication
In the U.S., providers must implement caller ID authentication (STIR/SHAKEN) and register in the Robocall Mitigation Database, and downstream providers can refuse traffic from non-compliant sources. Make sure any vendor you use can carry your calls compliantly. See [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels) and [RFC 8224](https://datatracker.ietf.org/doc/html/rfc8224).

## The platform you need to buy and route termination

To use wholesale termination well, you need more than a SIP trunk. A typical stack includes:

* **A routing engine** (class 4 softswitch or SIP router) that chooses a vendor per call using rules and least-cost routing. See [Class 4 vs Class 5 softswitches](/blog/class-4-vs-class-5-softswitch) and least-cost routing.
* **An SBC or secure edge** for security, interop, and capacity limits. See [what an SBC does](/blog/session-border-controller-architecture).
* **Rating and billing** so you know the margin on every call.
* **CDR collection and reconciliation** to detect billing disputes. Vendor invoices and your CDRs should match closely.
* **Real-time monitoring** with automatic failover by ASR, ACD, and PDD.

## Fraud and credit risk

Termination is a favorite target for fraud, and costs accrue by the minute:

* **International revenue share fraud (IRSF)** sends calls to premium or high-cost destinations.
* **Compromised accounts** make large volumes of calls very quickly.
* **Traffic pumping** artificially inflates minutes to certain numbers.

Defenses include per-account spend limits, destination blocking or allow-lists, call velocity limits, and real-time alerts. If you sell termination onward to customers, add credit limits and prepaid balances so you are not funding their fraud. See [VoIP toll fraud prevention](/blog/voip-toll-fraud-prevention) and [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention).

## Vendor evaluation checklist

Before sending real traffic to a carrier, check:

* **Identity and agreement.** Company details, interconnect agreement, abuse policy, and who is responsible for fraud
* **Compliance.** Caller ID authentication and Robocall Mitigation Database status where applicable
* **Technical interconnect.** IP allow-listing, TLS and SRTP support, codec support, DTMF method, number format expectations
* **Capacity.** Concurrent calls and calls per second you can send
* **Quality evidence.** Trial or test traffic with measured ASR, ACD, PDD, and CLI delivery
* **Rate terms.** Rate deck format, billing increments, notice period for rate changes
* **Support and SLAs.** NOC availability, escalation path, outage communication
* **Payment and credit terms.** Prepaid vs postpaid, limits, and dispute process
* **Redundancy.** At least two vendors per major destination

Start with a small test volume, compare metrics against your existing vendors, then scale up gradually.

## Starting a wholesale termination business

If you plan to sell termination yourself, remember that the margin is thin and the value lies in routing quality and operations. You will need legal and regulatory registration for your role, multiple upstream vendors, a platform for routing and billing, a monitoring operation, and capital for credit or prepayments. Compete on reliability, transparency, and quality, not on the lowest price alone.

## Frequently asked questions

### What does VoIP termination mean?
It means delivering a call from the internet to the traditional phone network and its destination number, which a wholesale carrier does for a per-minute fee.

### What is a good ASR for wholesale termination?
It varies by destination and traffic type, so there is no single number. Compare vendors on your own traffic over time. Large differences between vendors for the same destination point to quality issues.

### What is the difference between wholesale and retail VoIP rates?
Wholesale rates are what carriers charge businesses and platforms in bulk. Retail rates are what end users pay, and they include margin, support, and other services.

### Why are some termination rates so cheap?
Often because of quality or compliance trade-offs, such as more hops, weak caller ID delivery, or questionable routing. Always verify with test calls and measured metrics.

## References

* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [RFC 8224: Authenticated Identity Management in SIP](https://datatracker.ietf.org/doc/html/rfc8224)
* [Kamailio documentation](https://www.kamailio.org/docs/)

---

**Building a carrier-grade termination or routing platform?** Our [custom VoIP development](/services/custom-voip-development) and [Kamailio engineering](/services/kamailio-load-balancing) teams build routing, billing, and monitoring for wholesale and platform businesses. See also [what a softswitch does](/blog/what-is-a-softswitch-architecture).
`
  },
  {
    id: '94',
    title: 'VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It',
    excerpt: 'VoIP latency is the delay between speaking and being heard. What causes it, the G.114 limits, how to measure it, and the fixes that actually reduce it.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 12, 2026',
    updated: 'Nov 18, 2026',
    readTime: '7 min read',
    slug: 'voip-latency-causes-and-fixes',
    image: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP Latency: Causes, Limits and Fixes | Controva',
    seoDescription: 'What causes latency in VoIP, what delay is acceptable under ITU-T G.114, how to measure it, and practical fixes: QoS, codecs, media placement, and fewer hops.',
    content: `**VoIP latency is the delay between a person speaking and the other person hearing it.** Low latency makes a call feel like a natural conversation. High latency causes people to talk over each other, leave awkward pauses, and describe the call as "laggy". It is one of the main factors in perceived call quality, alongside jitter and packet loss.

This guide explains what causes latency, what delay is acceptable, how to measure it, and the fixes that make a real difference.

## What counts as acceptable latency?

The widely used reference is **ITU-T G.114**, which gives planning guidance for **one-way** delay:

| One-way delay | Typical impression |
|---|---|
| Up to about 150 ms | Acceptable for most conversations |
| About 150 to 400 ms | Acceptable with noticeable effects, if planners are aware of it |
| Above about 400 ms | Generally unacceptable for general use |

These are planning targets, not hard limits. Some users notice delay below 150 ms, especially on long calls with interruptions. Treat the figures as a budget to spend carefully. See [ITU-T G.114](https://www.itu.int/rec/T-REC-G.114).

Note that people often quote **round-trip time (RTT)**, such as the result of a \`ping\`. One-way delay is not exactly half of RTT, because paths can be asymmetric, but half of RTT is a reasonable first estimate.

## Where VoIP latency comes from

The one-way delay is the sum of many small delays along the path.

| Source | What happens | Typical contribution |
|---|---|---|
| **Codec delay** | Encoding takes time and some codecs look ahead | Under 1 ms for G.711, about 15 ms for G.729, roughly 20 to 30 ms for Opus at common settings |
| **Packetization** | Audio is collected into packets before sending | Commonly 20 ms per packet |
| **Serialization and transmission** | Putting bits on the wire | Small on fast links, larger on slow links |
| **Propagation** | Signal travel time over distance | About 5 ms per 1,000 km in fiber, one way |
| **Queuing** | Packets waiting in router buffers | Variable, can be large when links are congested |
| **Jitter buffer** | Receiver delays playback to smooth out variation | Often tens of milliseconds |
| **Processing** | Transcoding, SBCs, gateways, recording | Varies, transcoding adds delay |

Figures are typical ranges, not guarantees. Always measure your own path.

The key insight: **you cannot remove the physical minimum** (distance and codec), but you can remove a lot of avoidable delay from queuing, extra hops, transcoding, and misplaced media servers.

## Latency, jitter, and packet loss are related

* **Latency** is the delay.
* **Jitter** is variation in that delay. A larger jitter buffer fixes jitter but adds latency.
* **Packet loss** is missing packets. Concealment hides small losses, but heavy loss degrades quality.

Trade-offs matter. See [VoIP jitter buffer explained](/blog/voip-jitter-buffer-explained) and [VoIP quality testing with MOS, jitter and packet loss](/blog/voip-quality-testing-mos-jitter-packet-loss).

## How to measure VoIP latency

* **Ping and traceroute (or \`mtr\`).** Measure network round-trip time and see where delay accumulates. These measure the network only, not codec or buffer delay.
* **RTCP statistics.** RTP's control protocol reports delay, jitter, and loss during real calls. See [RFC 3550](https://datatracker.ietf.org/doc/html/rfc3550).
* **Packet captures in Wireshark.** The RTP stream analysis shows jitter, loss, and timing for a specific call.
* **SIP capture and monitoring.** Systems like Homer correlate signaling and quality data. See [VoIP monitoring with Homer and HEP](/blog/voip-monitoring-homer-hep-sip-capture).
* **Test calls.** A recorded test tone or loopback test between known endpoints gives an end-to-end measurement.
* **MOS estimates.** Many platforms estimate call quality scores from delay, jitter, and loss.

Measure during busy periods, because congestion is a major source of variable delay.

## Practical fixes that reduce latency

### 1. Put media close to users
Distance is the one cost you cannot negotiate with. Run media servers and SBCs in regions near your users and your carriers. A server on another continent adds a fixed delay to every call.

### 2. Avoid unnecessary hops and "tromboning"
Calls that bounce between regions, or go out to a cloud provider and back to a local carrier, accumulate delay. Choose carriers and routes that keep traffic local where possible.

### 3. Prioritize voice traffic (QoS)
Mark RTP with **DSCP EF (Expedited Forwarding)** and signaling with an appropriate class, and make sure routers and switches honor those markings. Put voice in a priority queue on constrained links. See [RFC 2474](https://datatracker.ietf.org/doc/html/rfc2474) for the DSCP field. QoS only helps on networks you control, so apply it on your LAN, WAN, and edge.

### 4. Reduce bufferbloat
Large, unmanaged router buffers cause delay spikes when someone uploads or downloads. Smart queue management, such as fq_codel or CAKE, keeps latency low under load.

### 5. Avoid transcoding where possible
Every transcode adds processing delay and can reduce quality. Negotiate a common codec end to end. See [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai) and [Opus vs G.711](/blog/opus-vs-g711-codec-voice-ai).

### 6. Choose codec and packet size deliberately
Shorter packetization (such as 10 ms instead of 20 ms) reduces delay but increases packet rate and overhead. G.711 has very low codec delay but uses more bandwidth. Opus adapts to conditions but has more algorithmic delay than G.711.

### 7. Tune the jitter buffer
An adaptive jitter buffer balances delay and smoothness. If your network is clean, a smaller buffer reduces latency. If it is noisy, fix the network first rather than only enlarging the buffer.

### 8. Anchor media only when needed
Relaying all media through an SBC or media proxy adds a hop. It is necessary for NAT traversal, security, and transcoding, but if endpoints can safely connect more directly, you can avoid the extra hop. See [what an SBC does](/blog/session-border-controller-architecture).

### 9. Check NAT and TURN paths for WebRTC
WebRTC calls that fall back to a TURN relay take a longer path. Place TURN servers near users and make sure direct or reflexive paths work when possible. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup) and [TURN server setup with coturn](/blog/coturn-stun-turn-server-setup).

### 10. Remove interfering network features
A SIP ALG or aggressive deep packet inspection can add delay and break calls. See [SIP ALG: what it is and how to disable it](/blog/sip-alg-what-it-is-how-to-disable).

## Troubleshooting checklist

| Symptom | Things to check |
|---|---|
| Delay on every call | Server location, extra transcoding, long routes |
| Delay only at busy times | Congestion, missing QoS, bufferbloat |
| Delay on specific destinations | Carrier route quality, number of hops |
| Delay on WebRTC only | TURN relay path, browser network conditions |
| Echo plus delay | Echo cancellation, speakerphone setups, gateways |

## Latency for voice AI agents

Real-time AI agents add their own delays on top of normal VoIP latency: detecting when the caller stops speaking, speech recognition, the language model's response time, and text-to-speech. The conversation only feels natural if the total stays low, so every millisecond of telephony delay competes with the AI pipeline's budget. See architecting sub-500ms AI voice agents and [Deepgram vs Whisper for Streaming Speech Recognition in Voice Agents](/blog/deepgram-vs-whisper-streaming-asr).

## Frequently asked questions

### What is a good latency for VoIP?
As a planning target, aim for one-way delay under about 150 ms. Lower is better, and performance beyond 150 ms may still be acceptable but noticeable.

### What causes high latency in VoIP calls?
Distance, congestion, extra hops, transcoding, oversized jitter buffers, and poorly placed servers. Often several contribute at once.

### Is latency the same as ping?
Ping measures network round-trip time only. VoIP latency also includes codec, packetization, jitter buffer, and processing delay.

### Does a faster internet connection fix VoIP latency?
Not necessarily. Bandwidth is different from latency. A fast connection can still have high delay if it is congested or the path is long. Quality of service and good routing usually matter more.

## References

* [ITU-T G.114: One-way transmission time](https://www.itu.int/rec/T-REC-G.114)
* [RFC 3550: RTP: A Transport Protocol for Real-Time Applications](https://datatracker.ietf.org/doc/html/rfc3550)
* [RFC 2474: Definition of the Differentiated Services Field](https://datatracker.ietf.org/doc/html/rfc2474)

---

**Seeing delay, jitter, or choppy audio in production?** Our [Enterprise VoIP DevOps](/services/enterprise-voip-devops) team instruments call paths, finds the real bottleneck, and fixes it with evidence from packet captures and CDR data.
`
  },
  {
    id: '96',
    title: 'VoIP Jitter Buffer Explained: Static vs Adaptive, Sizing, and Trade-Offs',
    excerpt: 'A jitter buffer smooths uneven packet arrival so audio plays evenly, at the price of added delay. Learn how static and adaptive buffers work, how to size them, and how to diagnose jitter problems.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 14, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'voip-jitter-buffer-explained',
    image: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP Jitter Buffer Explained | Controva',
    seoDescription: 'A jitter buffer smooths uneven packet arrival so audio plays evenly, at the price of added delay.',
    content: `
**Jitter is variation in packet arrival time, and a jitter buffer is a short holding area at the receiver that evens it out before playback.** The trade-off is simple and unavoidable: a bigger buffer absorbs more variation but adds more delay.

## Why Jitter Happens

Voice packets are sent at regular intervals, such as every 20 ms. Across a network they take different amounts of time because of queuing, route changes, wireless contention, and load on shared links. They arrive unevenly, and sometimes out of order. Played as they arrive, the audio would stutter.

## What the Buffer Does

The receiver waits a short time before playing the first packet. Later packets that arrive slightly late can still be slotted in at the right moment. Packets that arrive after their playback time are discarded and treated as lost, which the codec masks with packet-loss concealment.

## Static vs Adaptive

| | Static | Adaptive |
| --- | --- | --- |
| Size | Fixed | Grows and shrinks with measured jitter |
| Behavior | Predictable delay | Lower delay on good networks, resilient on bad ones |
| Risk | Too small drops audio; too large adds delay | Adjustment moments can cause small glitches |
| Typical use | Simple or legacy devices | Most modern endpoints and media servers |

Most platforms use adaptive buffers with configurable minimum and maximum sizes.

## Sizing Guidance

* Start from measured jitter, not guesses. Capture RTCP reports or packet traces.
* A common practical range is a few tens of milliseconds up to roughly 60 to 100 ms for adaptive maximums.
* Remember that buffer delay adds directly to your total delay budget (see [VoIP latency causes and fixes](/blog/voip-latency-causes-and-fixes)).
* Real-time AI conversations feel the cost of buffering too, so tune carefully (see [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes)).

## Diagnosing Jitter Problems

1. **Measure:** RTCP receiver reports give jitter and loss per call; packet captures show inter-arrival times.
2. **Find the segment:** compare measurements at each hop to locate where variation appears.
3. **Check the usual suspects:** Wi-Fi congestion, saturated uplinks, missing QoS, VPN overhead, overloaded media servers.
4. **Retest after each change** to confirm improvement. Methods are in [VoIP quality testing: MOS, jitter, and packet loss](/blog/voip-quality-testing-mos-jitter-packet-loss).

## Reducing Jitter at the Source

* Apply DSCP/QoS so voice has priority, and verify it is honored end to end
* Use wired connections for important devices
* Separate voice and data traffic
* Avoid bufferbloat on routers and modems by using smart queue management
* Keep media servers well below CPU saturation (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial))

## Jitter Buffers in Media Servers

FreeSWITCH, for example, exposes a \`jitterbuffer_msec\` channel variable to set buffer behavior per call. Bridging two legs also means two buffers, so be deliberate about where they live. If a media relay only forwards packets, it normally should not add a buffer at all.

## A Worked Example

Five packets are sent 20 ms apart and take slightly different times to arrive:

| Packet | Sent (ms) | Arrived (ms) | Transit (ms) |
| --- | --- | --- | --- |
| 1 | 0 | 50 | 50 |
| 2 | 20 | 70 | 50 |
| 3 | 40 | 105 | 65 |
| 4 | 60 | 112 | 52 |
| 5 | 80 | 130 | 50 |

With a 20 ms buffer, playback starts at 70 ms and packet 3 is due at 110 ms. It arrived at 105 ms, so it plays normally. With only a 10 ms buffer it would have been due at 100 ms, arrived too late and been discarded. That is the whole trade-off in one line: ten extra milliseconds of delay saved a packet.

## How the Reported Jitter Figure Is Calculated

RTCP uses the running estimate defined in RFC 3550: \`J = J + (|D| - J) / 16\`, where \`D\` is the change in transit time between two packets. Because it is smoothed, a single large spike barely moves it. A call can report low average jitter and still have audible gaps, so look at the maximum delta as well.

The value in RTCP reports is in RTP timestamp units. For 8 kHz audio, divide by 8 to get milliseconds.

## Seeing It in Wireshark

Open a capture, go to Telephony, then RTP, then RTP Streams, select a stream and choose Analyze. You get per-packet delta, jitter, skew and lost sequence numbers. Capture on the receiving side: a capture taken next to the sender will look perfect however bad the network is.

---

**Seeing choppy audio you can't explain?** Our [enterprise VoIP DevOps](/services/enterprise-voip-devops) team instruments and tunes voice paths so quality problems become measurable and fixable.
`
  },
  {
    id: '97',
    title: 'VoIP and SIP Monitoring with Homer and HEP: Capture, Search, and Alert',
    excerpt: 'Continuous SIP capture turns hours of guesswork into minutes. Learn how HEP-based capture with Homer works, what to monitor, and how to build useful dashboards and alerts for a VoIP platform.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 15, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'voip-monitoring-homer-hep-sip-capture',
    image: 'https://images.unsplash.com/photo-1764810815228-b7f9432eec5c?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP and SIP Monitoring with Homer and HEP | Controva',
    seoDescription: 'Continuous SIP capture turns hours of guesswork into minutes. Learn how HEP-based capture with Homer works, what to monitor…',
    content: `
**VoIP monitoring means recording every SIP message and key quality metric continuously, so that when a customer reports a bad call you can find it in minutes. HEP (Homer Encapsulation Protocol) and the open-source Homer stack are the most common way to do this.** Without capture, troubleshooting depends on reproducing the problem live, which rarely works for intermittent faults.

## What HEP and Homer Do

* **HEP** wraps copies of SIP packets (and optionally RTCP and logs) and ships them to a collector over UDP or TCP.
* **Homer** stores them in a database and provides a web interface to search by number, Call-ID, IP, or time and to draw the call ladder diagram.

Kamailio, OpenSIPS, FreeSWITCH, and Asterisk can send HEP natively or through a module, and an agent such as \`heplify\` can capture from the network interface without touching the platform. Mirror traffic into HEP at each important hop (edge, core, media) so that you can follow a call across your whole architecture.

## What to Capture

1. **SIP signaling** on all key nodes
2. **RTCP quality reports** for jitter, loss, and round-trip time per call
3. **Application logs** correlated by Call-ID where possible
4. **CDRs** in your database (see [call detail records explained](/blog/call-detail-records-cdr-explained))

Be mindful of privacy. Traces can contain numbers and, if you are not careful, credentials, so apply access controls and retention limits.

## Dashboards That Earn Their Keep

* Calls per second and concurrent calls
* Answer-seizure ratio and failure codes by trunk (see [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting))
* Registration success and failure counts (see [SIP registration](/blog/sip-registration-authentication-explained))
* Average and worst jitter, loss, and estimated MOS (see [jitter buffer explained](/blog/voip-jitter-buffer-explained))
* Post-dial delay percentiles
* Top destinations and accounts by volume, which doubles as fraud visibility (see [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention))

## Alerts Worth Setting

| Alert | Why |
| --- | --- |
| ASR drops sharply on a trunk | Carrier or routing fault |
| Surge in 5xx responses | Overload or downstream failure |
| Spike in failed registrations | Attack or misconfiguration |
| Rising jitter or loss | Network or capacity problem |
| Call volume to new destinations | Possible fraud |
| Certificate approaching expiry | Avoid a TLS outage (see [SIP over TLS and SRTP](/blog/sip-tls-srtp-secure-voip-setup)) |

## Operating Tips

1. **Size storage** from message rate times retention, and test queries at scale.
2. **Rotate and archive** traces to control cost.
3. **Standardize on Call-ID correlation,** including across B2BUA legs, for example by passing a custom header.
4. **Practice using the tool** before an outage, not during one.
5. **Pair signaling data with infrastructure metrics** (CPU, network, memory) in your standard monitoring stack.

## When to Go Further

Active probing (synthetic test calls) detects problems before customers do, and load tests reveal capacity limits (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial)).

## Sending Traffic to the Collector

The quickest start needs no change to your PBX. Run the capture agent on the same host:

\`\`\`bash
heplify -i eth0 -hs 10.0.0.5:9060
\`\`\`

FreeSWITCH can send HEP itself. Set the global \`capture-server\` parameter in the Sofia configuration, enable \`sip-capture\` on the profile, and switch it on from the console with \`sofia global capture on\`:

\`\`\`xml
<param name="capture-server" value="udp:10.0.0.5:9060;hep=3;capture_id=100"/>
\`\`\`

Agents on the host see encrypted SIP as unreadable bytes. If you use TLS, have the SIP server itself send HEP, because it has the message after decryption.

## An Investigation, Start to Finish

A customer says a call at 14:05 dropped. Search Homer by their number and the time window, open the ladder and look at who sent \`BYE\` first. If the carrier sent it with a reason header, raise a ticket with that evidence. If your own media server sent it, check its log for the same Call-ID. If nobody sent BYE and the dialog simply stops, check session timers and the network path. Without capture, each of these looks like "the call dropped".

## Estimating Storage

Multiply messages per second by average message size and retention time. For example, 20 calls per second at about 12 messages per call and 1 KB per message is roughly 240 KB per second, or about 20 GB per day if that rate were sustained around the clock. Measure your real daily volume before buying disks.

## Who Should See the Traces

A SIP trace shows who called whom and when, and an unencrypted one can expose credentials hashes and message content. Give search access only to people who troubleshoot, require individual logins, and log their searches. Set a retention period that matches how long customers take to report faults, often a few weeks, and delete automatically after that. If you handle healthcare or financial calls, include the capture server in your compliance review, since it is easy to forget that it holds copies of sensitive signaling.

---

**Want observability built into your voice platform?** Our [enterprise VoIP DevOps](/services/enterprise-voip-devops) team deploys monitoring, tracing, and alerting for production telephony.
`
  },
  {
    id: '98',
    title: 'IVR Testing: Automated Strategies to Catch Broken Menus Before Callers Do',
    excerpt: 'IVR systems fail quietly: a changed prompt, a dead integration, a menu loop. Learn the layers of IVR testing, from functional paths to load, and how to automate them so every release is verified.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 16, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'ivr-testing-automation-strategies',
    image: 'https://images.unsplash.com/photo-1791481512258-db981df780ae?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'IVR Testing: Automated Strategies to Catch Broken Menus',
    seoDescription: 'IVR systems fail quietly: a changed prompt, a dead integration, a menu loop.',
    content: `
**IVR testing verifies that every menu path, prompt, integration, and failure route works as designed, ideally on every change, because IVR faults are silent: no error page, just frustrated callers.** Manual testing by dialing in does not scale, so effective teams automate.

## What Can Go Wrong

* A prompt file is missing or plays the wrong message
* A menu option routes to the wrong queue or a dead number
* Speech or DTMF recognition fails on real input
* A back-end lookup times out and leaves the caller in silence
* Business hours or holiday rules misfire
* Load causes delays or dropped calls at peak

## The Testing Layers

| Layer | Question | Method |
| --- | --- | --- |
| Unit / logic | Does each node route correctly? | Test dial plan or flow logic with simulated inputs |
| Functional path | Does each journey end where it should? | Automated calls that press digits and check outcomes |
| Audio / prompts | Is the right prompt playing, intelligible? | Compare recognized transcript to expected text |
| Integration | Do lookups and transfers work? | Test against sandbox back ends and verify results |
| Failure handling | What if a service is down? | Fault injection: timeouts, empty responses |
| Load | Does it work at peak volume? | Generate concurrent calls (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial)) |
| Monitoring | Did it break after release? | Scheduled synthetic calls in production |

## Building an Automated Test Caller

A test harness is essentially a scripted phone:

1. **Place a call** over SIP using a library or a tool such as SIPp, or from a FreeSWITCH/Asterisk script.
2. **Wait for audio,** then **listen**: stream the prompt to a speech-to-text engine and check for expected phrases.
3. **Send input:** DTMF digits via RFC 2833/4733 events, or synthesized speech for voice menus.
4. **Assert the outcome:** a queue reached, a transfer connected, a recorded message played.
5. **Record timings** and compare to thresholds.

Treat each journey as a test case with an expected transcript and destination. Run the suite on every deployment and on a schedule.

## Test Data and Environments

* Keep a **staging environment** with its own numbers and sandbox integrations
* Use **test accounts** that never page real agents
* Control **time of day** in tests so hours-based logic can be verified
* Never run load tests against production carriers without agreement (see [The Complete Buyer's Guide to SIP Trunking Providers in 2026](/blog/sip-trunking-buyers-guide-2026))

## AI-Driven IVRs

Conversational voice agents add new failure modes: misunderstood intents, hallucinated answers, and latency. Test them with scripted conversations and scoring, plus human review (see [AI voice agents replacing IVR](/blog/ai-voice-agents-replace-ivr)).

## Make Failures Visible

Alert on synthetic call failures, long silences, and unexpected hangups. Design principles that reduce failures in the first place are in IVR design patterns for caller experience.

## Write Each Journey as Data

Tests are easier to maintain when a journey is a short description and one program runs them all:

\`\`\`yaml
- name: billing question, office hours
  dial: "+12025550100"
  steps:
    - expect: "for billing press two"
    - press: "2"
    - expect: "connecting you to billing"
  end_state: queued_billing
  max_seconds_to_first_prompt: 3
\`\`\`

## Pressing Keys From SIPp

SIPp can replay recorded telephone-event packets. The distribution includes DTMF capture files, used inside a scenario like this:

\`\`\`xml
<nop>
  <action>
    <exec play_pcap_audio="pcap/dtmf_2833_2.pcap"/>
  </action>
</nop>
\`\`\`

## Match Prompts Loosely

Speech recognition of your own prompts will not be letter perfect. Compare normalised text and accept a high similarity score, not exact equality, or the suite will fail for reasons that do not matter and people will stop reading the results.

## The Cases Teams Forget

- The caller presses nothing.
- The caller presses a key that is not on the menu, three times.
- The call arrives one minute before and one minute after closing.
- A public holiday.
- The back-end lookup returns no record.
- All agents are logged out.

Each should end somewhere sensible, such as a person, voicemail or a clear message, and never in silence.

## Where to Start With No Tests at All

Pick the three journeys that matter most, usually reaching sales, reaching support and the after-hours path. Automate only those, run them every fifteen minutes and alert a person when one fails twice in a row. That small set catches the expensive failures: an expired certificate, a dead queue or a missing prompt. Add a test each time a real fault is reported, so the same problem cannot return unnoticed.

Keep test calls out of your reports by tagging their caller ID or a header, otherwise synthetic traffic will flatter your answer rates and distort handle times.

---

**Need IVR flows tested and monitored like real software?** Our [call center SIP engineering](/services/call-center-sip-usa) team builds IVR and contact center infrastructure with automated verification in the release process.
`
  },
  {
    id: '99',
    title: 'Call Queue and ACD Routing Design: Strategies, Skills, and Service Levels',
    excerpt: 'An automatic call distributor (ACD) queues callers and routes them to the right agent. Learn the main routing strategies, skills-based design, queue metrics, and how to implement queues on FreeSWITCH and Asterisk.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 17, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'call-queue-acd-routing-design',
    image: 'https://images.unsplash.com/photo-1499159058454-75067059248a?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Call Queue and ACD Routing Design | Controva',
    seoDescription: 'An automatic call distributor (ACD) queues callers and routes them to the right agent.',
    content: `
**An ACD (automatic call distributor) holds incoming calls in queues and distributes them to available agents according to rules.** Good queue design balances caller wait time, agent utilization, and getting each caller to someone who can help.

## Core Concepts

* **Queue:** a waiting line for calls with a shared purpose, such as billing or sales
* **Agent state:** available, on call, wrapping up, on break, offline
* **Routing strategy:** how the next agent is chosen
* **Overflow and fallback:** what happens when no one is available or the wait is too long
* **Service level:** the percentage of calls answered within a target time

## Common Routing Strategies

| Strategy | How it works | Best for |
| --- | --- | --- |
| Longest idle | Next call goes to the agent idle longest | Fair workload distribution |
| Round robin | Rotate through agents | Simple teams, similar skills |
| Ring all | Ring every available agent | Small teams, fast pickup |
| Least calls / least talk time | Prefer the agent with the lowest load | Balancing productivity |
| Skills-based | Match caller needs to agent skills and proficiency | Multi-language, tiered support |
| Priority / VIP | Higher-priority callers jump the line | Premium customers, escalations |

## Skills-Based Routing

Callers are tagged by intent from IVR choices, caller ID lookup, or [AI voice agent triage](/blog/ai-voice-agents-replace-ivr). Agents carry skills such as language and product expertise, optionally with proficiency scores. The ACD finds the best available match and relaxes requirements as wait time grows, so callers are not stranded.

## Wait Experience

* Announce **position or estimated wait** honestly
* Offer a **callback** instead of holding
* Use music or messaging that fits your brand
* Set a **maximum wait** after which calls overflow to voicemail or another team

## Implementation Options

**FreeSWITCH \`mod_callcenter\`** provides queues, agent states, strategies, and tiers (see [mod_callcenter queues in FreeSWITCH](/blog/mod-callcenter-freeswitch-queues)). **Asterisk** has \`app_queue\` with similar concepts. Custom ACD logic in an application layer, driven by events, is common when requirements go beyond built-ins.

## Metrics to Track

* **Service level** and **average speed of answer**
* **Abandonment rate** and time before abandonment
* **Average handle time**
* **Occupancy** (time agents spend handling calls)
* **First-contact resolution**, which comes from your CRM, not the ACD

Feed these from CDRs and queue events (see [call detail records explained](/blog/call-detail-records-cdr-explained)).

## Design Pitfalls

1. Too many queues fragment agents and increase waits
2. Over-strict skill rules leave calls waiting while capable agents sit idle
3. No overflow path when the whole team is out
4. Agents stuck in a stale state after a network drop
5. No capacity testing before a campaign or seasonal peak (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial))

## A Worked Routing Design

Take a team of eight handling sales and support, where three people can do both.

1. The caller chooses sales or support.
2. The call enters that queue and is offered to the longest idle agent whose main skill matches.
3. After 30 seconds, the three multi-skilled agents are added.
4. After two minutes, the caller is offered a callback that keeps their place.
5. After closing time, or with no agents signed in, the call goes to voicemail with a stated response time.

This keeps specialists on their own work most of the time without leaving callers waiting while a capable colleague is free.

## Callbacks Done Properly

Record the number, confirm it back, keep the caller's position and dial when an agent is available. Give up after a defined number of attempts and note the outcome. A callback promise that is not kept does more harm than a long queue.

## Reviewing the Data

Look at arrivals by half hour, not by day, since a daily average hides the Monday morning peak. Compare abandonment with wait time to find the point where your callers give up, and set your service level target shorter than that. Then use an Erlang C calculation to check whether the target is achievable with the people you have.

## Agent State Is Where Queues Break

If a softphone loses its connection while marked available, calls are offered to nobody. Remove agents automatically after a few unanswered offers, show supervisors who is in which state and make signing back in easy.

## Test Before Opening the Lines

Sign in two agents, place more calls than they can take and confirm each rule happens at the stated time: overflow, callback offer, after-hours message and what happens when both agents sign out while callers are waiting. That last case is the one most often left undefined.

---

**Building a contact center that scales?** Our [call center SIP engineering](/services/call-center-sip-usa) and [FreeSWITCH development](/services/freeswitch-development) teams build high-concurrency queueing and agent infrastructure.
`
  },
  {
    id: '101',
    title: 'Auto Dialer Types, Compliance, and How to Build One',
    excerpt: 'An auto dialer automatically places outbound calls. This guide compares the main types, explains the compliance rules that apply, and outlines how to build a dialer on FreeSWITCH or Asterisk.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Oct 19, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'auto-dialer-types-compliance-build',
    image: 'https://images.unsplash.com/photo-1775163024488-e88e4a71179f?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Auto Dialer Types, Compliance, and How to Build One',
    seoDescription: 'An auto dialer automatically places outbound calls. This guide compares the main types, explains the compliance rules that apply…',
    content: `
**An auto dialer is software that places outbound phone calls automatically from a contact list and connects answered calls to an agent or a recorded or AI-driven message.** The category covers everything from simple click-to-call lists to high-volume predictive systems, and the legal treatment differs by type.

## Main Types

* **Preview dialer:** shows the agent a record and waits for them to dial. Lowest risk, lowest throughput.
* **Progressive dialer:** dials the next number when an agent becomes available.
* **Power dialer:** dials a fixed number of lines per agent.
* **Predictive dialer:** dials more than available agents using statistical pacing.
* **Voice broadcast / IVR dialer:** plays a message or runs an IVR to many recipients.
* **AI dialer:** connects answered calls to an [AI voice agent](/blog/ai-outbound-calling-architecture-compliance) instead of a human.

## Compliance Basics (United States)

Rules depend on the type of call, the equipment, the recipient, and whether consent exists. Points commonly relevant:

* The **Telephone Consumer Protection Act (TCPA)** restricts autodialed and prerecorded or artificial-voice calls to mobile numbers and, for prerecorded telemarketing, to landlines without appropriate consent.
* **Do Not Call** registries (national and state) apply to telemarketing.
* **Calling-hour limits** apply by the recipient's local time.
* **Abandoned-call limits** apply to predictive dialing.
* **Caller ID** must be accurate, and authentication such as STIR/SHAKEN affects deliverability (see [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels)).
* **Recording consent** rules vary by state.

This is general information, not legal advice. Specific obligations, including treatment of AI-generated voices, are changing, so confirm with counsel. Engineering detail is in [AI Outbound Calling: Architecture, Compliance, and What Actually Works](/blog/ai-outbound-calling-architecture-compliance).

## Building a Dialer: Core Pieces

1. **Lead and campaign data model:** contacts, time zones, consent status, attempt history
2. **Scheduler:** respects calling windows, retry intervals, and per-number frequency limits
3. **Compliance gate:** blocks any number that is on a suppression list, lacks consent, or is outside allowed hours, *before* origination
4. **Originator:** FreeSWITCH (\`originate\` via ESL, see [FreeSWITCH Event Socket guide](/blog/freeswitch-event-socket-esl-guide)) or Asterisk (AMI/ARI) places calls through SIP trunks
5. **Call handling:** answering-machine detection, connect to agent or bot, play required disclosures
6. **Outcomes and logging:** dispositions, recordings, CDRs, and an audit trail (see [CDR explained](/blog/call-detail-records-cdr-explained))
7. **Throttling:** per-campaign CPS and concurrency, per-carrier limits

## Telephony Practicalities

* Use carriers that permit your calling pattern
* Rotate and register caller ID properly, and monitor reputation (see [caller ID reputation fixes](/blog/caller-id-reputation-spam-likely-fix))
* Test capacity before launch (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial))
* Keep agents and bots on accurate state to avoid dead air

## Common Mistakes

* Treating compliance as a filter applied after dialing
* No audit trail proving consent and suppression checks
* Ignoring time zone and holiday rules
* Overpacing, which creates abandoned calls

## How Pacing Works

A predictive dialer places more calls than there are free agents, because many are not answered. If it guesses too high, a person answers and nobody is available, which is an abandoned call. Rules in several markets cap the abandoned share, so pacing must be measured continuously and slow down automatically as it approaches your limit.

A safe starting point is progressive dialing, one call per free agent. Move to predictive only with enough agents for the statistics to be stable; with a handful of people, the averages swing too much to predict.

## A Minimal Data Model

| Table | Key fields |
| --- | --- |
| Contact | number, time zone, consent source and date |
| Suppression | number, reason, date added |
| Campaign | calling hours, attempt limit, caller ID |
| Attempt | contact, time, result, duration, agent |

Keeping consent source and date on the contact lets you answer, months later, why a particular person was called.

## Numbers That Tell You It Is Working

Track connect rate, abandoned rate, average wait for the called person before an agent speaks, opt-out rate and complaints. A rising opt-out rate is an early signal that a list is poor or a script is wrong, well before your numbers are [labelled as spam](/blog/caller-id-reputation-spam-likely-fix).

## Build or Buy

Building makes sense when dialing must be tightly joined to your own systems. Otherwise, established open-source and commercial dialers save months. Either way, the compliance gate and the audit log are the parts you must be able to inspect yourself.

## Answering Machine Detection

Detection software guesses whether a person or a recording answered, and it is wrong some of the time. While it listens, a real person hears silence, and a wrong guess can hang up on a customer. Measure how often that happens by reviewing samples, and consider turning detection off for small or sensitive campaigns where an agent can judge in a second.

---

**Need a dialer where compliance is enforced in code, not procedure?** Our [call center SIP engineering](/services/call-center-sip-usa) team builds dialing platforms with the compliance gate in the call path.
`
  },
  {
    id: '102',
    title: 'OpenSIPS vs Kamailio: Which SIP Server Should You Choose?',
    excerpt: 'OpenSIPS and Kamailio share a common origin and solve similar problems. This comparison covers architecture, scripting, performance, modules, community, and a practical way to decide between them.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 20, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'opensips-vs-kamailio',
    image: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'OpenSIPS vs Kamailio: Which SIP Server Should You Choose?',
    seoDescription: 'OpenSIPS and Kamailio share a common origin and solve similar problems.',
    content: `
**OpenSIPS and Kamailio are both high-performance open-source SIP servers that descend from the same original project (SER/OpenSER), and for most workloads either will do the job.** The decision usually comes down to team familiarity, specific modules, and the ecosystem around each.

## What They Have in Common

* Stateful and stateless SIP proxying, registrar, and load balancing
* Thousands of calls per second on modest hardware when configured well
* Flexible routing scripts, with extensive module libraries
* TLS, WebSocket, and IPv6 support
* Active communities and commercial support providers

Both sit comfortably at the SIP edge or core of a platform (see [session border controller architecture](/blog/session-border-controller-architecture)).

## Where They Differ

| Area | Kamailio | OpenSIPS |
| --- | --- | --- |
| Scripting | Native routing language, plus KEMI for Lua, Python, JavaScript | Native routing language, with strong scripting-extension features |
| Config style | Large module ecosystem, many ways to do one thing | Strong focus on integrated features such as dialog and billing helpers |
| Load balancing | \`dispatcher\`, \`lcr\`, \`drouting\` | \`load_balancer\`, \`dispatcher\`, \`drouting\` |
| Call control extras | Used widely as a pure SIP router | Offers modules for call control with resource tracking |
| Control interfaces | RPC (JSON-RPC, XMLRPC), \`kamcmd\` | Management Interface (MI) over several transports |
| Ecosystem | Large installed base, many tutorials | Strong in carrier and platform deployments, active summit community |

Treat this table as a starting map. Module lists change between releases, so check the current documentation for any feature you depend on.

## Performance

Both are fast enough that your database, network, and routing logic typically become the bottleneck before the SIP engine does. Benchmark your own scenario rather than relying on published figures (see [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial)).

## How to Decide

1. **Team skills:** the best choice is usually the one your engineers already know.
2. **Required features:** list your must-haves such as registration scale, dynamic routing, and WebSocket for WebRTC, and verify module support.
3. **Hiring and community:** check availability of engineers and support in your region.
4. **Commercial support:** both have vendors, so compare terms if you need an SLA.
5. **Prototype both:** build the same simple routing flow (dispatch to two FreeSWITCH nodes) and compare effort and operability.

## Typical Architectures

A common pattern puts a SIP server in front of media servers: Kamailio or OpenSIPS handles registration, routing, and failover, while FreeSWITCH or Asterisk handles features and media (see [FreeSWITCH horizontal scaling with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio) and [Kamailio dispatcher configuration](/blog/kamailio-dispatcher-load-balancing-config)). For media relay, RTPengine is a common companion (see [open-source SBC with Kamailio and RTPengine](/blog/open-source-sbc-kamailio-rtpengine)).

## Our Bias, Stated Plainly

We build most edge and routing layers on Kamailio because of our team's depth with it. That is a familiarity argument, not a claim that OpenSIPS is inferior. Choose on evidence from your own prototype.

## Score a Prototype Instead of Arguing

Build the same small scenario on both, a registrar that forwards calls to two media servers, and score each item from one to five:

| Task | What to note |
| --- | --- |
| Install from packages | Time to a running service |
| Add user authentication from a database | How much was copied from documentation |
| Dispatch with health checks | Behaviour when one server stops |
| WebSocket clients | Module support and certificate handling |
| Trace a failed call | Clarity of logs |
| Upgrade one minor version | What broke |

The winner for your team is usually obvious by the fourth row.

## Moving From One to the Other

The common ancestry is visible in the syntax, but configurations are not portable. Module names, parameters, function signatures and database schemas have diverged for many years. Treat a switch as a rewrite: document what the current script does, write test calls that prove each behaviour, then build the new configuration against those tests and run both side by side before moving traffic.

## Questions to Settle Before Either

- How many registrations and calls per second do you expect at peak?
- Who will be on call when the proxy misbehaves?
- Do you need a web interface for non-engineers?
- What is your plan for high availability and shared state?

These answers shape the design far more than the choice of project.

## Licensing and Long-Term Care

Both projects are open source under the GPL, with no per-call or per-channel fee. The real cost is keeping someone able to maintain the configuration. Keep the script in version control, comment why each unusual rule exists, and upgrade on a schedule, because skipping several major versions turns a routine change into a project.

---

**Choosing a SIP routing layer?** Our [Kamailio load balancing](/services/kamailio-load-balancing) team designs and builds production SIP edges and can advise on the right fit.
`
  },
  {
    id: '104',
    title: 'FreeSWITCH Event Socket (ESL) Guide: Inbound vs Outbound Mode',
    excerpt: 'The Event Socket Library lets external programs control FreeSWITCH calls in real time. Learn inbound and outbound modes, common commands and events, and design patterns for reliable call-control applications.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 22, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'freeswitch-event-socket-esl-guide',
    image: 'https://images.unsplash.com/photo-1743090661056-e51700546169?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'FreeSWITCH ESL Guide: Event Socket Inbound vs Outbound',
    seoDescription: 'Control FreeSWITCH calls with the Event Socket Library (ESL): inbound vs outbound mode, common commands, useful events and patterns that hold up.',
    content: `
**The Event Socket Library (ESL) lets your own application connect to FreeSWITCH over TCP to receive call events and issue commands, which is how most custom call-control logic is built.** It turns FreeSWITCH into a programmable media engine controlled from Python, Node.js, Go, or any language that can speak the protocol.

## Two Modes

**Inbound mode.** Your application connects to FreeSWITCH (default port 8021, with a password). You subscribe to events and send API or \`sendmsg\` commands, typically for *originating* calls and *monitoring* everything on the system. Good for dialers, dashboards, and click-to-call.

**Outbound mode.** The dial plan uses the \`socket\` application to connect *to your server* for a specific call. Your application then controls that one channel from start to finish. Good for IVRs, per-call logic, and AI voice agent bridges.

| | Inbound | Outbound |
| --- | --- | --- |
| Connection | App connects to FreeSWITCH | FreeSWITCH connects to app for each call |
| Scope | System-wide events and commands | One call at a time |
| Typical use | Originate calls, monitor events | IVR flow, per-call application |
| Scaling | One long-lived connection per node | One connection per active call |

## Common Commands

* \`originate\` to create a call
* \`uuid_bridge\`, \`uuid_transfer\`, \`uuid_kill\` to manipulate existing channels
* \`playback\`, \`record\`, \`say\`, \`play_and_get_digits\` through dial plan applications
* \`event plain ALL\` or specific events to subscribe to

## Useful Events

\`CHANNEL_CREATE\`, \`CHANNEL_ANSWER\`, \`CHANNEL_HANGUP_COMPLETE\` (with variables that feed CDRs, see [CDR explained](/blog/call-detail-records-cdr-explained)), \`DTMF\`, \`CUSTOM sofia::register\` for registration tracking, and \`HEARTBEAT\` for node health.

## Design Patterns That Hold Up

1. **Never block the event loop.** Do database and HTTP work asynchronously or on workers.
2. **Reconnect automatically** and resubscribe. Connections will drop.
3. **Handle every channel's full lifecycle,** including unexpected hangups mid-operation.
4. **Correlate with a UUID or custom variable** so logs, CDRs, and signaling traces tell one story.
5. **Limit blast radius.** One bad call handler must not crash the node's controller.
6. **Secure port 8021.** Bind to localhost or a private network, with a strong password (see [FreeSWITCH hardening](/blog/freeswitch-fail2ban-firewall-hardening)).

## Where It Fits

* Dialers: originate through ESL with pacing (see [Auto Dialer Types, Compliance, and How to Build One](/blog/auto-dialer-types-compliance-build))
* Contact centers and queues (see [mod_callcenter](/blog/mod-callcenter-freeswitch-queues))
* AI voice agents: stream audio out and drive the call from a bot (see [AI voice agent development](/services/ai-voice-agents-usa))
* Provisioning and dynamic configuration driven by your own database

## Choosing ESL vs Scripts

Embedded scripts (Lua) avoid network hops and suit simple, high-volume logic. ESL suits complex applications with their own state, deployment, and language preferences.

## What a Session Looks Like on the Wire

ESL is a plain text protocol, so you can learn it with nothing more than a terminal connected to port 8021 on the server itself. Every command ends with a blank line.

\`\`\`
Content-Type: auth/request

auth YourStrongPassword

Content-Type: command/reply
Reply-Text: +OK accepted

event plain CHANNEL_ANSWER CHANNEL_HANGUP_COMPLETE BACKGROUND_JOB

bgapi originate user/1000 &echo
\`\`\`

\`api\` runs a command and holds the connection until it finishes. \`bgapi\` returns a \`Job-UUID\` immediately and delivers the result later in a \`BACKGROUND_JOB\` event. Use \`bgapi\` for anything that can take time, above all \`originate\`, which does not return until the far end answers or fails.

## Driving One Call in Outbound Mode

The dialplan hands a call to your program like this:

\`\`\`xml
<action application="socket" data="127.0.0.1:8084 async full"/>
\`\`\`

FreeSWITCH connects to your server. You send \`connect\` to receive the channel data, \`myevents\` to limit events to this call, and \`linger\` so the socket stays open long enough to read the hangup event. Applications are then run with \`sendmsg\`:

\`\`\`
sendmsg
call-command: execute
execute-app-name: playback
execute-app-arg: /sounds/welcome.wav
event-lock: true
\`\`\`

\`event-lock: true\` makes queued applications run one after another instead of overlapping. Wait for \`CHANNEL_EXECUTE_COMPLETE\` before deciding the next step.

## Mistakes That Show Up in Production

- Treating the reply to \`execute\` as completion. It only confirms the command was accepted.
- Reading the socket with a fixed buffer size. Use the \`Content-Length\` header to read each body completely.
- Subscribing to \`ALL\` on a busy node and then falling behind.
- Leaving \`listen-ip\` open to the network with the default password. Restrict it in \`event_socket.conf.xml\`.

## Filtering Events to What You Need

A busy switch produces a very large event stream. Subscribe to named events, and narrow further with filters:

\`\`\`
filter Event-Name CHANNEL_ANSWER
filter variable_campaign renewals
\`\`\`

Filters are inclusive: once any is set, only events matching at least one are delivered. Set your own channel variable on calls you originate, then filter on it so each service receives only its own traffic. For working client code, see [FreeSWITCH ESL with Python](/blog/freeswitch-esl-python-examples).

---

**Need custom call-control applications on FreeSWITCH?** Our [FreeSWITCH development](/services/freeswitch-development) team builds ESL-based services for IVR, dialing, and voice AI.
`
  },
  {
    id: '105',
    title: 'Kamailio Dispatcher Module: Load Balancing Configuration That Survives Failures',
    excerpt: 'A practical guide to Kamailio\'s dispatcher module: destination sets, algorithms, health probing, failover, and configuration patterns for balancing traffic across FreeSWITCH or Asterisk nodes.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 23, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'kamailio-dispatcher-load-balancing-config',
    image: 'https://images.unsplash.com/photo-1684695749267-233af13276d0?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Kamailio Dispatcher Module | Controva',
    seoDescription: "A practical guide to Kamailio's dispatcher module: destination sets, algorithms, health probing, failover…",
    content: `
**Kamailio's \`dispatcher\` module distributes SIP requests across a set of destinations using a chosen algorithm, monitors their health with probes, and fails over automatically.** It is the workhorse behind most Kamailio-in-front-of-FreeSWITCH architectures.

## Core Concepts

* **Destination set:** a numbered group of backend addresses, for example set 1 with several FreeSWITCH nodes
* **Algorithm:** how a destination is picked from the set
* **Probing:** periodic SIP OPTIONS to detect when a destination is down
* **Failover:** selecting the next destination if one fails to answer

## Common Algorithms

| Algorithm | Behavior | Use when |
| --- | --- | --- |
| Hash over Call-ID | Same call always maps to same node | Stateless distribution with call affinity |
| Round robin | Rotate evenly | Equal, stateless backends |
| Weighted round robin | Proportion by weight | Mixed-capacity nodes |
| Hash over From/To/Request-URI | Affinity per user or number | Keep a user's traffic on one node |
| Priority | Always the first available | Active/standby |
| Load-based (relative weight and call counts) | Considers current load | Uneven call durations |

Numbering and exact options differ by version, so confirm against the module documentation for your release.

## Minimal Configuration Sketch

\`\`\`
loadmodule "dispatcher.so"
modparam("dispatcher", "list_file", "/etc/kamailio/dispatcher.list")
modparam("dispatcher", "flags", 2)
modparam("dispatcher", "ds_ping_interval", 10)
modparam("dispatcher", "ds_probing_mode", 1)
modparam("dispatcher", "ds_ping_from", "sip:probe@lb.example.com")

# routing logic
route[DISPATCH] {
    if (!ds_select_dst("1", "4")) {      # set 1, round robin
        send_reply("503", "No destination available");
        exit;
    }
    t_on_failure("LB_FAILURE");
    route(RELAY);
}

failure_route[LB_FAILURE] {
    if (t_is_canceled()) exit;
    if (t_check_status("500|503|408") && ds_next_dst()) {
        t_relay();
    }
}
\`\`\`

\`/etc/kamailio/dispatcher.list\` lists entries such as \`1 sip:10.0.0.11:5060 0 10\` (set, address, flags, priority/weight). Use a database table for dynamic changes.

## Health Checking and Failover

* Probe with OPTIONS so that failed nodes are removed from rotation automatically
* In \`failure_route\`, retry only on errors that make sense (408, 5xx). Do not retry a 486 Busy or 603 Decline.
* Cap the number of retries to avoid loops (see [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting))

## Operational Tips

1. **Drain before maintenance:** set a node to inactive so existing calls finish and no new ones arrive.
2. **Manage via RPC or database,** not config edits and restarts (\`kamcmd dispatcher.set_state\`).
3. **Keep in-dialog requests on the right node** with Record-Route and loose routing.
4. **Persist state** across Kamailio restarts where required.
5. **Run Kamailio itself redundantly** with a floating IP or anycast, so the balancer is not the single point of failure.

## Related Reading

Why this pattern scales is explained in [FreeSWITCH horizontal scaling with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio). For comparing Kamailio with the alternative, see [OpenSIPS vs Kamailio](/blog/opensips-vs-kamailio), and for registration load see [SIP registration explained](/blog/sip-registration-authentication-explained).

## Check That It Works

\`\`\`bash
kamcmd dispatcher.list
\`\`\`

Each destination shows a two letter flag. The first letter is the state, with \`A\` for active, \`I\` for inactive and \`D\` for disabled. The second shows probing, with \`P\` for probing and \`X\` for not probing. A healthy probed node reads \`AP\`.

To take a node out for maintenance and bring it back:

\`\`\`bash
kamcmd dispatcher.set_state dp 1 sip:10.0.0.11:5060
kamcmd dispatcher.set_state ap 1 sip:10.0.0.11:5060
\`\`\`

## Avoid Flapping

A single lost OPTIONS reply should not remove a healthy server. \`ds_probing_threshold\` sets how many failures mark a destination inactive, and \`ds_inactive_threshold\` sets how many successes bring it back.

## Rehearse the Failure

Do this before you rely on it. Place a long call, stop the media service on one node and watch what happens: new calls should go elsewhere within your probe interval, while calls already on the failed node will drop, because the dispatcher balances signaling and does not move live media. Then restart the node and confirm it returns to \`AP\` and takes traffic again. Write down how long each step took. That is your real recovery time.

## Keeping a Call on One Node

The balancer chooses a node only for the first request. Later requests in the same call, such as a re-INVITE or BYE, must follow the route already set up. That is what \`record_route()\` on the initial request and loose routing on in-dialog requests provide. If hold or transfer fails only when more than one node is active, check this before anything else: in-dialog requests are probably being dispatched again as though they were new calls.

## Adding a Node Without a Restart

Add the line to the list file or database, then reload:

\`\`\`bash
kamcmd dispatcher.reload
\`\`\`

Confirm the new destination appears as active before expecting traffic. Remember that hash based algorithms move some users to different nodes when the set changes, which matters if the node holds state for them.

## Log the Choice

Log the selected destination for each new call with its Call-ID. When one server starts failing calls, that single line lets you confirm which calls went to it without searching every node.

---

**Need a load balancer you can trust at 3 a.m.?** Our [Kamailio load balancing](/services/kamailio-load-balancing) team designs, builds, and operates highly available SIP edges.
`
  },
  {
    id: '106',
    title: 'How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP',
    excerpt: 'coturn is the standard open-source STUN and TURN server. This guide covers installation, a working configuration, time-limited credentials with code, firewall ports, testing, and how to troubleshoot calls that will not connect.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 24, 2026',
    updated: 'Dec 16, 2026',
    readTime: '6 min read',
    slug: 'coturn-stun-turn-server-setup',
    image: 'https://images.unsplash.com/photo-1546124404-9e7e3cac2ec1?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'coturn Setup: Install and Configure a TURN Server | Controva',
    seoDescription: 'Step-by-step coturn setup for WebRTC and VoIP: install, turnserver.conf, time-limited credentials, firewall ports, TLS on 443, testing and troubleshooting.',
    content: `**A STUN server tells a client its public address, and a TURN server relays media when a direct path is impossible. coturn implements both, and it is what most WebRTC deployments run.** If users on corporate networks or mobile data cannot connect, a correctly configured TURN server is usually the fix.

coturn is a free, open-source server that implements STUN and TURN (RFC 8489 and RFC 8656) and supports UDP, TCP, TLS and DTLS transports. This guide takes you from installation to a tested setup.

## STUN vs TURN in one minute

* **STUN** answers "what address do you see me as?" It is cheap and carries no media.
* **TURN** allocates a relay address on the server and forwards media through it. It works through strict NAT and firewalls but uses your bandwidth.

ICE tries direct paths first, then STUN-derived ones, and falls back to TURN. The full process is in NAT traversal with STUN, TURN, and ICE.

### Do you need your own TURN server?

Public STUN servers exist and are fine for development. TURN is different: a relay uses real bandwidth, so there is no free public service you should depend on in production. If a meaningful share of your users sit behind symmetric NAT, corporate firewalls, or mobile carrier networks, you need TURN. For a production WebRTC or SIP-over-WebRTC product, plan on running your own, or paying a hosted TURN provider.

## What you need before you start

* A Linux server with a **public IP address** and a DNS name such as \`turn.example.com\`
* A TLS certificate for that name (Let's Encrypt works well)
* Firewall access to the ports listed below
* A way for your application to generate short-lived credentials

## Installation

On Debian and Ubuntu:

\`\`\`bash
sudo apt update
sudo apt install coturn
\`\`\`

Enable the service. On many Debian and Ubuntu releases the package ships disabled until you set \`TURNSERVER_ENABLED=1\` in \`/etc/default/coturn\`; check your release's notes. Then start it with \`sudo systemctl enable --now coturn\`.

## Core configuration

Edit \`/etc/turnserver.conf\`:

\`\`\`ini
listening-port=3478
tls-listening-port=5349
listening-ip=0.0.0.0
external-ip=203.0.113.10        # public IP (use PUBLIC/PRIVATE if behind NAT)
realm=turn.example.com
fingerprint
lt-cred-mech                      # long-term credentials
use-auth-secret
static-auth-secret=CHANGE_THIS_LONG_RANDOM_SECRET
min-port=49152
max-port=65535
cert=/etc/letsencrypt/live/turn.example.com/fullchain.pem
pkey=/etc/letsencrypt/live/turn.example.com/privkey.pem
no-multicast-peers
no-cli
\`\`\`

What the main options do:

| Option | Purpose |
|---|---|
| \`external-ip\` | The address clients should send media to. Behind NAT, use \`PUBLIC/PRIVATE\` so coturn knows both |
| \`realm\` | The authentication realm, normally your TURN hostname |
| \`use-auth-secret\` and \`static-auth-secret\` | Enable time-limited credentials derived from a shared secret |
| \`min-port\`, \`max-port\` | The UDP range used for relay allocations |
| \`cert\`, \`pkey\` | Certificate and key for TLS. The coturn user must be able to read them |
| \`no-cli\` | Disables the local admin interface |

Use a real, long random secret. Renew the certificate automatically and reload coturn when it changes.

## Time-limited credentials

With \`use-auth-secret\`, your application generates short-lived usernames and passwords for each session. The username is an expiry timestamp, optionally followed by a user ID. The password is an HMAC of that username with the shared secret. This avoids shipping a permanent password in client code.

A Node.js example:

\`\`\`js
const crypto = require('crypto');

function turnCredentials(userId, secret, ttlSeconds = 3600) {
  const expiry = Math.floor(Date.now() / 1000) + ttlSeconds;
  const username = \`\${expiry}:\${userId}\`;
  const password = crypto.createHmac('sha1', secret).update(username).digest('base64');
  return { username, password };
}
\`\`\`

Your backend returns these to the browser, which passes them to the WebRTC connection:

\`\`\`js
const pc = new RTCPeerConnection({
  iceServers: [{
    urls: [
      'stun:turn.example.com:3478',
      'turn:turn.example.com:3478?transport=udp',
      'turns:turn.example.com:5349?transport=tcp'
    ],
    username,
    credential: password
  }]
});
\`\`\`

Because the credentials include an expiry time, the **clocks on your app server and the TURN server must be close**. A skewed clock is a common cause of \`401 Unauthorized\`.

## Firewall ports

| Port | Protocol | Purpose |
| --- | --- | --- |
| 3478 | UDP and TCP | STUN/TURN |
| 5349 | TCP (TLS) | TURN over TLS, which passes the strictest firewalls |
| 443 (optional) | TCP | TURN over TLS on the HTTPS port for restrictive networks |
| 49152 to 65535 | UDP | Relay allocations |

Some corporate networks allow only web traffic. Running TURN over TLS on port 443 lets those users connect, though it needs its own IP address or a proxy that can share the port with your web server.

## Security hardening

* Deny relaying to private and loopback ranges (\`denied-peer-ip\` entries) so TURN cannot be abused to reach your internal network
* Set \`user-quota\` and \`total-quota\` to limit abuse
* Do not run an open relay. Always require authentication.
* Keep coturn updated and monitor bandwidth use (see [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention))

## Testing

1. Use a trickle ICE test page, such as the WebRTC samples page linked below, to confirm that **relay** candidates appear.
2. From a restrictive network, force relay-only ICE policy in a test client and place a call.
3. Check coturn logs for allocation and traffic.
4. Confirm that expired credentials are rejected.
5. coturn ships with a test client, \`turnutils_uclient\`, that can exercise the server from the command line.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| No \`relay\` candidates appear | Wrong credentials, wrong URL, or ports blocked |
| \`401 Unauthorized\` | Realm or secret mismatch, expired credentials, or clock skew |
| Works on office Wi-Fi but fails on mobile data | UDP blocked: add the TURN-over-TLS (\`turns:\`) URL |
| Calls connect but have no audio | Relay port range not open, or \`external-ip\` is wrong behind NAT |
| TLS fails to start | The coturn user cannot read the certificate files |
| Allocations fail under load | Quota limits reached or not enough relay ports |

## Capacity planning

Each relayed call consumes bandwidth in both directions. Estimate relay share conservatively. Many deployments relay only a minority of calls, but the percentage is highly variable by user population. Place servers near users to limit latency (see [VoIP latency](/blog/voip-latency-causes-and-fixes)), and monitor outbound bandwidth, which is usually the first limit you hit.

## Frequently asked questions

### Is coturn free?
Yes. coturn is open-source software. You pay for the server and its bandwidth.

### What is the difference between STUN and TURN?
STUN only helps a client discover its public address. TURN relays the media itself, which works in cases STUN cannot but costs bandwidth.

### Which ports does coturn use?
3478 for STUN and TURN, 5349 for TURN over TLS, and a UDP range for relays, 49152 to 65535 by default in this guide.

### Can I use coturn for SIP and VoIP, not just WebRTC?
Yes. Any ICE-capable client can use it, including SIP softphones that support ICE.

### Do I need more than one TURN server?
For global audiences, yes. Placing servers near users lowers latency, and a second server provides redundancy.

## References

* [coturn on GitHub](https://github.com/coturn/coturn)
* [RFC 8656: Traversal Using Relays around NAT (TURN)](https://datatracker.ietf.org/doc/html/rfc8656)
* [RFC 8489: Session Traversal Utilities for NAT (STUN)](https://datatracker.ietf.org/doc/html/rfc8489)
* [RFC 8445: Interactive Connectivity Establishment (ICE)](https://datatracker.ietf.org/doc/html/rfc8445)
* [WebRTC samples: Trickle ICE test](https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/)

---

**Need reliable WebRTC connectivity in the real world?** Our [WebRTC development](/services/webrtc-development-usa) team builds and operates TURN infrastructure, signaling, and SIP bridges, and you can [hire WebRTC developers](/services/hire-webrtc-developers) for a defined project.
`
  },
  {
    id: '107',
    title: 'WebRTC to SIP Gateway Architecture: Bridging Browsers and Phone Networks',
    excerpt: 'How to connect browser-based WebRTC clients to SIP infrastructure: the gateway\'s job, component options, codec and encryption translation, and the design choices that decide quality and scale.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 25, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'webrtc-to-sip-gateway-architecture',
    image: 'https://images.unsplash.com/photo-1507333199169-84fd735371fb?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'WebRTC to SIP Gateway Architecture | Controva',
    seoDescription: "How to connect browser-based WebRTC clients to SIP infrastructure: the gateway's job, component options, codec and encryption translation…",
    content: `
**A WebRTC-to-SIP gateway lets a browser or mobile app place and receive calls on a SIP/PSTN network by translating signaling and media between the two worlds.** Browsers speak WebRTC; carriers and PBXs speak SIP over UDP/TCP with plain RTP. Something has to sit in the middle.

## Why a Gateway Is Required

| Aspect | WebRTC | Traditional SIP |
| --- | --- | --- |
| Signaling | Not specified; commonly SIP over WebSocket or custom JSON | SIP over UDP/TCP/TLS |
| Media encryption | Mandatory (DTLS-SRTP) | Optional (RTP or SRTP) |
| Connectivity | ICE with STUN/TURN | Public addressing or SBC |
| Preferred codec | Opus (G.711 also supported) | G.711, G.729, others |

For the underlying comparison, see WebRTC vs SIP.

## What the Gateway Does

1. **Signaling translation:** WebSocket SIP or custom messages to standard SIP
2. **ICE handling:** terminates ICE and DTLS from the browser
3. **Media translation:** DTLS-SRTP to RTP/SRTP, and Opus to G.711 where needed
4. **NAT traversal:** a public, reachable media address
5. **Policy and security:** authentication, rate limits, fraud controls

## Common Architectures

**Option A: Kamailio + RTPengine.** Kamailio accepts SIP over WebSocket (the \`websocket\` module), applies routing and authentication, and instructs RTPengine to convert WebRTC media to plain RTP. Excellent for scale and control (see [open-source SBC with Kamailio and RTPengine](/blog/open-source-sbc-kamailio-rtpengine)).

**Option B: FreeSWITCH as the WebRTC endpoint.** FreeSWITCH supports WebRTC via \`mod_verto\` or SIP over WebSocket, with media handled in-process. Simpler with fewer parts, and it concentrates signaling and media load on one tier.

**Option C: Media-server platforms.** SFU-based systems such as LiveKit can bridge to SIP for conferencing and AI-agent use cases (see [Pipecat vs LiveKit Agents](/blog/pipecat-vs-livekit-agents-voice-ai-framework)).

## Design Decisions

* **Where does transcoding happen?** Opus-to-G.711 costs CPU. Place it on scalable media nodes and track utilization (see [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai)).
* **Where does TURN live?** Co-locate with the gateway region (see [coturn setup](/blog/coturn-stun-turn-server-setup)).
* **How are users authenticated?** Issue short-lived tokens from your app rather than static SIP credentials in JavaScript.
* **How do you scale?** Scale signaling and media separately, and use region-aware routing for latency.
* **What about recording and AI?** Fork media at the gateway to recorders or voice agents with consent controls.

## Client Side

Browsers use libraries such as JsSIP or SIP.js for SIP over WebSocket (see [JsSIP and SIP.js softphone guide](/blog/jssip-sipjs-webrtc-softphone)), or direct WebRTC APIs with your own signaling.

## Test Plan

1. Browser to browser, then browser to PSTN, both directions
2. Behind strict NAT and on mobile networks, forcing TURN
3. DTMF, hold, transfer, and mute
4. Reconnect after network change
5. Load, with a realistic proportion of transcoded calls

## A Kamailio and RTPengine Sketch

Kamailio upgrades the browser's HTTP connection to a WebSocket:

\`\`\`
event_route[xhttp:request] {
    if ($hdr(Upgrade) =~ "websocket" && $rm == "GET") {
        if (ws_handle_handshake()) exit;
    }
    xhttp_reply("404", "Not Found", "", "");
}
\`\`\`

RTPengine is then told which kind of media each side needs:

\`\`\`
# call from the browser toward the SIP network
rtpengine_manage("RTP/AVP ICE=remove rtcp-mux-demux replace-origin replace-session-connection");

# call from the SIP network toward the browser
rtpengine_manage("UDP/TLS/RTP/SAVPF ICE=force replace-origin replace-session-connection");
\`\`\`

Browser contacts are not real network addresses, so use \`add_contact_alias()\` or registrar path handling to make sure later requests travel back down the same WebSocket.

## Symptoms and Where to Look

| Symptom | Likely cause |
| --- | --- |
| \`488 Not Acceptable Here\` | Media profile was not converted, or no common codec |
| Call drops about 30 seconds after answer | ACK is not reaching the browser over its WebSocket |
| No audio in either direction | ICE failed, or UDP ports on the relay are blocked |
| Audio one way | Relay advertising a private address |
| Works in the office, fails on mobile | No TURN server, or TURN credentials expired |

## Keys to Press During Testing

Send DTMF from the browser and confirm the far end receives it as telephone events, not just as sound. Then repeat after a hold and resume, which is where renegotiation bugs tend to appear.

## Sizing the Gateway

Browser calls cost more to carry than plain SIP calls, because each one needs encryption and decryption, and often transcoding between Opus and G.711. Plan capacity from a load test with the real mix of browser and phone calls. Where both ends support the same codec, avoid transcoding; it is usually the largest single consumer of CPU. Keep signaling and media on separate servers once volume grows, so a busy media node cannot delay call setup for everyone.

---

**Adding calling to a web or mobile product?** Our [WebRTC development](/services/webrtc-development-usa) team builds gateways and client experiences that connect cleanly to SIP infrastructure.
`
  },
  {
    id: '108',
    title: 'JsSIP vs SIP.js: Building a Browser Softphone with WebRTC',
    excerpt: 'JsSIP and SIP.js are the two main JavaScript SIP libraries for browser calling. Compare them, see what a softphone needs beyond the library, and learn the pitfalls of audio devices, reconnection, and security.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Oct 26, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'jssip-sipjs-webrtc-softphone',
    image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'JsSIP vs SIP.js: Building a Browser Softphone with WebRTC',
    seoDescription: 'JsSIP and SIP.js are the two main JavaScript SIP libraries for browser calling. Compare them, see what a softphone needs beyond the library…',
    content: `
**JsSIP and SIP.js are JavaScript libraries that implement SIP over WebSocket in the browser, letting you build a softphone that registers to a SIP server and places calls using WebRTC.** Both are mature and workable. The larger effort is everything around the library.

## What You Need on the Server Side

A SIP server that accepts **SIP over secure WebSocket (WSS)** and handles WebRTC media: Kamailio with RTPengine, FreeSWITCH, or Asterisk. See [WebRTC to SIP gateway architecture](/blog/webrtc-to-sip-gateway-architecture). You also need TURN for difficult networks (see [coturn setup](/blog/coturn-stun-turn-server-setup)).

## JsSIP vs SIP.js at a Glance

| Consideration | JsSIP | SIP.js |
| --- | --- | --- |
| Focus | Lightweight SIP user agent | Higher-level API with session abstractions |
| Learning curve | Direct, event-based, close to the protocol | Friendlier abstractions for common tasks |
| Maintenance and activity | Check recent release activity and issues before committing | Check recent release activity and issues before committing |
| Fit | Developers comfortable with SIP | Teams wanting faster initial development |

Library maintenance status changes over time, so review each project's repository, release history, and open issues on the day you decide. Whichever you choose, wrap it behind your own thin interface so that you can swap it later.

## Softphone Features Beyond Calling

* **Device management:** microphone and speaker selection, permission prompts, and handling device unplug
* **Call controls:** mute, hold, transfer (attended and blind), DTMF
* **Multiple calls:** call waiting and swapping
* **Presence of network quality:** show warnings when packet loss rises (see [VoIP quality testing](/blog/voip-quality-testing-mos-jitter-packet-loss))
* **Ringing and notifications** when the tab is in the background

## Pitfalls

1. **Autoplay and permission policies** require a user gesture before audio plays in many browsers.
2. **Reconnection:** WebSocket drops on network changes. Re-register and recover calls where possible.
3. **Credentials in JavaScript:** do not ship permanent SIP passwords to the browser. Issue short-lived credentials from your backend.
4. **Codec negotiation:** prefer Opus for browser legs with transcoding at the gateway (see [Opus vs G.711](/blog/opus-vs-g711-codec-voice-ai)).
5. **Echo and noise:** enable browser echo cancellation and noise suppression, and test on speakers and headsets.
6. **Mobile browsers:** background tabs throttle JavaScript, so inbound calls may need push notifications or a native wrapper.

## Security Notes

Use WSS only, validate origins on the server, and rate-limit registration attempts (see [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention)). Treat the browser as untrusted and enforce spend and destination rules in your backend (see [toll fraud prevention](/blog/voip-toll-fraud-prevention)).

## When to Skip SIP Entirely

If your product only connects users to each other inside your app, direct WebRTC with your own signaling can be simpler. SIP makes sense when you need the PSTN, a PBX, or existing carrier integrations. See [what SIP is](/blog/what-is-sip-protocol-how-it-works) for the trade-offs.

## A Minimal Registration With JsSIP

\`\`\`javascript
const socket = new JsSIP.WebSocketInterface("wss://sip.example.com:7443");
const ua = new JsSIP.UA({
  sockets: [socket],
  uri: "sip:1001@sip.example.com",
  password: temporaryPassword   // issued by your backend, short lived
});

ua.on("registered", () => showStatus("Ready"));
ua.on("registrationFailed", (e) => showStatus("Failed: " + e.cause));
ua.start();

// place an audio call
ua.call("sip:1002@sip.example.com", {
  mediaConstraints: { audio: true, video: false }
});
\`\`\`

You also need to attach the remote audio track to an audio element when the session provides it, and handle incoming sessions through the \`newRTCSession\` event.

## States the Interface Must Show

Users need to see whether they are registered, whether a call is ringing, connected or on hold, whether they are muted and whether the network is struggling. Most support tickets for browser phones come from silent failures: the microphone is blocked, the registration lapsed or the laptop switched networks. Make each of those visible with a plain message and a retry button.

## Before Rolling Out

Test on the browsers your users have, with Bluetooth headsets, after the computer sleeps and wakes, and with the tab in the background for an hour. Then confirm a call still rings.

## Call Controls in JsSIP

Once you have the session object, the common controls are single calls:

\`\`\`javascript
session.hold();                // pause the call
session.unhold();
session.mute({ audio: true }); // stop sending your microphone
session.unmute({ audio: true });
session.sendDTMF("1");         // key press for a phone menu
session.refer("sip:1003@sip.example.com"); // blind transfer
session.terminate();           // hang up
\`\`\`

Update the interface from the session's events, not from the button press, so the screen reflects what actually happened. A transfer in particular can be refused, and the user needs to know the caller is still with them.

## Keep Your Backend in Charge

The browser can be modified by anyone using it. Do not rely on it to hide premium destinations or enforce who may call whom. Put those rules on the SIP server, keep temporary credentials short lived and revoke them when a user signs out.

---

**Embedding voice calling in your web app?** Our [WebRTC development](/services/webrtc-development-usa) team builds production softphones and the signaling and media backends behind them.
`
  },
  {
    id: '114',
    title: 'OpenAI Realtime API and Telephony: Connecting Speech-to-Speech Models to Phone Calls',
    excerpt: 'Realtime speech-to-speech models promise lower latency for phone agents. Learn how they connect to SIP and PSTN calls, the audio and architecture considerations, and the trade-offs against a classic three-stage pipeline.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Nov 01, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'openai-realtime-api-sip-telephony',
    image: 'https://images.unsplash.com/photo-1744868562210-fffb7fa882d9?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'OpenAI Realtime API and Telephony | Controva',
    seoDescription: 'Realtime speech-to-speech models promise lower latency for phone agents.',
    content: `
**A realtime speech-to-speech API takes streaming audio in and returns streaming audio out from a single model session, instead of chaining separate recognition, language, and synthesis stages. To use it for phone calls you must bridge telephony audio into that session and back.** The connection, not the model, is where most production issues appear.

## Two Architectural Styles

**Classic pipeline:** speech-to-text, then a language model, then text-to-speech. Each stage can be swapped independently, and you can inspect text between stages (see [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes)).

**Speech-to-speech:** one model hears audio and speaks audio. It can reduce latency and keep tone and prosody, but you control less of the intermediate steps.

| | Pipeline | Speech-to-speech |
| --- | --- | --- |
| Latency | Sum of stages; optimizable | Often lower by design |
| Control of voice and pronunciation | High, choose any TTS | Limited to model's voices |
| Debugging | Easy to inspect transcripts at each stage | Harder to see inside |
| Provider flexibility | Swap each component | Tied to model provider |
| Tool use | Mature patterns | Supported, check specifics |
| Cost | Sum of component prices | Single usage price; compare on your traffic |

## Connecting Telephony

Phone audio arrives as 8 kHz G.711 (mu-law or A-law). Model sessions usually expect specific sample rates and encodings. Typical designs:

1. **Media server + WebSocket bridge.** FreeSWITCH or a SIP service forks the call audio over WebSocket to your app, which relays it to the model session and plays the response back (see [FreeSWITCH Event Socket guide](/blog/freeswitch-event-socket-esl-guide)).
2. **WebRTC/SFU bridge.** A SIP-to-WebRTC layer joins the call to a room where your agent participates (see [Pipecat vs LiveKit Agents](/blog/pipecat-vs-livekit-agents-voice-ai-framework)).
3. **Direct SIP support.** Some model providers offer SIP endpoints for incoming calls. Check current documentation for availability, supported features, and constraints before relying on it.

## Audio Details That Cause Bugs

* **Resampling** between 8 kHz telephony and model rates, with clean filters
* **Codec conversion** (mu-law to linear PCM) done correctly (see [Opus vs G.711](/blog/opus-vs-g711-codec-voice-ai))
* **Chunk size and buffering:** small, steady frames keep latency low
* **Echo and feedback:** make sure the agent does not hear its own voice (see [barge-in detection](/blog/barge-in-detection-voice-ai-agents))
* **Voice activity detection:** server-side vs your own, and how interruption is handled

## Reliability and Operations

* Reconnect and recover when a model session drops mid-call
* Set timeouts and a fallback path (transfer to a human or take a message)
* Track latency percentiles and cost per call from the first day
* Handle concurrency limits and rate limits on the provider side
* Record consent and disclosures where required (see [AI outbound calling and compliance](/blog/ai-outbound-calling-architecture-compliance))

## When to Prefer Each

Choose speech-to-speech to minimize latency and simplify the pipeline for general conversation. Choose the staged pipeline when you need specific voices, strict pronunciation, deep observability, or provider independence. A hybrid is common: speech-to-speech for conversation, plus your own tool layer.

For the larger decision, see [AI voice agent development](/services/ai-voice-agents-usa).

## Handling Interruptions Across the Bridge

With a speech-to-speech session, the model may generate audio faster than it is played. When the caller interrupts, two things must happen: stop and discard the audio still queued toward the phone, and tell the session how much of the reply was actually heard so its memory matches reality. Check the provider's current documentation for the events that do each, since they change between versions.

## Where the Delay Accumulates

Measure each hop: carrier to your media server, media server to your bridge, bridge to the model and back. Running the bridge in a region far from the media server can add more delay than switching models saves. Keep those two close to each other and to the provider's endpoint.

## Keeping Control of Actions

A conversational model should not be able to do anything your code has not validated. Give it narrow tools with checked inputs, verify the caller before exposing personal data, require a spoken confirmation before changes, and log every tool call with its arguments. If a request falls outside the tools, the right behaviour is to transfer.

## A Short Pre-Launch Test

Call from a mobile in a noisy place, interrupt twice, spell a difficult name, give a number with repeated digits, stay silent for ten seconds and ask for something the agent cannot do. Then disconnect the model session on purpose and confirm the caller still reaches a person.

## Keep a Fallback Path

Decide what the caller hears if the session cannot be opened at all, before the first word. A short recorded message and a transfer to a person or voicemail is enough, and it should not depend on the model provider to work.

---

**Connecting realtime models to your phone system?** Our [AI voice agent development](/services/ai-voice-agents-usa) team builds the telephony bridges, fallbacks, and monitoring that make realtime agents reliable.
`
  },
  {
    id: '115',
    title: 'Deepgram vs Whisper for Streaming Speech Recognition in Voice Agents',
    excerpt: 'Compare managed streaming ASR with self-hosted Whisper-based setups for phone agents: latency, streaming behavior, telephony accuracy, cost, and operations. Includes a testing method that works for any recognizer.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Nov 02, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'deepgram-vs-whisper-streaming-asr',
    image: 'https://images.unsplash.com/photo-1518773553398-650c184e0bb3?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Deepgram vs Whisper for Streaming Speech | Controva',
    seoDescription: 'Compare managed streaming ASR with self-hosted Whisper-based setups for phone agents: latency, streaming behavior, telephony accuracy, cost, and operations.',
    content: `
**For live phone agents, the deciding factor is usually streaming behavior and latency, not headline accuracy. Managed streaming recognizers are built for low-latency partial results, while Whisper-family models were designed for batch transcription and need extra engineering to stream.** The best choice depends on your traffic, so test on your audio.

## What a Voice Agent Needs from ASR

* **Partial transcripts** that arrive as the person speaks
* **Endpointing:** a reliable signal that the caller finished a turn
* **Low and predictable latency**
* **Accuracy on 8 kHz telephone audio,** with accents and background noise
* **Support for domain vocabulary:** product names, drug names, addresses
* **Stable concurrency** at your peak



## Managed Streaming Services (for example Deepgram)

**Strengths:** built for real-time WebSocket streaming, interim results, endpointing, telephony-tuned models, and no GPU operations on your side.

**Considerations:** per-minute costs, data handling terms, rate limits, and dependence on a vendor's availability.

## Whisper-Based Self-Hosting

OpenAI's Whisper and derivatives (such as faster-whisper variants and distilled models) offer strong accuracy and open weights.

**Strengths:** control over data, no per-minute fee, flexibility to fine-tune or choose model size.

**Considerations:** Whisper processes audio in chunks, so streaming means chunking with overlap and voice activity detection, which adds latency and complexity. You must run and scale GPUs and manage model versions. Some hosted Whisper APIs exist but are generally batch-oriented. Check current offerings.

## Comparison

| Factor | Managed streaming ASR | Self-hosted Whisper variants |
| --- | --- | --- |
| Native streaming | Yes | Needs engineering |
| Latency | Typically optimized for real time | Depends on model size, GPU, chunking |
| Operations | Vendor-run | You run GPUs, scaling, upgrades |
| Cost at scale | Usage-based | Hardware plus ops, may win at high steady volume |
| Data control | Per vendor terms | Full control |
| Customization | Vocabulary hints, vendor models | Fine-tuning possible |

## How to Test Fairly

1. **Collect 100 or more real call snippets** (with permission) at 8 kHz, covering noise, accents, and numbers.
2. Create human reference transcripts.
3. Run each candidate in **streaming mode** using the same audio chunking.
4. Measure **word error rate**, but also **error rate on key entities** such as names, dates, and digits, which matter more.
5. Measure **time to final transcript after speech ends** at p50 and p95.
6. Test under concurrent load.
7. Compute cost per hour at your volume.

## Practical Guidance

* Accuracy that looks close in a benchmark can differ on your callers, so trust your own data.
* Keep ASR behind an interface so you can switch (see [Pipecat vs LiveKit Agents](/blog/pipecat-vs-livekit-agents-voice-ai-framework)).
* Use domain hints for names and terminology.
* Pair the decision with your speech synthesis choice (see [text-to-speech API comparison](/blog/text-to-speech-api-low-latency-comparison)).

## Why Phone Audio Changes the Result

Telephone calls carry a narrow band of frequencies, pass through lossy networks and often include speakerphones and background talk. A model that performs well on podcast recordings can do noticeably worse here. Test with your own 8 kHz recordings, and do not upsample them first in the hope of improving accuracy; the missing information cannot be recreated.

## Chunking a Whisper Model for Live Use

The usual approach is to run voice activity detection, collect speech until a pause, and transcribe that segment. To show words sooner, some systems transcribe a growing window repeatedly and only keep text that stays the same between passes. Both work, and both need care at segment boundaries, where words are clipped or repeated.

Whisper can also produce fluent text for silence or noise. Filter empty and low confidence segments, or an agent may "hear" a sentence nobody said.

## Estimating Self-Hosting Honestly

Include GPUs sized for your peak rather than your average, spare capacity for a failure, deployment and monitoring work, and time spent on upgrades. Self-hosting tends to pay off with high, steady volume or strict data location requirements. At low or spiky volume, usage pricing is usually cheaper once engineering time is counted.

## Entity Confirmation Beats Model Choice

Whichever engine you use, confirm the values that matter. Read digits back in groups, spell unusual names and offer keypad entry for account numbers. A confirmation step removes more business errors than a small difference in word error rate. For turn timing, see [turn detection](/blog/voice-ai-turn-detection-vad-endpointing).

## Data Handling Questions

Before sending calls to any hosted recogniser, ask where audio is processed, how long it is retained, whether it is used to train models and how to opt out. For regulated work, confirm that the required agreement is available on your plan. Self-hosting moves these duties to you, including securing the servers that hold the audio.

---

**Need a recognition layer tuned to your callers?** Our [AI voice agent development](/services/ai-voice-agents-usa) team benchmarks and integrates ASR on your real call audio.
`
  },
  {
    id: '117',
    title: 'Text-to-Speech API Comparison for Phone Agents: Latency, Streaming, and Telephony Audio',
    excerpt: 'How to compare text-to-speech APIs for voice agents: first-audio latency, input streaming, output formats for telephony, pronunciation control, interruption handling, language coverage, and total cost.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Nov 04, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'text-to-speech-api-low-latency-comparison',
    image: 'https://images.unsplash.com/photo-1777264935754-aa53096c2d68?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Text-to-Speech API Comparison for Phone Agents | Controva',
    seoDescription: 'How to compare text-to-speech APIs for voice agents: first-audio latency, input streaming, output formats for telephony, pronunciation control…',
    content: `
**For a phone agent, the most important TTS metrics are how quickly the first audio arrives, whether you can stream text in and audio out, and how the voice sounds *after* it has been squeezed through a telephone line.** Studio demo quality is a poor predictor of call quality.

## Metrics That Decide Quality

| Metric | What to check |
| --- | --- |
| **Time to first byte of audio** | Measure p50 and p95 across many runs and times of day |
| **Input streaming** | Can the LLM's tokens flow in as they are generated, or must you send full sentences? |
| **Output streaming and format** | Raw PCM, mu-law 8 kHz, or compressed. Fewer conversions means less latency and artifacts |
| **Cancellation** | How fast can you stop a response when the caller interrupts? (see [barge-in detection](/blog/barge-in-detection-voice-ai-agents)) |
| **Prosody and naturalness** | Rated blind, on phone-quality audio |
| **Pronunciation controls** | SSML or lexicons for names, digits, units |
| **Language / accent coverage** | Per language you serve |
| **Concurrency and rate limits** | Can it handle your peak simultaneous calls? |
| **Pricing** | Per character, per audio second, or subscription tiers |
| **Voice rights and data terms** | Commercial use, cloned voice consent, retention |

## Techniques That Often Beat Provider Switching

Before changing vendors, try the optimizations in TTS latency optimization:

* Start synthesis on the first sentence fragment instead of the full reply
* Cache fixed phrases such as greetings and confirmations
* Keep persistent connections open to avoid handshake delay
* Place your pipeline in the same region as the provider
* Use a short filler phrase while a slow tool call completes

## Reading Digits, Names, and Addresses

Test your hardest strings: phone numbers, 16-digit codes, dollar amounts, dates, and unusual names. Many errors in production calls come from number formatting. Convert numbers to spoken form in your own code when you need guaranteed behavior.

## Evaluation Protocol

1. Assemble 40 to 60 prompts from your real scripts.
2. Synthesize with each candidate under the same settings.
3. **Transcode to your actual call path** (for example G.711), then run blind listening tests (see [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai)).
4. Measure latency with a script, not a stopwatch.
5. Stress test concurrency.
6. Calculate monthly cost at expected volume.

Keep the choice reversible by isolating TTS behind an interface (see [Pipecat vs LiveKit Agents](/blog/pipecat-vs-livekit-agents-voice-ai-framework)). For the other half of the pipeline, [Deepgram vs Whisper for Streaming Speech Recognition in Voice Agents](/blog/deepgram-vs-whisper-streaming-asr).

## A Simple Latency Test Script

Measure the time until the first audio bytes arrive, many times, with the same connection reuse you will have in production:

\`\`\`python
import statistics, time, requests

session = requests.Session()

def first_audio(url, headers, payload):
    start = time.perf_counter()
    with session.post(url, headers=headers, json=payload,
                      stream=True, timeout=30) as response:
        response.raise_for_status()
        next(response.iter_content(chunk_size=320))
        return time.perf_counter() - start

samples = [first_audio(URL, HEADERS, PAYLOAD) for _ in range(50)]
print("median", statistics.median(samples))
print("p95", statistics.quantiles(samples, n=20)[-1])
\`\`\`

Fill in \`URL\`, \`HEADERS\` and \`PAYLOAD\` from the provider's documentation, and run it from the region where your agent will run. Reading the whole response into memory first would measure total synthesis time, which is the wrong number.

## Text That Trips Up Voices

| Written | Should be spoken as |
| --- | --- |
| \`+1 209 555 0147\` | Digits in groups, not a large number |
| \`Dr. Lee, 5 St. Paul St.\` | Doctor Lee, five Saint Paul Street |
| \`03/04\` | The intended month and day, spelled out |
| \`$1,250.50\` | One thousand two hundred fifty dollars and fifty cents |
| \`ETA 10-15 min\` | About ten to fifteen minutes |

Keep a list of your own failures and turn each one into a test case, so a voice or model upgrade cannot quietly bring it back.

## Splitting the Reply Into Speakable Pieces

Synthesis can only start once it has enough text to pronounce correctly. Sending single tokens gives odd intonation, and waiting for the whole reply adds seconds. Sending each sentence, or a long first clause, as soon as it is complete is a sensible middle ground. Take care not to split at the dot in "St." or "$4.50".

Keep replies short in the first place. A two sentence answer starts sooner, costs less and is easier for a caller to interrupt than a paragraph. A prompt instruction to answer briefly often improves the experience more than a faster voice.

## Plan for the Provider Failing

Set a short timeout for first audio, have a second voice or provider ready, and cache a few recorded phrases such as "one moment please" so the line is never silent while you recover.

---

**Want a voice that sounds right on a real phone line?** Our [AI voice agent development](/services/ai-voice-agents-usa) team tunes the synthesis stage for latency, clarity, and cost.
`
  },
  {
    id: '118',
    title: 'AI Appointment Scheduling by Phone: Calendar Integration Patterns That Work',
    excerpt: 'How to build a voice agent that books appointments reliably: calendar and availability APIs, slot negotiation, time-zone handling, confirmations, rescheduling, and the failure cases that cause double bookings.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Nov 05, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'ai-appointment-scheduling-phone-calendar',
    image: 'https://images.unsplash.com/photo-1628062699790-7c45262b82b4?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'AI Appointment Scheduling by Phone | Controva',
    seoDescription: 'How to build a voice agent that books appointments reliably: calendar and availability APIs, slot negotiation, time-zone handling, confirmations…',
    content: `
**An AI phone agent can book appointments reliably when it reads real availability from your calendar or practice-management system, offers a small number of options, confirms details back to the caller, and writes the booking with checks against conflicts.** The conversation is the easy part. The integration is where bookings go wrong.

## The Scheduling Flow

1. **Identify the caller and intent:** new, existing, reschedule, cancel
2. **Collect requirements:** service type, provider, location, preferred days and times
3. **Query availability** for those constraints
4. **Offer two or three slots** rather than reading a long list
5. **Confirm the chosen slot** including date, time, time zone, and location
6. **Write the booking** and receive an ID
7. **Send a confirmation** by SMS or email, with the caller's consent
8. **Handle changes** with the same pipeline in reverse

## Integration Patterns

| Pattern | Notes |
| --- | --- |
| Calendar APIs (Google Calendar, Microsoft 365) | Free/busy queries and event creation; fine for simple businesses |
| Booking platforms | Use their availability and booking endpoints so rules stay in one place |
| Practice-management or CRM systems | Often needed for dental, medical, legal, and field services (see [AI receptionist for dental practices](/blog/ai-receptionist-dental-practices) and [AI receptionist](/services/ai-receptionist)) |
| Your own scheduling service | Wrap legacy systems behind a clean API the agent can call |

## Engineering Rules That Prevent Mistakes

* **Make the agent call tools; validate in code.** The model proposes, your service decides (see [AI voice agent development](/services/ai-voice-agents-usa)).
* **Lock or re-check the slot** when booking. Two callers can pick the same time.
* **Time zones:** store UTC, speak local time, and state the time zone when the caller or business may differ.
* **Speak dates unambiguously:** "Tuesday, March 4th at 2:30 PM."
* **Business rules** such as lead time, buffers, duration by service, and provider restrictions live in the scheduling service, not the prompt.
* **Idempotency:** retries must not create duplicate bookings.
* **Graceful failure:** if the system is unreachable, take details and promise a callback rather than guessing.

## Conversation Design Tips

* Ask one question at a time
* Offer limited choices, then expand if the caller declines
* Read back the confirmation and ask for a clear yes
* Handle "next Friday" and "after lunch" with deterministic parsing plus clarification

## Metrics

Track booking completion rate, calls transferred to staff, no-show rate, and mistakes found in audit. Review transcripts of failed bookings weekly.

## Compliance Notes

Appointment data can be sensitive, especially in healthcare, and recordings and transcripts need appropriate handling (see [HIPAA-compliant voice AI guide](/blog/hipaa-compliant-voice-ai-guide) and [The Complete Guide to HIPAA-Compliant Voice AI: Securing Autonomous Phone Agents for Clinics](/blog/hipaa-compliant-voice-ai-guide)). For a broader view of value, see [The Rise of the AI Receptionist: How Autonomous Voice Agents are Replacing Traditional Phone Systems](/blog/rise-of-ai-receptionist).

## What the Tools Should Look Like

Give the model a few narrow functions and let your service enforce the rules:

| Tool | Inputs | Returns |
| --- | --- | --- |
| \`find_slots\` | service, date range, location | a short list of open times |
| \`hold_slot\` | slot ID | a hold that expires |
| \`confirm_booking\` | hold ID, name, phone | a booking reference |
| \`find_booking\` | phone, date of birth or reference | existing appointments |
| \`cancel_booking\` | booking reference | confirmation |

The model never writes to the calendar directly, and it cannot book a time that \`find_slots\` did not return.

## A Short Example Exchange

> **Caller:** I need to move my appointment on Thursday.
> **Agent:** I can help. Can I take your surname and date of birth?
> *(identity checked)*
> **Agent:** I have you on Thursday the 14th at 10. Would Friday the 15th at 2, or Monday the 18th at 9, work instead?
> **Caller:** Friday.
> **Agent:** To confirm, that is Friday the 15th at 2 in the afternoon. Shall I move it?

Identity is checked before any detail is read out, two options are offered, and nothing changes until the caller agrees.

## Cases That Need a Person

Send to staff: bookings that need clinical or professional judgment, requests to fit someone in outside the rules, disputes about fees or missed appointments, and anyone who describes an emergency. For medical settings, give emergency instructions first and do not try to triage.

## Before Going Live

Run test calls for a fully booked day, two callers wanting the same slot, a daylight saving change, a caller who corrects the date halfway through and a calendar that is offline. Then check the diary by hand. A booking agent is judged on what ends up in the calendar, not on how pleasant the call sounded.

---

**Want an AI receptionist that books straight into your calendar?** Our [AI receptionist](/services/ai-receptionist) service connects voice AI to your scheduling system with the safeguards above.
`
  },
  {
    id: '121',
    title: 'Caller ID Reputation and "Spam Likely" Labels: Why Calls Get Flagged and How to Fix It',
    excerpt: 'Legitimate businesses get labeled spam when analytics engines flag their numbers. Learn how call labeling works, what triggers it, how to improve answer rates, and how to remediate a flagged number.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Nov 08, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'caller-id-reputation-spam-likely-fix',
    image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Caller ID Reputation and "Spam Likely" Labels | Controva',
    seoDescription: 'Legitimate businesses get labeled spam when analytics engines flag their numbers.',
    content: `
**Calls get labeled "Spam Likely" when carrier and third-party analytics engines judge a number's behavior or attestation to look like robocalling.** The labels cut answer rates sharply, and they can hit legitimate outbound teams too. Prevention is easier than repair, but both are possible.

## How Labeling Works

Several parties may score a call independently:

* **Originating and terminating carriers** apply their own analytics
* **Third-party analytics vendors** that carriers license, which use call patterns, complaints, and registry data
* **Handset apps** with crowdsourced reports
* **Call authentication** results from STIR/SHAKEN influence trust (see [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels))

No single database controls everything, which is why a number can look fine on one carrier and flagged on another.

## What Tends to Trigger Flags

| Behavior | Why it looks suspicious |
| --- | --- |
| High volume of short calls from one number | Resembles robocall patterns |
| Low answer rate and many quick hangups | Recipients reject the calls |
| Rapid dialing across many area codes | Looks like scanning or neighbor spoofing |
| Poor or no call authentication | Lower trust |
| Complaints and spam reports | Directly feeds scoring |
| Reusing recycled or previously flagged numbers | Inherited reputation |
| Calling lists without consent | Higher complaint rates |

## Prevention

1. **Authenticate properly.** Ensure your provider signs calls with the right attestation for numbers you own or are authorized to use.
2. **Dial responsibly.** Spread volume across numbers sensibly, respect pacing, and avoid hammering unanswered numbers (see [Auto Dialer Types, Compliance, and How to Build One](/blog/auto-dialer-types-compliance-build)).
3. **Use consented, clean lists** and scrub against Do Not Call (see [auto dialer compliance](/blog/auto-dialer-types-compliance-build)).
4. **Use local presence with care.** Display only numbers you own and can be called back on.
5. **Make callbacks work.** A number that rings out or fails when called back increases suspicion.
6. **Register numbers where programs exist,** such as branded calling or business registries, which may display your name.

## Remediation When Flagged

1. **Confirm** which carriers and apps flag you, by testing from multiple handsets and carriers.
2. **Contact your carrier or provider** about their remediation process and any registry submissions.
3. **Submit to analytics vendors** that accept business verification or dispute requests, noting each has its own process and timelines.
4. **Fix the cause.** Re-dialing from the same pattern will re-flag you.
5. **Consider rotating to fresh numbers** only after fixing behavior, since rotating to evade is a short-term trap and may breach terms.
6. **Monitor** reputation continuously.

## Monitoring

Track answer rate and average call duration per number from your CDRs (see [call detail records explained](/blog/call-detail-records-cdr-explained)). A sudden drop is often your first sign.

## Related Controls

Spoofing by third parties can damage your number's reputation (see [call spoofing prevention](/blog/call-spoofing-prevention-guide)), and SMS has its own registration regime (see [10DLC registration guide](/blog/10dlc-registration-guide)).

## Find the Problem Numbers in Your Own Data

Your call records show which numbers behave like robocallers before anyone complains. Adapt the column names to your table:

\`\`\`sql
SELECT caller_id,
       count(*) AS dials,
       round(100.0 * count(*) FILTER (WHERE billsec > 0) / count(*), 1) AS answer_pct,
       round(avg(billsec) FILTER (WHERE billsec > 0)) AS avg_talk_seconds,
       count(*) FILTER (WHERE billsec BETWEEN 1 AND 6) AS very_short_calls
FROM cdr
WHERE started_at > now() - interval '14 days'
GROUP BY caller_id
HAVING count(*) > 50
ORDER BY answer_pct;
\`\`\`

Look for a number whose answer rate is well below your others, or whose very short calls keep rising. Compare against your own baseline, because there is no universal threshold.

## Keep a Flag Log

For every report of a label, record the number, the date, the recipient's carrier and phone, the exact wording shown and what you changed afterwards. Patterns appear quickly: one carrier only, one campaign only, or numbers that were recycled from a previous owner.

## Register Your Numbers

In the US, the [Free Caller Registry](https://www.freecallerregistry.com) lets a business submit its numbers to several of the analytics companies that carriers use, at no charge. Registration does not guarantee that labels disappear, but it gives those companies your identity to weigh alongside your calling behaviour.

## Habits That Protect a Number

- Call people who asked to be called, soon after they asked.
- Leave a short message that names your business, where your rules allow it.
- Stop after a sensible number of unanswered attempts.
- Retire campaigns that produce complaints instead of moving them to new numbers.

## What to Send Your Carrier

A remediation request moves faster with specifics: the affected numbers, your legal business name and website, what you call about, how recipients consented, typical daily volume per number and screenshots of the label with the date and the recipient's network. Also confirm which attestation level your calls are signed with. If the answer is B or C for numbers you own, ask what is needed to reach A, since that is something you can often fix.

---

**Seeing answer rates fall on legitimate outbound calls?** Our [call center SIP engineering](/services/call-center-sip-usa) team builds dialing, attestation, and monitoring practices that protect number reputation.
`
  },
  {
    id: '122',
    title: '10DLC Registration Guide: Brands, Campaigns, and Getting Business SMS Delivered',
    excerpt: '10DLC is the registration system for business text messaging over standard 10-digit numbers in the US. Learn how brands and campaigns work, what vendors check, common rejection reasons, and how to keep deliverability healthy.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Nov 09, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: '10dlc-registration-guide',
    image: 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?auto=format&fit=crop&w=800&q=80',
    seoTitle: '10DLC Registration Guide | Controva',
    seoDescription: '10DLC is the registration system for business text messaging over standard 10-digit numbers in the US.',
    content: `
**10DLC (10-digit long code) registration is the process by which US businesses register their brand and messaging use case so that application-to-person (A2P) texts sent from standard local numbers are delivered.** Unregistered traffic is increasingly filtered or blocked, so registration is now a prerequisite, not an option.

*Requirements, fees, and timelines are set by carriers and messaging providers and change. Treat this as an overview and confirm details with your provider.*

## The Two Core Objects

* **Brand:** your legal business identity (name, tax ID or equivalent, address, website, contact). Verification checks the identity against records.
* **Campaign:** a registered use case under a brand, such as appointment reminders, customer care, or marketing, with sample messages and a description of how recipients opt in.

Numbers are then attached to an approved campaign.

## What Reviewers Look For

1. **Consistent identity:** the brand name, website, and message content agree
2. **Clear use case:** your sample messages match the declared category
3. **Consent:** a described, compliant opt-in flow and visible opt-out handling (for example, honoring STOP)
4. **Content rules:** restrictions on certain prohibited or high-risk categories
5. **Working website** with privacy policy and terms

## Common Reasons for Rejection

| Reason | Fix |
| --- | --- |
| Mismatched business details | Use exact legal name and address as registered |
| Vague or generic use case | Describe specifically what you send and to whom |
| Sample messages missing required elements | Include your brand name and opt-out language where needed |
| No proof of opt-in | Document where and how consent is collected |
| Website missing or unrelated | Publish a real site with privacy policy |
| Wrong campaign type | Choose the category that matches the traffic |

## Throughput and Filtering

Approved campaigns receive message-throughput limits that depend on the vetting results and campaign type. Filtering can still happen from content patterns like shortened links, repeated identical messages, or high complaint rates.

## Good Practices

* Keep opt-in records and honor opt-outs immediately
* Send only what recipients agreed to
* Avoid public URL shorteners, and use your own domain
* Ramp volume gradually on new numbers
* Monitor delivery rates and error codes from your messaging provider

## How It Fits With Voice

Voice calling has a parallel reputation and authentication system (see [caller ID reputation and spam labels](/blog/caller-id-reputation-spam-likely-fix) and [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels)). If your AI receptionist or dialer also sends texts, build registration into your launch plan (see [AI receptionist](/services/ai-receptionist) and [AI Outbound Calling: Architecture, Compliance, and What Actually Works](/blog/ai-outbound-calling-architecture-compliance)).

## Where Engineering Fits

Messaging platforms should store consent, suppress opted-out numbers across channels, and expose delivery status for monitoring (see [telecom API middleware](/services/telecom-api-middleware)).

## Gather These Before You Start

- Legal business name exactly as it appears on tax records, and the tax ID.
- Business address, website and a contact email on your own domain.
- A privacy policy that says how phone numbers and text consent are used, and that they are not shared with others for marketing.
- Terms that name the messaging programme, frequency and how to stop.
- A screenshot or link showing exactly where people opt in.
- Two or three sample messages that match the use case.

Registrations go through The Campaign Registry, usually submitted by your messaging provider on your behalf. Very small businesses without a tax ID may qualify for a sole proprietor brand with lower limits.

## Opt-In Wording That Is Clear

> By ticking this box you agree to receive appointment reminders by text from Example Dental. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.

The box must not be pre-ticked, and agreeing to texts should not be a condition of buying.

## A Sample Message

> Example Dental: Your appointment is on Tuesday at 2:30 PM. Reply C to confirm or call us to change it. Reply STOP to opt out.

It names the business, matches a reminder use case and shows how to stop.

## If You Are Rejected

Read the reason code, fix that specific issue and resubmit. Changing many things at random makes it hard to know what was wrong. The most common fixes are on your website: a missing privacy statement, an opt-in form the reviewer cannot find, or a business name that differs from the registration.

## After Approval

Approval is not the end of the work. Keep the website, opt-in form and sample messages consistent with what you registered. If you start sending a new kind of message, such as promotions from a campaign approved for reminders, register it separately. Keep proof of each person's consent with the date and source, and check delivery error codes every week so that filtering is noticed early rather than after customers say they never received anything.

---

**Launching texting alongside your voice platform?** Our [telecom API and middleware](/services/telecom-api-middleware) team integrates messaging providers, consent tracking, and delivery monitoring into your product.
`
  },
  {
    id: '123',
    title: 'Call Spoofing Prevention: How Spoofing Works and How Businesses Can Defend Against It',
    excerpt: 'Call spoofing forges the caller ID shown to the recipient. Learn how spoofing works, the harm to your brand when your number is used, and the technical and procedural steps to prevent and respond to it.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Nov 10, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'call-spoofing-prevention-guide',
    image: 'https://images.unsplash.com/photo-1602595688238-9fffe12d5af3?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Call Spoofing: How It Works and How to Prevent It',
    seoDescription: 'How call spoofing forges caller ID, what STIR/SHAKEN does and does not prove, and what to do if you place calls or your number is being spoofed.',
    content: `
**Call spoofing means falsifying the caller ID so that a call appears to come from a different number, often a trusted business or a local number.** Legitimate uses exist, such as a business showing its main number on calls from agents. Malicious spoofing is used for fraud, and it can damage the reputation of the number being impersonated.

## How Spoofing Works

Caller ID is data that the originating network supplies. On traditional interconnects, downstream networks historically trusted what they received. Anyone with access to an originating system that did not verify number ownership could set arbitrary values. Common variants:

* **Neighbor spoofing:** showing a number that looks local to the recipient
* **Brand impersonation:** showing a bank's or business's real number
* **Rotation:** cycling many numbers to evade blocking

## Industry Defenses

**STIR/SHAKEN** is the framework in the US and Canada in which originating providers cryptographically sign calls with an attestation level indicating how confident they are about the caller's right to use the number, and terminating providers verify it. Attestation helps analytics distinguish authentic traffic, though it does not prove a call is wanted or legal (see [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels)).

Regulators also require robocall mitigation programs from providers. Details vary by jurisdiction and role, so seek legal advice.

## What Businesses Can Do

**If you place calls:**

1. Only display numbers you own or are authorized to use
2. Work with a provider that signs calls and supports high attestation for your numbers
3. Keep caller ID consistent and reachable by callback
4. Register for branded or verified calling programs where available
5. Monitor answer rates per number (see [caller ID reputation and spam labels](/blog/caller-id-reputation-spam-likely-fix))

**If your number is being spoofed by others:**

1. Document examples, with timestamps and recipient reports
2. Notify your carrier and ask about their abuse process
3. Report to relevant authorities such as the FTC and FCC in the US
4. Warn customers through your website and email that you will not call asking for payment or credentials
5. Tell customers how to verify a call, such as hanging up and calling a published number

## If You Operate a Voice Platform

You carry responsibility for what customers can display as caller ID:

* Validate that a customer controls a number before allowing it as caller ID
* Enforce outbound caller ID rules in routing, not just in the portal
* Apply rate limits and fraud detection (see [toll fraud prevention](/blog/voip-toll-fraud-prevention) and [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention))
* Keep records to cooperate with investigations

## Header Handling

SIP identity headers such as From, P-Asserted-Identity, and Identity carry caller information. Normalize or strip untrusted values at your edge (see [SIP headers reference](/blog/sip-headers-reference-guide) and [session border controller architecture](/blog/session-border-controller-architecture)).

## What Verification Looks Like in Signaling

When a terminating provider has checked a signed call, it may add a \`verstat\` parameter for the receiving system:

\`\`\`
P-Asserted-Identity: <tel:+12025550100;verstat=TN-Validation-Passed>
\`\`\`

Other values are \`TN-Validation-Failed\` and \`No-TN-Validation\`. Not every provider passes this on, so treat its absence as unknown rather than as fraud.

## Strip What You Cannot Trust

At your edge, remove identity headers arriving from endpoints that have no right to set them, then add your own from verified account data. In Kamailio:

\`\`\`
if (!allow_source_address()) {
    remove_hf("P-Asserted-Identity");
    remove_hf("Remote-Party-ID");
    remove_hf("Identity");
}
\`\`\`

## Proving Number Ownership

Before a customer can display a number, require one of these: the number is assigned to them by you, they answer a verification call to it and enter a code, or they provide a bill or letter of authorisation from the carrier. Store who approved it and when, and review the list when staff or contracts change.

## A Message You Can Give Customers

> We will never ask for your password, card number or a one-time code on a call we make to you. If you are unsure, hang up and call the number on our website.

Publish it on your contact page and repeat it in invoices and emails. It is the cheapest anti-fraud control you have.

## If Your Customers Report a Suspicious Call

Have a simple script for staff. Ask for the date and time, the number displayed, what the caller asked for and whether any information or money was given. Check your own call records to see whether the call came from you. If it did not, say so clearly, advise the person to contact their bank if they shared financial details, and record the report.

Several reports in a short period justify a notice on your website. Avoid promising that you can stop the calls. A business cannot block someone else from falsifying its number; it can only report it and help customers recognise a fake.

---

**Running a platform where customers set caller ID?** Our [custom VoIP development](/services/custom-voip-development) team builds number-ownership validation, attestation integration, and abuse controls into the call path.
`
  },
  {
    id: '126',
    title: 'VoIP Gateway Explained: FXO vs FXS, Analog, T1/E1 and SIP Gateways',
    excerpt: 'A VoIP gateway connects phone systems that speak different languages. FXO vs FXS explained simply, the main gateway types, how to choose one, and how to troubleshoot common problems.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 13, 2026',
    readTime: '9 min read',
    slug: 'voip-gateway-fxo-vs-fxs-explained',
    image: 'https://images.unsplash.com/photo-1606814540563-5c02d62fd409?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'VoIP Gateway Explained: FXO vs FXS and Types | Controva',
    seoDescription: 'What a VoIP gateway does, FXO vs FXS explained simply, gateway types (analog, T1/E1, ATA, SIP), how to choose one, and fixing fax, echo and DTMF issues.',
    content: `A **VoIP gateway** is a device or software that converts calls between a traditional phone network and an IP network. It translates analog or digital phone signals into SIP and RTP, and back again, so legacy equipment such as analog phones, fax machines, and old PBXs can work with a modern VoIP system.

Gateways are less glamorous than cloud platforms, but almost every organization with older equipment, fax lines, alarm systems, or a PSTN backup plan still depends on one.

## What a VoIP gateway does

A gateway sits between two worlds:

* **The traditional side:** analog lines, PBX station ports, or digital trunks such as T1, E1, or PRI
* **The IP side:** SIP signaling and RTP audio over a network

It performs three jobs:

1. **Signaling conversion.** For example, it turns an analog phone going off-hook into a SIP INVITE.
2. **Media conversion.** It digitizes analog audio, applies a codec, and sends it as RTP packets.
3. **Telephony functions.** It generates dial tone and ring, detects digits, handles caller ID, and manages echo and fax.

## FXS vs FXO: the simple explanation

These two port types cause more confusion than anything else in analog telephony. They describe the *role* each side plays.

* **FXS (Foreign eXchange Subscriber)** is the port that **provides** the phone line. It supplies dial tone, power, and ring voltage to an analog device. You plug an **analog phone or fax machine into an FXS port**.
* **FXO (Foreign eXchange Office)** is the port that **receives** a phone line. It behaves like a phone plugged into a wall jack. You plug a **telephone company line, or a PBX extension port, into an FXO port**.

A simple way to remember it: **S for Subscriber side, which feeds the phone. O for Office side, which connects to the line.**

| Connection | Port needed on the gateway |
|---|---|
| Analog phone or fax → gateway | **FXS** |
| PSTN line from the phone company → gateway | **FXO** |
| Old PBX extension port → gateway | **FXO** |
| Gateway → analog phone | **FXS** |

Plugging devices into the wrong port type will not work, and a mismatch on live lines can even cause damage, so check labels before connecting.

## Types of VoIP gateways

| Type | Ports | Typical use |
|---|---|---|
| **ATA (analog telephone adapter)** | 1 to 2 FXS | Connect a single analog phone or fax machine to VoIP |
| **Analog FXS gateway** | 4 to 48+ FXS | Connect many analog phones, such as in hotels, hospitals, and warehouses |
| **Analog FXO gateway** | 2 to 24+ FXO | Connect PSTN lines to a SIP PBX, or keep PSTN as a backup path |
| **Digital T1/E1/PRI gateway** | Digital trunk ports | Replace a PRI with SIP, or bridge a legacy PBX to IP |
| **SIP-to-SIP gateway / SBC** | None (all IP) | Secure and normalize SIP between networks. See [what an SBC does](/blog/session-border-controller-architecture) |
| **GSM / cellular gateway** | SIM slots | Use a mobile network for backup or special routing |
| **WebRTC-to-SIP gateway** | None (software) | Connect browsers to SIP systems. See [WebRTC to SIP gateway architecture](/blog/webrtc-to-sip-gateway-architecture) |

## When do you need a gateway?

* **You still have analog phones, fax machines, elevator phones, intercoms, or alarm lines** that must keep working.
* **You are migrating from a legacy PBX** gradually and need the old and new systems to interconnect. See [Migrating from Avaya to a Cloud Phone System: A Planning Guide](/blog/avaya-to-cloud-phone-system-migration-guide).
* **You have a PRI or T1** and want to move to SIP trunks without replacing the PBX. See [The Complete Buyer's Guide to SIP Trunking Providers in 2026](/blog/sip-trunking-buyers-guide-2026).
* **You want a PSTN backup** for use when the internet or the VoIP provider fails.
* **You need to connect equipment that cannot speak SIP**, such as older paging systems.

If you only use IP phones and softphones with a cloud provider, you do not need a gateway.

## Fax, modems, and special devices

Fax is the hardest thing to run over VoIP because fax tones are sensitive to delay, jitter, and packet loss.

* **T.38 fax relay** converts fax signals into data packets and is the preferred method when both ends support it. See [ITU-T T.38](https://www.itu.int/rec/T-REC-T.38).
* **G.711 pass-through** sends fax as ordinary audio using the G.711 codec. It works on clean networks but is more fragile.
* Disable features that interfere with fax tones, such as voice activity detection, aggressive echo cancellation on fax calls, and compressed codecs.

Alarm panels, card machines, and modems are also sensitive. Test them thoroughly, and keep a dedicated analog line for critical ones where possible.

## Important technical settings

* **Codecs.** G.711 is the safest for fax and analog quality. See [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai).
* **DTMF method.** Out-of-band DTMF using RTP events ([RFC 4733](https://datatracker.ietf.org/doc/html/rfc4733)) is reliable. In-band DTMF can be distorted by codecs.
* **Echo cancellation.** Analog lines produce echo. Gateways include echo cancellers (see [ITU-T G.168](https://www.itu.int/rec/T-REC-G.168)), and these must be enabled and tuned.
* **Country and tone settings.** Set the correct dial tone, ring cadence, and impedance for your region, or phones may behave oddly.
* **Caller ID format.** Different regions use different standards, so choose the right one.
* **Timers and hook-flash.** Set flash timing and disconnect detection correctly so transfers and hang-ups work.

## How to choose a gateway

| Question | Why it matters |
|---|---|
| How many ports, and which types? | Plan for growth, and keep spare ports |
| Does it support the codecs and fax mode you need? | Fax reliability depends on T.38 support |
| Does it have good echo cancellation? | Analog lines echo |
| Does it support SIP over TLS and SRTP? | Security for signaling and media |
| Is it certified or documented for your PBX or provider? | Fewer integration surprises |
| Does it offer failover from FXO to PSTN? | Resilience for emergency and backup needs |
| Is firmware still updated? | Security patches |
| Does it support provisioning and monitoring? | Easier to manage many units |
| What is the warranty and support? | Gateways run for years |

Well-known vendors include Grandstream, Cisco, AudioCodes, Patton, Mediatrix, Yeastar, and Sangoma, among others. Features and models change, so compare current specifications for your needs.

## A basic setup flow

1. **Plan the network.** Give the gateway a static IP or a DHCP reservation, and place it on a voice VLAN if you use VLANs.
2. **Register FXS ports to your PBX or provider** as SIP extensions, one per analog device.
3. **Configure FXO ports as trunks** with dialing rules, such as a prefix for outside lines.
4. **Set region, tones, and caller ID** to match your country.
5. **Set codec order and DTMF method** to match your PBX.
6. **Test every port.** Place inbound and outbound calls, test transfers, and check audio both ways.
7. **Test fax and special devices** with real equipment.
8. **Test failure scenarios.** Unplug the network, and test what happens on power loss.
9. **Document everything**, including port mapping and credentials.

## Security basics

Gateways are frequent targets because they are often forgotten after installation.

* **Change default passwords** immediately.
* **Restrict SIP access** to your PBX or provider's IP addresses, not the whole internet.
* **Disable unused services**, and keep management interfaces off the public internet.
* **Keep firmware updated.**
* **Monitor for abnormal calling.** Unexpected international calls from an FXO gateway are a classic sign of toll fraud. See [VoIP toll fraud prevention](/blog/voip-toll-fraud-prevention) and [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention).

## Emergency calling and analog lines

Traditional analog lines continue to work during a power outage because the phone company powers them. A VoIP gateway does not, unless it and the network equipment have battery backup. Keep this in mind for emergency phones, elevators, and alarms, and plan for power backup or a PSTN fallback. Emergency calls over VoIP also require accurate location information. See E911 compliance for VoIP.

## Troubleshooting common gateway problems

| Symptom | Likely causes | What to check |
|---|---|---|
| No dial tone on an FXS port | Not registered, wrong credentials, or network issue | Registration status, SIP logs |
| One-way audio | NAT or firewall, wrong RTP settings | NAT settings, SIP ALG, RTP port ranges. See [SIP ALG](/blog/sip-alg-what-it-is-how-to-disable) |
| Echo | Echo canceller disabled or mistuned, impedance mismatch | Echo canceller settings, impedance, analog line quality |
| DTMF not detected | In-band DTMF distorted by codec | Switch to RFC 4733 DTMF |
| Fax fails | Codec compression, jitter, no T.38 | Use T.38 or G.711 pass-through, disable VAD |
| Caller ID missing | Wrong caller ID standard, provider not sending it | Region setting, provider support |
| Phantom ring or false calls on FXO | Line noise or ring detection settings | Ring detect threshold, line quality |
| Calls drop after a short time | NAT timeout or session timers | Keep-alives, session timer settings |

## Frequently asked questions

### What is the difference between FXO and FXS?
FXS ports power and serve analog phones, while FXO ports connect to the phone company line or a PBX station port. FXS feeds a phone, FXO is the side that receives a line.

### What is an ATA?
An analog telephone adapter is a small gateway with one or two FXS ports that lets an ordinary analog phone or fax machine work over VoIP.

### Do I need a VoIP gateway to use VoIP?
Only if you must connect analog or legacy digital equipment. IP phones, softphones, and mobile apps connect directly.

### Is a VoIP gateway the same as an SBC?
No. A gateway converts between different telephony technologies, such as analog to SIP. An SBC secures and manages SIP traffic between IP networks. Some devices combine both roles.

## References

* [ITU-T T.38: Procedures for real-time Group 3 facsimile communication over IP networks](https://www.itu.int/rec/T-REC-T.38)
* [ITU-T G.168: Digital network echo cancellers](https://www.itu.int/rec/T-REC-G.168)
* [RFC 4733: RTP Payload for DTMF Digits, Telephony Tones, and Telephony Signals](https://datatracker.ietf.org/doc/html/rfc4733)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Bridging legacy phones, PRIs, or fax into a modern platform?** Our [custom VoIP development](/services/custom-voip-development) team designs gateway and migration architectures that keep old equipment working while you modernize.
`
  },
  {
    id: '127',
    title: 'How to Install FreeSWITCH on Debian 12: Packages, Docker and Your First Call',
    excerpt: 'A practical FreeSWITCH installation guide for Debian 12: package, Docker and source options, firewall ports, locking down default passwords, and placing your first test call.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 14, 2026',
    readTime: '7 min read',
    slug: 'install-freeswitch-debian-first-call',
    image: 'https://images.unsplash.com/photo-1508317469940-e3de49ba902e?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Install FreeSWITCH on Debian 12: Step-by-Step | Controva',
    seoDescription: 'Install FreeSWITCH on Debian 12 with packages, Docker, or source. Covers ports, locking down default passwords, NAT settings, and your first test call.',
    content: `This guide walks you through installing **FreeSWITCH** on a fresh Debian 12 server, securing the defaults, and placing your first test call between two softphones. By the end you will have a working media server you can build on.

Always check the current FreeSWITCH documentation for exact repository and package details, because installation instructions change between releases. The steps below reflect the common approach at the time of writing.

## Before you begin

You need:

* A **Debian 12** server or VM with root or \`sudo\` access
* A static IP address, and DNS if you will use hostnames
* **Time synchronization** (for example with \`chrony\` or \`systemd-timesyncd\`), because SIP and TLS depend on accurate clocks
* Two SIP softphones or desk phones for testing, such as Linphone or Zoiper
* Control of the firewall in front of the server

FreeSWITCH's official packages target Debian. If you prefer Ubuntu or another distribution, you will usually build from source or use a container.

## Choose an installation method

| Method | Best for | Trade-off |
|---|---|---|
| **Official Debian packages** | Most servers: fast, supported, easy to update | Requires a SignalWire token for the package repository |
| **Docker** | Repeatable environments and testing | Needs careful networking for RTP; image provenance matters |
| **Build from source** | Custom modules, non-Debian systems | Slower, more dependencies to manage |

## Method 1: install from the official Debian packages

FreeSWITCH's package repository is hosted by SignalWire and requires a free **personal access token** from a SignalWire account. Create the token first, then run the following as root (or prefix with \`sudo\`).

\`\`\`bash
apt-get update && apt-get install -y gnupg2 wget lsb-release

TOKEN=YOUR_SIGNALWIRE_TOKEN

wget --http-user=signalwire --http-password=$TOKEN \\
  -O /usr/share/keyrings/signalwire-freeswitch-repo.gpg \\
  https://freeswitch.signalwire.com/repo/deb/debian-release/signalwire-freeswitch-repo.gpg

echo "machine freeswitch.signalwire.com login signalwire password $TOKEN" > /etc/apt/auth.conf
chmod 600 /etc/apt/auth.conf

echo "deb [signed-by=/usr/share/keyrings/signalwire-freeswitch-repo.gpg] https://freeswitch.signalwire.com/repo/deb/debian-release/ $(lsb_release -sc) main" \\
  > /etc/apt/sources.list.d/freeswitch.list

apt-get update
apt-get install -y freeswitch-meta-all
\`\`\`

\`freeswitch-meta-all\` installs FreeSWITCH with a broad set of modules, which is convenient for learning. For production, install only the modules you need.

Enable and start the service, then confirm it is running:

\`\`\`bash
systemctl enable --now freeswitch
fs_cli -x "status"
\`\`\`

If \`fs_cli\` prints uptime and session counts, FreeSWITCH is running.

### Where things live

| Path | Contents |
|---|---|
| \`/etc/freeswitch/\` | Configuration (XML) |
| \`/var/log/freeswitch/\` | Log files |
| \`/usr/share/freeswitch/\` | Sounds and shared files |
| \`/var/lib/freeswitch/\` | Recordings, databases, and runtime data |

## Method 2: run FreeSWITCH in Docker

Containers are handy for testing and repeatable builds, with one important caveat: FreeSWITCH uses a very large range of UDP ports for RTP, and Docker's port mapping handles large ranges poorly. The simplest reliable setup is **host networking**.

\`\`\`bash
docker run -d --name freeswitch --network host \\
  -v /opt/freeswitch/conf:/etc/freeswitch \\
  -v /opt/freeswitch/log:/var/log/freeswitch \\
  YOUR_FREESWITCH_IMAGE
\`\`\`

Notes:

* Replace \`YOUR_FREESWITCH_IMAGE\` with an image you build or one you trust. Community images exist, but **verify who maintains an image** before running it on a production server.
* Copy the default configuration into your mounted volume first, so you can edit it.
* Many teams build their own image from a Debian base using the same packages as above, which keeps versions under your control.

## Method 3: build from source

Building from source gives you full control and works on any distribution. The source is on GitHub at [signalwire/freeswitch](https://github.com/signalwire/freeswitch). In outline:

1. Install the build toolchain and development libraries.
2. Build and install required libraries that the release depends on (such as \`sofia-sip\` and \`spandsp\`, and others noted in the build guide).
3. Run \`./bootstrap.sh -j\`, \`./configure\`, \`make\`, and \`make install\`.
4. Create a service unit so FreeSWITCH starts on boot.

The exact dependency list changes by version, so follow the current build instructions in the official documentation.

## Open the right ports

Open only what you need, and restrict sources where possible.

| Port | Protocol | Purpose |
|---|---|---|
| 5060 | UDP and TCP | SIP for the \`internal\` profile (phones) |
| 5080 | UDP and TCP | SIP for the \`external\` profile (carriers and trunks) |
| 5061 / 5081 | TCP | SIP over TLS, if enabled |
| 16384 to 32768 | UDP | RTP audio (the default range) |
| 8021 | TCP | Event Socket (**keep this local**) |
| 7443 | TCP | WebRTC over secure WebSocket, if enabled |

Never expose the Event Socket port (8021) to the internet.

## Secure the defaults before you expose the server

The stock FreeSWITCH configuration is built for demonstration. Change these before the server is reachable from outside:

1. **Default extension password.** The sample users (1000 to 1019) share a password defined in \`vars.xml\` as \`default_password\`, which is a well-known value. Change it to a strong, unique value.
2. **Event Socket password.** In \`autoload_configs/event_socket.conf.xml\`, change the default password and restrict access to localhost with the ACL.
3. **Restrict SIP exposure.** Use firewall allow-lists for carriers and known networks. Block everything else.
4. **Add automatic blocking** of abusive sources. See [FreeSWITCH hardening with fail2ban and firewalls](/blog/freeswitch-fail2ban-firewall-hardening).
5. **Disable what you do not use**, including unused modules and demo features.

Internet-facing SIP servers are scanned constantly, often within minutes of going online. Treat security as step one, not a later task. See also [VoIP Toll Fraud Prevention: How Attacks Work and How to Stop Them](/blog/voip-toll-fraud-prevention).

## Behind NAT? Set your external addresses

If the server sits behind NAT, or has a public IP that the operating system does not know about (common on cloud platforms), set the external addresses in \`vars.xml\` so SDP and SIP headers advertise the right IP:

\`\`\`xml
<X-PRE-PROCESS cmd="set" data="external_rtp_ip=YOUR.PUBLIC.IP"/>
<X-PRE-PROCESS cmd="set" data="external_sip_ip=YOUR.PUBLIC.IP"/>
\`\`\`

Reload with \`fs_cli -x "reloadxml"\` and restart the SIP profiles as needed. NAT problems are the number one cause of one-way audio. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup) and [SIP ALG](/blog/sip-alg-what-it-is-how-to-disable).

## Make your first call

1. **Register softphone A** as extension \`1000\`. Use your server's IP as the SIP domain or server, username \`1000\`, and the password you set in \`default_password\`.
2. **Register softphone B** as extension \`1001\` with the same password.
3. **Confirm registration** on the server:

   \`\`\`bash
   fs_cli -x "sofia status profile internal reg"
   \`\`\`

4. **Call \`1001\` from \`1000\`.** Both phones should ring and carry audio in both directions.
5. **Try the echo test** by dialing \`9196\`. You should hear your own voice repeated back.

If both calls work, signaling, routing, and media are working end to end.

## Useful \`fs_cli\` commands

| Command | Purpose |
|---|---|
| \`status\` | Uptime and session counts |
| \`sofia status\` | SIP profiles and gateways |
| \`sofia status profile internal reg\` | Registered users |
| \`show channels\` | Active calls |
| \`sofia global siptrace on\` | Print SIP messages to the console |
| \`console loglevel 7\` | Increase log detail |
| \`reloadxml\` | Reload configuration |

## Troubleshooting

| Problem | Likely cause | What to try |
|---|---|---|
| Phone will not register | Wrong password, domain, or blocked port | Check \`default_password\`, port 5060, and \`sofia status profile internal reg\` |
| Calls connect but no audio | RTP ports blocked, or NAT addresses wrong | Open the RTP range and set external IPs |
| One-way audio | NAT or a router SIP ALG | Fix external IPs and disable SIP ALG |
| Calls rejected | Dialplan or user not found | Watch \`siptrace\` and check the dialplan context |
| Changes do not apply | Configuration not reloaded | \`reloadxml\`, and restart profiles if needed |

## What to do next

* **Connect to a carrier** by defining a SIP gateway and an outbound route. See [SIP trunking buyer's guide](/blog/sip-trunking-buyers-guide-2026).
* **Add call logic** with the dialplan and the Event Socket. See [the FreeSWITCH Event Socket guide](/blog/freeswitch-event-socket-esl-guide) and [FreeSWITCH Event Socket (ESL) Guide: Inbound vs Outbound Mode](/blog/freeswitch-event-socket-esl-guide).
* **Scale out** by putting Kamailio in front of several FreeSWITCH servers. See [scaling FreeSWITCH horizontally with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio) and [Kamailio basic configuration](/blog/kamailio-basic-configuration-sip-proxy-tutorial).
* **Compare it with other platforms** in [FreeSWITCH vs Asterisk vs Kamailio](/blog/freeswitch-vs-asterisk).

## Frequently asked questions

### Is FreeSWITCH free?
Yes. FreeSWITCH is open-source software. Commercial support and hosted services are available from vendors, but the software itself is free to use.

### Which operating system is best for FreeSWITCH?
Debian is the primary target for the official packages. Other distributions work, usually by building from source or using containers.

### Can I run FreeSWITCH on Ubuntu?
Yes, typically by building from source or using a container, since the official package repository targets Debian.

### How many calls can one FreeSWITCH server handle?
It depends on hardware, codecs, transcoding, and features such as recording. Measure with realistic traffic rather than relying on generic numbers. See [SIPp Tutorial: How to Load Test a SIP Server](/blog/sipp-load-testing-tutorial).

## References

* [FreeSWITCH documentation](https://developer.signalwire.com/freeswitch/)
* [FreeSWITCH source on GitHub](https://github.com/signalwire/freeswitch)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Need FreeSWITCH installed, hardened, and scaled for production?** Our [FreeSWITCH development team](/services/freeswitch-development) designs, builds, and operates production media servers.
`
  },
  {
    id: '128',
    title: 'Kamailio Basic Configuration: Build a Working SIP Proxy Step by Step',
    excerpt: 'A hands-on Kamailio tutorial: install it, understand how kamailio.cfg is structured, and build a small SIP proxy that load-balances calls across two media servers with failover.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 15, 2026',
    readTime: '7 min read',
    slug: 'kamailio-basic-configuration-sip-proxy-tutorial',
    image: 'https://images.unsplash.com/photo-1669023414180-4dcf35d943e1?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Kamailio Basic Configuration Tutorial | Controva',
    seoDescription: 'Learn Kamailio basics: install it, understand kamailio.cfg, and build a working SIP proxy that load-balances calls across two servers with health checks.',
    content: `**Kamailio** is a high-performance open-source SIP server. It does not process audio. It routes SIP signaling, which makes it ideal for load balancing, registration at scale, and securing the edge of a voice platform.

This tutorial installs Kamailio, explains how its configuration file is organized, and builds a small, working proxy that distributes calls across two media servers and fails over if one stops answering. The example is intentionally minimal so you can understand every line.

## What you will build

\`\`\`
                              +--> FreeSWITCH A (10.0.0.11)
 Caller / trunk --> Kamailio -|
                              +--> FreeSWITCH B (10.0.0.12)
\`\`\`

Kamailio will:

* Reject malformed SIP messages and runaway request loops
* Answer SIP keep-alive pings
* Pick one of two media servers for each new call (round-robin)
* Keep itself in the call path for later requests such as BYE
* Retry on the other server if the first fails
* Probe both servers with SIP OPTIONS, and stop sending calls to a dead one

## Install Kamailio on Debian or Ubuntu

\`\`\`bash
sudo apt update
sudo apt install -y kamailio
\`\`\`

Optional module packages are available separately, for example for MySQL, TLS, and WebSockets (such as \`kamailio-mysql-modules\`, \`kamailio-tls-modules\`, and \`kamailio-websocket-modules\`). You do not need them for this tutorial.

Useful commands and files:

| Item | Purpose |
|---|---|
| \`/etc/kamailio/kamailio.cfg\` | Main configuration |
| \`kamailio -c -f /etc/kamailio/kamailio.cfg\` | Check the configuration for errors |
| \`systemctl restart kamailio\` | Restart the service |
| \`kamcmd\` | Command-line tool for runtime control |
| \`journalctl -u kamailio\` | View logs |

The package ships a full-featured default configuration. Back it up, because we will replace it with a minimal one:

\`\`\`bash
sudo cp /etc/kamailio/kamailio.cfg /etc/kamailio/kamailio.cfg.orig
\`\`\`

## How kamailio.cfg is organized

The file has three kinds of content:

1. **Global parameters:** ports to listen on, number of worker processes, logging.
2. **Modules:** \`loadmodule\` lines load features, and \`modparam\` lines configure them.
3. **Routing blocks:** scripts that run as messages arrive.

| Block | When it runs |
|---|---|
| \`request_route\` | For every incoming SIP request. This is the entry point |
| \`route[NAME]\` | Your own reusable subroutines |
| \`failure_route[NAME]\` | When a relayed request fails, allowing retry |
| \`reply_route\` / \`onreply_route\` | When replies arrive |
| \`branch_route[NAME]\` | Per outgoing branch of a request |
| \`event_route[NAME]\` | On internal events |

Kamailio executes the script top to bottom for each request. \`exit\` stops processing. Learning to read this flow is most of the work.

## Step 1: define the media servers

Create the destination list used by the dispatcher module. Each line is \`set-id destination flags priority\`:

\`\`\`
# /etc/kamailio/dispatcher.list
1 sip:10.0.0.11:5060 0 0
1 sip:10.0.0.12:5060 0 0
\`\`\`

Both servers are in set \`1\`. Change the addresses to your own FreeSWITCH or other SIP servers.

## Step 2: write a minimal configuration

Replace the contents of \`/etc/kamailio/kamailio.cfg\` with the following.

\`\`\`
#!KAMAILIO

####### Global parameters #########
debug=2
log_stderror=no
fork=yes
children=4
listen=udp:0.0.0.0:5060
listen=tcp:0.0.0.0:5060

####### Modules #########
loadmodule "kex.so"
loadmodule "tm.so"
loadmodule "tmx.so"
loadmodule "sl.so"
loadmodule "rr.so"
loadmodule "pv.so"
loadmodule "maxfwd.so"
loadmodule "siputils.so"
loadmodule "xlog.so"
loadmodule "sanity.so"
loadmodule "ctl.so"
loadmodule "dispatcher.so"

modparam("ctl", "binrpc", "unix:/var/run/kamailio/kamailio_ctl")
modparam("dispatcher", "list_file", "/etc/kamailio/dispatcher.list")
modparam("dispatcher", "ds_ping_method", "OPTIONS")
modparam("dispatcher", "ds_ping_interval", 10)
modparam("dispatcher", "ds_probing_mode", 1)

####### Main routing logic #########
request_route {
    # Basic hygiene
    if (!mf_process_maxfwd_header("10")) {
        sl_send_reply("483", "Too Many Hops");
        exit;
    }
    if (!sanity_check("17895", "7")) {
        xlog("L_WARN", "Malformed SIP message from $si:$sp\\n");
        exit;
    }

    # CANCEL processing
    if (is_method("CANCEL")) {
        if (t_check_trans()) {
            route(RELAY);
        }
        exit;
    }

    # Handle retransmissions
    if (!is_method("ACK")) {
        if (t_precheck_trans()) {
            t_check_trans();
            exit;
        }
        t_check_trans();
    }

    # Requests inside an existing call (BYE, re-INVITE, ACK...)
    if (has_totag()) {
        if (loose_route()) {
            route(RELAY);
        } else {
            if (is_method("ACK")) {
                if (t_check_trans()) {
                    route(RELAY);
                }
                exit;
            }
            sl_send_reply("404", "Not here");
        }
        exit;
    }

    # Answer keep-alive pings sent to us
    if (is_method("OPTIONS") && uri == myself) {
        sl_send_reply("200", "OK");
        exit;
    }

    # In this lab only INVITE starts a call
    if (!is_method("INVITE")) {
        sl_send_reply("405", "Method Not Allowed");
        exit;
    }

    # Stay in the signaling path for the rest of the call
    record_route();

    # Pick a media server: set 1, algorithm 4 = round-robin
    if (!ds_select_dst("1", "4")) {
        send_reply("503", "No media server available");
        exit;
    }

    t_on_failure("FAILOVER");
    route(RELAY);
    exit;
}

route[RELAY] {
    if (!t_relay()) {
        sl_reply_error();
    }
    exit;
}

failure_route[FAILOVER] {
    if (t_is_canceled()) {
        exit;
    }
    # Retry on the next server for server errors or timeouts
    if (t_check_status("(500)|(503)") || (t_branch_timeout() && !t_branch_replied())) {
        if (ds_next_dst()) {
            t_on_failure("FAILOVER");
            t_relay();
            exit;
        }
    }
}
\`\`\`

This is a learning skeleton. It has no authentication, no rate limiting, and no TLS, so do not expose it to the internet as-is.

## Step 3: check and start

Always validate before restarting:

\`\`\`bash
sudo kamailio -c -f /etc/kamailio/kamailio.cfg
sudo systemctl restart kamailio
sudo systemctl status kamailio
\`\`\`

A valid configuration reports success. If not, the message points to the line with the problem.

## Step 4: test it

1. **See the health of your servers:**

   \`\`\`bash
   sudo kamcmd dispatcher.list
   \`\`\`

   Both destinations should show as active. If a media server is down, the OPTIONS probes will mark it inactive.

2. **Send a test call.** From a test user agent, or with a tool such as SIPp (\`sipp -sn uac KAMAILIO_IP:5060\`), send an INVITE to Kamailio.
3. **Watch the signaling.** Use \`sngrep\` or \`tcpdump\` to confirm that INVITEs alternate between the two servers, and that a stopped server stops receiving calls.

## How the pieces work

* **\`record_route()\`** adds Kamailio's address to the route set, so later requests like BYE come back through it. Without it, the call would bypass the proxy after setup.
* **\`loose_route()\`** follows that route set for requests inside a call.
* **\`ds_select_dst\`** chooses a destination from the dispatcher list, and **\`ds_next_dst\`** picks the next one on failure.
* **\`t_relay()\`** forwards the request statefully, so Kamailio can handle retransmissions and retries.
* **The dispatcher's OPTIONS probes** remove unhealthy servers from rotation automatically.

## Next steps toward production

A real edge needs more than this tutorial covers:

* **Authentication and access control.** Authenticate users, and allow-list carrier IP addresses.
* **Rate limiting and flood protection.** Stop scanning and registration floods.
* **TLS** for signaling.
* **Topology hiding** if you must hide internal addresses.
* **A media proxy such as rtpengine** for NAT traversal and SRTP. See [open-source SBC with Kamailio and rtpengine](/blog/open-source-sbc-kamailio-rtpengine).
* **Registration and location services** if you serve phones directly.
* **Monitoring and SIP capture** with HEP and Homer. See [VoIP monitoring](/blog/voip-monitoring-homer-hep-sip-capture).
* **A tested high-availability design** for Kamailio itself. See [Kamailio dispatcher load balancing configuration](/blog/kamailio-dispatcher-load-balancing-config).

For a deeper comparison with other platforms, read [FreeSWITCH vs Asterisk vs Kamailio](/blog/freeswitch-vs-asterisk) and [OpenSIPS vs Kamailio](/blog/opensips-vs-kamailio). To understand the role an edge like this plays, see [what a session border controller does](/blog/session-border-controller-architecture).

## Common problems

| Problem | Likely cause | Fix |
|---|---|---|
| Kamailio will not start | Syntax error or missing module | Run \`kamailio -c -f ...\` and read the message |
| \`kamcmd\` cannot connect | \`ctl\` module not loaded or wrong socket path | Check the \`ctl\` modparam and the socket directory |
| Calls fail with 503 | No active destinations | Check \`kamcmd dispatcher.list\` and media server reachability |
| BYE never reaches Kamailio | \`record_route()\` not called | Add it before relaying the INVITE |
| Calls drop or loop | Request sent back to Kamailio itself | Check destination addresses and \`maxfwd\` |

## Frequently asked questions

### What is Kamailio used for?
It is used as a SIP proxy, registrar, load balancer, and edge router. Many voice platforms put it in front of media servers such as FreeSWITCH or Asterisk.

### Does Kamailio handle audio?
No. Kamailio routes signaling only. To relay or transcode media, pair it with a media proxy such as rtpengine or use a media server behind it.

### Kamailio or OpenSIPS?
They are closely related and fill similar roles. Choose based on team experience, available modules, and community support.

### Is the default configuration good enough?
The stock configuration is a solid starting point for learning and testing, but production use needs security hardening, monitoring, and capacity planning.

## References

* [Kamailio documentation](https://www.kamailio.org/docs/)
* [Kamailio dispatcher module](https://www.kamailio.org/docs/modules/stable/modules/dispatcher.html)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Need a production-grade Kamailio edge or load balancer?** Our [Kamailio engineering team](/services/kamailio-load-balancing) designs, hardens, and operates SIP edges for platforms and carriers.
`
  },
  {
    id: '135',
    title: 'PJSIP Explained: What It Is, How It Works and When to Use It',
    excerpt: 'PJSIP is an open-source library for SIP, media and NAT traversal. See how it is built, how Asterisk uses it, a working Asterisk endpoint example, and when to choose it for your own project.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 16, 2026',
    readTime: '6 min read',
    slug: 'pjsip-explained-what-it-is-how-it-works',
    image: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'PJSIP Explained: What It Is and When to Use It | Controva',
    seoDescription: 'PJSIP is an open-source SIP and media library. Learn its architecture, how Asterisk uses it, PJSUA2, licensing, and when to choose it over alternatives.',
    content: `**PJSIP** is a free, open-source communication library written in C. It implements SIP signaling, SDP, RTP media, and the NAT traversal protocols STUN, TURN, and ICE. It is built and maintained by Teluu, and it runs on Windows, Linux, macOS, iOS, Android, and many embedded systems.

If you have used Asterisk, you have already used PJSIP without necessarily knowing it. If you are building a softphone, an embedded device, or a test tool, it is one of the most widely used SIP stacks to build on.

## What PJSIP is and what it is not

PJSIP is a **toolkit for building SIP clients and endpoints**. It is not a PBX and it is not a production SIP proxy. Where Kamailio routes signaling and FreeSWITCH handles media for calls on a server, PJSIP gives a developer the building blocks to make an application *take part* in SIP calls: register to a server, place and receive calls, send and receive audio, and punch through NAT.

That distinction matters when you choose tools:

| You want to build | PJSIP is a good fit? |
|---|---|
| A SIP softphone for desktop or mobile | Yes, this is its main use |
| A SIP client inside a device or appliance | Yes |
| A load or functional test tool that makes SIP calls | Yes |
| A SIP proxy, registrar, or load balancer | No, use Kamailio or OpenSIPS |
| A full PBX or media server | No, use FreeSWITCH or Asterisk |
| A browser-based softphone | No, browsers use WebRTC (see SIP.js or JsSIP) |

## How PJSIP is organized

PJSIP is a set of layered libraries. You can use the high-level API for speed, or drop down to lower layers for control.

* **PJLIB and PJLIB-UTIL.** Portability and utility layers: memory pools, threads, sockets, timers, and data structures.
* **PJSIP.** The SIP protocol stack: transactions, dialogs, authentication, and transports (UDP, TCP, TLS).
* **PJMEDIA.** The media stack: RTP/RTCP, codecs, conference bridge, echo cancellation, and SRTP.
* **PJNATH.** NAT traversal: STUN, TURN, and ICE.
* **PJSUA-LIB.** A high-level C API that combines the layers above into something closer to a ready-made client.
* **PJSUA2.** An object-oriented API on top, with C++ classes and bindings for languages such as Python, Java, and C# generated through SWIG.

Most application developers start with PJSUA2 or PJSUA-LIB. The reference command-line client, \`pjsua\`, is built from the same code and is excellent for testing.

## How Asterisk uses PJSIP

Asterisk's modern SIP channel driver, \`chan_pjsip\` (the \`res_pjsip\` family of modules), is built on the PJSIP library. It replaced the older \`chan_sip\` driver, which has been deprecated and removed in recent Asterisk releases. When people say "I configured PJSIP in Asterisk", they mean this driver, configured in \`pjsip.conf\`.

PJSIP configuration in Asterisk splits what \`chan_sip\` kept in one block into several objects. A minimal extension that can register looks like this:

\`\`\`ini
[transport-udp]
type=transport
protocol=udp
bind=0.0.0.0

[6001]
type=endpoint
context=default
disallow=all
allow=ulaw
auth=6001
aors=6001

[6001]
type=auth
auth_type=userpass
username=6001
password=use-a-strong-secret

[6001]
type=aor
max_contacts=1
\`\`\`

The three sections share a name but have different \`type\` values:

* **endpoint** defines call behavior: codecs, dialplan context, and which auth and AOR to use.
* **auth** holds the credentials.
* **aor** (address of record) stores where the device is currently registered.

If a phone cannot register, the usual causes are a mismatched name between the three objects, a wrong password, or a transport that does not match what the phone is sending.

## Trying PJSIP yourself

You can build the library and the \`pjsua\` test client from source:

\`\`\`bash
git clone https://github.com/pjsip/pjproject.git
cd pjproject
./configure
make dep && make
\`\`\`

Then register to a SIP server from the command line:

\`\`\`bash
./pjsip-apps/bin/pjsua-* \\
  --id sip:6001@your-server.example \\
  --registrar sip:your-server.example \\
  --realm "*" --username 6001 --password your-secret
\`\`\`

Replace the server name and credentials with your own. The \`pjsua\` console lets you call, answer, hold, and transfer from the keyboard, which makes it a fast way to reproduce a customer's SIP problem.

## Features worth knowing

* **Transports:** UDP, TCP, and TLS for signaling.
* **Media security:** SRTP, including key exchange through SDES and DTLS-SRTP.
* **NAT traversal:** ICE with STUN and TURN, which is the main reason PJSIP-based clients behave better behind home and mobile networks. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup) for how these fit together.
* **Codecs:** G.711, G.722, GSM, iLBC, Speex, and others built in, with Opus available through an integration. Codecs with patent licensing, such as G.729, are not bundled for free use.
* **Audio processing:** echo cancellation, a conference bridge, and a flexible sound-device layer.
* **Video:** supported through external codec libraries.
* **Multiple accounts, presence, and instant messaging.**

## Licensing

PJSIP is dual licensed. It is available under the GNU GPL version 2, and Teluu also offers commercial licenses. If you ship PJSIP inside a closed-source product, check which license applies to you before release. This is a legal question rather than a technical one, so involve whoever handles licensing in your company.

## Common problems with PJSIP projects

1. **Calling PJSIP from threads it did not create.** PJSIP expects threads that use its API to be registered with it. Forgetting this causes crashes that look random.
2. **Mobile background behavior.** iOS and Android limit what an app can do in the background, so incoming calls usually need push notifications rather than a persistent registration.
3. **One-way audio.** Almost always NAT. Enable ICE and TURN, and check that the SDP carries the addresses you expect. Our [guide to what SIP is and how it works](/blog/what-is-sip-protocol-how-it-works) explains the signaling that carries them.
4. **Codec mismatch.** A call that connects but has no audio, or fails at 488, often means the two sides share no codec.
5. **TLS build issues.** TLS needs an SSL library such as OpenSSL available when you build.

## PJSIP vs the alternatives

| Library | Best known for |
|---|---|
| **PJSIP** | Broad platform support, a complete media and NAT stack, used inside Asterisk |
| **Sofia-SIP** | The SIP stack inside FreeSWITCH, a signaling library without a media layer |
| **Linphone / liblinphone** | A full open-source softphone and SDK |
| **baresip** | A small, modular SIP user agent |
| **SIP.js / JsSIP** | SIP over WebSocket and WebRTC in the browser |

For a native mobile or desktop softphone, PJSIP is a common first choice because it covers signaling, media, and NAT traversal in one place.

## Frequently asked questions

### Is PJSIP free?
It is open source under GPL version 2, and a commercial license is available from Teluu for products that cannot use the GPL.

### Is PJSIP the same thing as Asterisk?
No. PJSIP is a library. Asterisk is a PBX that uses the PJSIP library inside its \`chan_pjsip\` driver.

### Can PJSIP act as a SIP server?
It is designed as a client and endpoint toolkit. For a production proxy, registrar, or load balancer, use a server such as Kamailio or OpenSIPS.

### Does PJSIP support WebRTC?
PJSIP is a native library. Browser calling uses the browser's WebRTC stack, usually with a JavaScript SIP library and a gateway, such as in our [WebRTC to SIP gateway guide](/blog/webrtc-to-sip-gateway-architecture).

### Which languages can I use?
The core is C. PJSUA2 provides C++ classes and bindings for languages including Python, Java, and C#.

## References

* [PJSIP documentation](https://docs.pjsip.org/)
* [PJSIP source on GitHub](https://github.com/pjsip/pjproject)
* [PJSIP project site](https://www.pjsip.org/)
* [Asterisk documentation](https://docs.asterisk.org/)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Need a softphone, SIP client, or test tooling built on PJSIP?** Our engineers can help you [hire VoIP developers](/services/hire-voip-developers) for a defined project or ongoing support.
`
  },
  {
    id: '136',
    title: 'What Is a DID (Direct Inward Dialing)? A Plain-English Guide',
    excerpt: 'A DID is a phone number that rings a specific person, queue or system directly. Here is how direct inward dialing works over SIP, the types of numbers, how to route them, and what to check before you buy.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 17, 2026',
    readTime: '6 min read',
    slug: 'what-is-a-did-direct-inward-dialing-explained',
    image: 'https://images.unsplash.com/photo-1631248244253-eb4d7cfead9f?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'What Is a DID? Direct Inward Dialing Explained | Controva',
    seoDescription: 'A DID is a phone number that routes straight to a person or system. How direct inward dialing works over SIP, number types, routing, porting and pitfalls.',
    content: `A **DID**, or **Direct Inward Dialing** number, is a phone number that lets outside callers reach a specific person, department, or system on your phone network directly, without going through a receptionist or an operator.

Outside North America you will also see it called **DDI** (Direct Dial-In). The idea is the same: one connection to the phone network can carry many individual numbers, and each number can be sent to a different destination.

## Why DIDs exist

In the old phone system, each external number needed its own physical line. A company with 50 employees who each wanted a direct number needed 50 lines, or it published one main number and an operator transferred every call.

Direct inward dialing solved this. The carrier delivers a call together with the number that was dialed, and the company's phone system uses that information to send the call to the right place. On older digital trunks (PRI), the carrier sent the last few digits of the dialed number. With SIP trunking, the full number arrives in the call setup message.

## How a DID works over SIP

When someone dials one of your DID numbers:

1. The caller's carrier routes the call to the carrier that owns the number.
2. That carrier sends a **SIP INVITE** to your SIP trunk, with the dialed number in the request line and the \`To\` header.
3. Your phone system, such as a PBX, FreeSWITCH, Asterisk, or a Kamailio and media server setup, reads the number.
4. A routing rule maps that number to a destination: an extension, ring group, queue, IVR menu, voicemail, or an AI voice receptionist.

The key point is that **one SIP trunk can carry hundreds of DIDs**. You pay per number, not per line, and you can change where each one goes in software at any time. For more on how the INVITE carries the dialed number, see our [guide to what SIP is and how it works](/blog/what-is-sip-protocol-how-it-works).

## Types of numbers

| Type | What it is | Typical use |
|---|---|---|
| **Local** | A number tied to a geographic area code | Local presence, branch offices |
| **Toll-free** | 800, 888, 877 and similar | Customer service lines, where the called party pays for the call |
| **International** | Numbers in other countries | Serving customers abroad without a local office |
| **Vanity** | A memorable pattern, such as digits that spell a word | Marketing |

Availability and rules differ by country, and some countries require local proof of address or presence for a number.

## Routing a DID: examples

The routing logic lives in your phone system. Here is a simple FreeSWITCH dialplan entry that sends one DID to extension 1001:

\`\`\`xml
<extension name="did-5551234567">
  <condition field="destination_number" expression="^(\\+?1?5551234567)$">
    <action application="transfer" data="1001 XML default"/>
  </condition>
</extension>
\`\`\`

The same idea in an Asterisk dialplan:

\`\`\`ini
exten => 5551234567,1,Dial(PJSIP/6001)
\`\`\`

Real systems add time-of-day rules, holiday routing, failover to a second destination, and queues. Our [FreeSWITCH vs Asterisk comparison](/blog/freeswitch-vs-asterisk) covers how the two platforms handle this kind of logic.

### Format your numbers consistently

The most common DID bug is a format mismatch. Carriers may deliver the same number as \`+15551234567\`, \`15551234567\`, or \`5551234567\`. If your routing rule expects only one of those, calls will fail to match and fall through to a default or a failure. Normalize inbound numbers to the **E.164** format (a plus sign, country code, and number, up to 15 digits) before matching.

## What to check before you buy DIDs

* **Coverage.** Does the provider offer numbers in the area codes and countries you need?
* **Trunk capacity.** DIDs are numbers; **concurrent call channels** limit how many calls can happen at once. Make sure channels match your peak traffic.
* **Pricing model.** Typically a monthly fee per number plus per-minute inbound charges, with different rates for toll-free. Compare total cost, not just the headline per-number price.
* **Redundancy.** Can the provider send calls to a primary and backup SIP destination?
* **Number porting.** Can you bring your existing numbers, and how long does it take?
* **Emergency calling (911).** Outbound emergency calls need a registered location for the number making the call.
* **Caller ID and STIR/SHAKEN.** If you place outbound calls from your DIDs, the carrier needs to attest that you own them. See our [STIR/SHAKEN Attestation Levels A, B and C Explained](/blog/stir-shaken-attestation-levels).
* **Text messaging.** If you want SMS on a number, US business messaging needs registration. Read our [10DLC registration guide](/blog/10dlc-registration-guide).

Our DID provider evaluation checklist walks through these questions in more detail.

## Porting numbers

Porting means moving a number from one carrier to another while keeping the number. A few practical rules:

1. **Do not cancel the old service first.** Cancelling before the port completes can lose the number.
2. Gather the account details your current carrier has on file, such as the account number, the exact service address, and a billing name that matches.
3. Expect the process to take days or longer, and to depend on the carrier and the type of number.
4. Plan a cutover so that calls are answered during the switch. Our [Migrating from Avaya to a Cloud Phone System: A Planning Guide](/blog/avaya-to-cloud-phone-system-migration-guide) covers this in depth.

## DID vs other terms people confuse it with

* **DID vs extension.** An extension is an internal number. A DID is an external number. A DID can point at an extension.
* **DID vs trunk.** A trunk is the connection to the carrier. DIDs are numbers carried over it.
* **DID vs virtual number.** A virtual number is a number not tied to a physical line. A DID delivered over SIP is effectively a virtual number.
* **DID vs main number.** A main number is the published front door. DIDs give individuals or functions their own door.

## Common problems

| Symptom | Likely cause |
|---|---|
| Calls to a DID get a fast busy or reorder tone | The number is not routed on your side, or the trunk is unreachable |
| Calls reach the wrong place | Number format mismatch or an overlapping routing rule |
| Calls work but some fail at peak times | Not enough concurrent channels |
| Calls ring but audio is missing | NAT or codec issues, not the DID itself |

## Frequently asked questions

### Is a DID the same as a phone number?
A DID is a phone number delivered to your phone system by a carrier so that calls can be routed to specific destinations. Any external number you receive this way is a DID.

### How many DIDs can one SIP trunk have?
Many. The number of simultaneous calls is limited by your channel count, not by how many numbers you hold.

### Can I forward a DID to a mobile phone?
Yes. Your phone system can route the call out over the trunk to any number, though you need enough outbound channels and should check the added cost per call.

### Can I get a DID in another country?
Often, yes. Rules differ by country, and some require local documentation.

### Do I need a DID for each employee?
No. Many companies give DIDs only to people or teams who need a direct line and use extensions for everyone else.

## References

* [ITU-T E.164: international public telecommunication numbering plan](https://www.itu.int/rec/T-REC-E.164)
* [RFC 3966: The tel URI for Telephone Numbers](https://datatracker.ietf.org/doc/html/rfc3966)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)

---

**Building routing for many numbers, tenants, or an AI receptionist?** Our [custom VoIP development](/services/custom-voip-development) team designs DID routing, number porting workflows, and carrier integrations.
`
  },
  {
    id: '137',
    title: 'Migrating from Avaya to a Cloud Phone System: A Planning Guide',
    excerpt: 'Moving off Avaya is mostly a planning exercise. This guide covers what to inventory, three migration paths, the parts that usually cause trouble, number porting, 911, testing, and a cutover plan with a rollback.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 18, 2026',
    readTime: '8 min read',
    slug: 'avaya-to-cloud-phone-system-migration-guide',
    image: 'https://images.unsplash.com/photo-1784652852605-6945598f2af3?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Avaya to Cloud Migration: Planning Guide | Controva',
    seoDescription: 'Plan an Avaya to cloud phone migration: inventory, migration paths, phones, call flows, number porting, 911, testing and a safe cutover with rollback.',
    content: `Many organizations are moving off Avaya systems to cloud phone platforms. Some are driven by support lifecycles and aging hardware, others by cost, remote work, or the need to integrate voice with modern software.

The technology move is usually easier than people expect. What causes trouble is what nobody wrote down: years of custom call flows, special devices, and integrations that still quietly keep the business running. This guide is about finding those things before cutover, not after.

*A note on scope:* Avaya's product lines differ (Avaya Aura, IP Office, and contact center products have different architectures and lifecycles), and dates change. Check your own release's lifecycle and support status directly in Avaya's support documentation rather than relying on a general article.

## Why organizations migrate

* **Support and lifecycle.** Older releases and hardware eventually leave vendor support.
* **Hardware and maintenance cost.** On-site servers, gateways, and phones need replacing and servicing.
* **Flexibility.** Staff want to use softphones and mobile apps from anywhere.
* **Integration.** Modern CRM, ticketing, and AI tools expect APIs.
* **Vendor and licensing uncertainty.** Avaya went through a Chapter 11 restructuring in 2023, and some customers use the occasion to reassess their long-term plans.

## Step 1: Inventory everything

Start with a complete list. Most failed migrations skipped this.

| Category | What to capture |
|---|---|
| **Users and phones** | Extensions, phone models, digital vs SIP vs analog, softphones |
| **Numbers** | Every DID, toll-free number, and main number, plus the carrier and trunk type |
| **Trunks** | PRI, SIP trunks, gateways, channel counts, peak concurrency |
| **Call flows** | Hunt groups, coverage paths, auto-attendants, queues |
| **Contact center** | Skills, queues, routing logic, reporting, agent tools |
| **Voicemail** | Mailboxes, greetings, retention needs |
| **Call recording** | What is recorded, where it is stored, retention rules |
| **Special devices** | Fax, door phones, overhead paging, alarm lines, elevator phones |
| **Integrations** | CTI, CRM screen pops, dialers, reporting tools |
| **Emergency calling** | How 911 is routed and how locations are set |

For Avaya contact center environments, document the call-flow scripting (for example, vectors in Communication Manager) and any CTI applications. These are the logic that does not move automatically.

## Step 2: Choose a migration path

There are three common approaches.

### Path A: Replace everything with a cloud platform

You move users, numbers, and call flows to a hosted communications platform in waves, then retire the Avaya system. This is the cleanest end state and the right choice when your call flows are simple and you want to stop maintaining servers.

### Path B: Hybrid coexistence

You connect the cloud platform to the existing system with SIP trunks, so some users are on the new platform while others remain on Avaya. Calls between the two flow over the trunk. This reduces risk because you can move in small groups, and you keep a working fallback. It needs careful numbering and routing so calls do not loop.

A session border controller usually sits between the two environments to normalize signaling, as described in our [session border controller guide](/blog/session-border-controller-architecture).

### Path C: Rebuild on an open platform

If your business depends on custom routing, a bespoke contact center, or deep integrations, you may be better served by building on open-source telephony such as FreeSWITCH and Kamailio than by forcing that logic into a standard product. This takes more engineering but gives you full control. Our [custom VoIP development](/services/custom-voip-development) team designs migrations of this type.

| | Path A: Cloud | Path B: Hybrid | Path C: Open platform |
|---|---|---|---|
| Speed | Fastest for simple setups | Gradual | Slowest to start |
| Risk | Higher at cutover | Lowest | Depends on scope |
| Custom logic | Limited to the product | Stays on Avaya until moved | Fully custom |
| Best for | Standard office telephony | Large or complex estates | Platforms and contact centers with unique needs |

## Step 3: Deal with the hard parts early

### Phones

Avaya digital and proprietary phones cannot simply be pointed at another platform. Some SIP-capable models can be re-provisioned for other systems, subject to model and firmware, while others cannot. Plan to replace phones, use softphones, or both, and verify each model before you budget.

### Call flows

Recreate each call flow on the new platform and test it with real scenarios: after-hours, holidays, overflow, and the "what happens if nobody answers" path. These edge cases are what staff notice first.

### Contact center and reporting

If you run a contact center, plan queue logic, skills, agent tools, wallboards, and historical reporting as their own workstream. Reports finance or operations rely on may need to be rebuilt.

### Voicemail and recordings

Decide what to migrate and what to archive. Recordings may have legal retention requirements, so keep access to them even after the old system is gone.

### Integrations

CTI links to a CRM or dialer often depend on the old system's interfaces. Identify each one, find out what the new platform offers, and test it before cutover.

### Emergency calling

Make sure 911 works exactly as required on the new platform, including the location information sent with each call. In the US, direct-dial 911 and dispatchable location rules apply. See our E911 compliance guide.

## Step 4: Check your network

Voice quality depends on the network far more than on the phone system. Before moving users:

* **Bandwidth.** Plan roughly 80 to 100 kbps per G.711 call including network overhead, less with compressed codecs. Our [Codec Selection for Voice AI: Why Opus is Replacing G.711 in Modern Pipelines](/blog/opus-vs-g711-codec-voice-ai) explains the trade-offs.
* **Latency, jitter, and loss.** Common targets are one-way delay under about 150 ms, low jitter, and packet loss well under 1 percent. Read our guides on [VoIP latency](/blog/voip-latency-causes-and-fixes) and [quality testing](/blog/voip-quality-testing-mos-jitter-packet-loss).
* **QoS.** Mark voice traffic and prioritize it on switches, routers, and any WAN links.
* **Firewalls and NAT.** Make sure the new platform's signaling and media can pass through, and turn off SIP ALG on routers if it interferes. See our [SIP ALG guide](/blog/sip-alg-what-it-is-how-to-disable).

## Step 5: Port numbers last and carefully

Number porting is often the longest lead-time item, so start the paperwork early, but cut over numbers only when the new system is ready.

1. Build and test the new platform using temporary numbers or forwarded calls.
2. Submit port requests with accurate account details.
3. Keep the old service active until the port completes.
4. Schedule the port for a quiet time and have the old trunk ready as a fallback.

If you are also moving from PRI to SIP, our [The Complete Buyer's Guide to SIP Trunking Providers in 2026](/blog/sip-trunking-buyers-guide-2026) explains the sequence.

## Step 6: Pilot, cut over in waves, and keep a rollback

A safe pattern:

1. **Pilot.** Move a small, tolerant group first, such as the IT team, and collect feedback for a week or two.
2. **Waves.** Move departments in planned batches, avoiding peak business periods.
3. **Training and communication.** Tell staff what changes, when, and who to contact.
4. **Hypercare.** Have engineers watching for issues in the days after each wave.
5. **Rollback.** For each wave, define what "failed" means and how to switch back, for example by re-pointing a trunk or restoring a forwarding rule.
6. **Decommission last.** Keep the old system available until you are confident, then retire it.

## Common migration mistakes

* Skipping the inventory and discovering a fax line or door phone after cutover.
* Treating number porting as an afterthought.
* Not testing call flows beyond the happy path.
* Underestimating contact center reporting.
* Cutting over everyone at once with no fallback.
* Forgetting emergency calling.

## Frequently asked questions

### Can I keep my Avaya phones?
Sometimes. It depends on the phone model, its firmware, and the target platform. Check each model rather than assuming. Plan for a replacement budget in case.

### How long does an Avaya migration take?
It depends on size and complexity. A small office with simple call flows can move quickly, while a large estate with a contact center is a multi-phase project. A written plan with waves gives a more reliable estimate than a general number.

### Do I have to migrate everyone at once?
No. A hybrid approach with SIP trunks between the old and new systems lets you move in stages and keep a fallback.

### What happens to my phone numbers?
They can be ported to the new platform. Do not cancel the old service until the port completes.

### Do I need an SBC?
For hybrid coexistence or complex interoperability, an SBC is often the safest way to connect the two environments and normalize signaling.

## References

* [Avaya support documentation (check lifecycle information for your release)](https://support.avaya.com/)
* [RFC 3261: SIP: Session Initiation Protocol](https://datatracker.ietf.org/doc/html/rfc3261)
* [ITU-T G.114: One-way transmission time](https://www.itu.int/rec/T-REC-G.114)

---

**Planning a move off Avaya, or a phased PBX-to-cloud migration?** [Hire VoIP developers](/services/hire-voip-developers) to design and run the migration with you.
`
  },
  {
    id: '138',
    title: 'What Is a Virtual Phone Number and How Does It Work?',
    excerpt: 'A plain-English guide to virtual numbers: how calls are routed, local versus toll-free, texting rules, verification limits and what to check before you buy.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 19, 2026',
    readTime: '5 min read',
    slug: 'virtual-phone-number-how-it-works',
    image: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Virtual Phone Number: What It Is and How It Works | Controva',
    seoDescription: 'A virtual phone number is not tied to a SIM or a copper line. Learn how it works, the types, what it can and cannot do, and how to choose one for your business.',
    content: `**A virtual phone number is a real telephone number that is not tied to a physical line or a SIM card.** Calls to it are received by a provider's system and forwarded wherever you choose: a mobile, a desk phone, a softphone app, a call queue or your own software.

To the caller it looks and dials like any other number. The difference is entirely in what happens after they press call.

## How a call to a virtual number travels

1. A caller dials your number from any phone.
2. The public phone network routes the call to the carrier that holds that number.
3. The carrier hands it to your provider, usually over SIP (the signaling protocol behind most internet calling).
4. The provider applies your rules: business hours, menu options, forwarding order.
5. The call rings on your chosen device over the internet or the mobile network.

Because step 4 is software, you can change where calls go without changing the number. Our [guide to DID numbers](/blog/what-is-a-did-direct-inward-dialing-explained) explains the telephone-company side of this in more detail.

## Types of virtual numbers

| Type | Looks like | Good for |
| --- | --- | --- |
| Local | A city or area code | Looking present in a specific market |
| Toll-free | 800, 888, 877 in the US; 0800 in the UK | National support and sales lines |
| Mobile | A mobile-style number | Texting, in countries that offer it |
| International | Another country's code | Serving customers abroad without an office there |

A local number does not mean you have a local office, so do not present it as one in your business listings.

## What a virtual number can do

- Ring several people at once or one after another.
- Play a menu, or send callers to a queue.
- Route by time of day, so evenings go to voicemail or an [AI receptionist](/services/ai-receptionist).
- Record calls, where the law allows and callers are told.
- Track which advert or page produced a call (see [how call tracking works](/blog/call-tracking-how-it-works)).

## Limits to check before you buy

**Text messaging is not automatic.** A number that takes voice calls may not send or receive SMS. In the US, business texting from a ten-digit number also requires [10DLC registration](/blog/10dlc-registration-guide).

**Verification codes may not arrive.** Many banks and apps refuse to send one-time codes to internet-based numbers. Keep a mobile number for account security.

**Emergency calling needs an address.** An internet number does not know where you are. Providers must hold a registered address for emergency calls, and you need to keep it current.

**Ownership matters.** Confirm in writing that you can move (port) the number to another provider if you leave.

## Choosing a provider

- Which countries and area codes are available?
- Is porting in and out supported, and what does it cost?
- Is SMS included, and who handles registration?
- How are minutes billed, and is forwarding to a mobile charged separately?
- Is there an API, if you need the number to talk to your CRM?
- What happens to calls if your internet connection fails?

The last question is the one people forget. A good setup has a fallback, such as forwarding to a mobile when your devices are unreachable.

## Setting one up: a practical order

1. **Decide what the number is for.** A sales line, a support line and a personal work number need different call handling.
2. **Choose the number type and area.** Pick where your customers are, not where you are.
3. **Write down the call flow.** Who rings first, for how long, and what happens after hours.
4. **Buy or port the number.** Porting an existing number keeps your customers' saved contacts working.
5. **Register what needs registering.** Emergency address, caller name and business texting.
6. **Test from outside.** Call from a mobile on another network, during and outside business hours.

## Example: a two-person service business

A small repair company might publish one local number. During the day it rings both owners' mobiles for twenty seconds. If neither answers, the caller hears a short greeting and leaves a message that arrives as text and audio. In the evening the same number goes straight to an after-hours greeting with an emergency option. Nothing about the number changes between these; only the rules do.

## Keeping the number reputable

Numbers used for high volumes of short outbound calls can be labelled as spam by call-screening systems. Use separate numbers for separate purposes, identify yourself at the start of calls, honour opt-outs, and check periodically how your number appears on other people's phones. Our guide to [fixing spam labels](/blog/caller-id-reputation-spam-likely-fix) explains what to do if it happens.

## When off-the-shelf is not enough

A hosted app is the right choice for most small teams. It stops being enough when you need thousands of numbers, custom routing from your own data, or numbers built into a product you sell. At that point you work with a carrier's SIP trunks directly. Controva builds that layer: see our [custom VoIP development](/services/custom-voip-development) service.

## Frequently asked questions

### Is a virtual number the same as a VoIP number?
The terms are used almost interchangeably. "VoIP number" describes how calls are carried, and "virtual number" describes the fact that it is not tied to a line.

### Can I use a virtual number on my mobile?
Yes. You can forward calls to your mobile or answer them in the provider's app.

### Will the person I call see the virtual number?
If you call from the provider's app or system, you can normally present the virtual number, provided the provider has verified your right to use it.
`
  },
  {
    id: '139',
    title: 'SIPp Tutorial: How to Load Test a SIP Server',
    excerpt: 'A hands-on SIPp guide: your first test call, ramping call rate and concurrency, scenarios with authentication, and the metrics that reveal the real limit.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 20, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'sipp-load-testing-tutorial',
    image: 'https://images.unsplash.com/photo-1759661990336-51bd4b951fea?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIPp Tutorial: SIP Load Testing Step by Step | Controva',
    seoDescription: 'Use SIPp to load test FreeSWITCH, Asterisk or Kamailio: basic commands, call rate and concurrency, authentication, media, and how to read the results.',
    content: `**SIPp is a free, open-source tool that generates SIP calls so you can measure what your platform handles before customers find out for you.** Test only systems you own or have permission to test, and never aim load at a provider's network.

## Your first call

SIPp has built-in scenarios. \`uac\` places calls and \`uas\` answers them.

\`\`\`bash
sipp -sn uac 192.0.2.10:5060 -s 1000 -m 1
\`\`\`

\`-s\` is the number dialed and \`-m\` is the total number of calls. Get one clean call before adding load.

## Controlling load

\`\`\`bash
sipp -sn uac 192.0.2.10:5060 -s 1000 \\
  -r 10 -l 300 -d 30000 -m 5000 \\
  -trace_err -trace_stat
\`\`\`

| Option | Meaning |
| --- | --- |
| \`-r\` | New calls per second |
| \`-l\` | Maximum simultaneous calls |
| \`-d\` | Call duration in milliseconds |
| \`-m\` | Stop after this many calls |

Concurrency is roughly call rate multiplied by duration: 10 calls per second held for 30 seconds is 300 concurrent calls. Test rate and concurrency separately, because they stress different things. Signaling load follows the rate, while media and memory follow concurrency.

## Authentication and custom flows

Built-in scenarios do not answer authentication challenges. Write an XML scenario that expects the \`401\` or \`407\`, then resends the request with credentials:

\`\`\`xml
<recv response="401" auth="true"></recv>
\`\`\`

The next \`send\` includes \`[authentication]\`, and you pass \`-au\` and \`-ap\` on the command line.

## Include media

A signaling-only test flatters your server. Use an RTP playback scenario (for example the built-in \`uac_pcap\`) or \`-rtp_echo\` on the answering side, and use the same codecs and encryption as production. Transcoding and SRTP change the result dramatically.

## What to watch

On the SIPp side: failed calls, retransmissions and response time. On the server: CPU per core, memory, file descriptors, UDP receive errors and packet loss. Capture a few calls and check audio quality at peak, as described in [quality testing](/blog/voip-quality-testing-mos-jitter-packet-loss).

## A sensible method

1. Establish a baseline with one call.
2. Ramp in steps and hold each step for several minutes.
3. Note where retransmissions first appear. That is your early warning.
4. Find the failure point, then plan capacity well below it.
5. Repeat after every significant change.

Run the load generator on a separate machine, and make sure it is not the bottleneck.

## Feeding different numbers and accounts

Real traffic does not dial one number from one account. SIPp can read values from a CSV file with \`-inf\`, and your scenario refers to columns as \`[field0]\`, \`[field1]\` and so on:

\`\`\`
SEQUENTIAL
1001;secret-a;2001
1002;secret-b;2002
\`\`\`

This exercises lookups, authentication and routing the way production does, and exposes database bottlenecks that a single repeated number hides behind caching. Use test accounts only, and remove them afterwards.

## Test registrations too

For many platforms, registration load is what fails first, especially after an outage when every device reconnects at once. Write a registration scenario and run it at a high rate alongside your call test.

## Common testing mistakes

- Running SIPp on the same machine as the server.
- Testing only signaling and then sizing for calls with media.
- Using a different codec from production.
- Stopping after a short burst, which misses memory growth and log-disk problems.
- Forgetting firewall connection tracking limits, which can drop packets long before the PBX is busy.

A soak test of several hours at normal peak is a useful companion to the short stress test.

## Reading the Results

The statistics file records successful and failed calls, the current rate and response times over time. Plot failures and retransmissions against call rate for each step of the ramp. The useful figure is not the highest rate reached but the highest rate held for several minutes with no rise in retransmissions.

Record the server version, configuration, hardware and scenario with every result. A number without them cannot be compared with next month's run. Keep the scenario files in version control next to the server configuration.

## Protect Yourself While Testing

Point test calls at a destination inside your lab, such as an echo extension, and disable outbound carrier routes on the test system. A scenario that accidentally dials through a live trunk can place thousands of billable calls in minutes.

## Fixing what you find

Typical fixes are raising system limits, removing unnecessary transcoding, moving recordings to faster storage, tuning database lookups and scaling out behind a proxy. See [scaling FreeSWITCH with Kamailio](/blog/freeswitch-horizontal-scaling-kamailio).

Controva runs load tests and capacity planning as part of [enterprise VoIP DevOps](/services/enterprise-voip-devops), with fixes on the [FreeSWITCH](/services/freeswitch-development) and [Kamailio](/services/kamailio-load-balancing) layers.

## Frequently asked questions

### How many calls should I test?
Start from your expected busy-hour peak and test well above it to leave headroom.

### Why does SIPp report failures while the server looks idle?
Check the scenario first: an unexpected response counts as a failure. \`-trace_err\` shows what arrived.
`
  },
  {
    id: '140',
    title: 'SIP Ports 5060, 5061 and RTP: What to Open on Your Firewall',
    excerpt: 'The ports behind a VoIP call, the default RTP ranges of common platforms, and firewall rules that let calls through without inviting scanners in.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 21, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'sip-ports-5060-5061-rtp-firewall',
    image: 'https://images.unsplash.com/photo-1584169417032-d34e8d805e8b?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP Ports 5060, 5061 and RTP Firewall Guide | Controva',
    seoDescription: 'Which ports SIP and RTP use, defaults for Asterisk and FreeSWITCH, WebRTC and TURN ports, and how to open them without exposing your PBX.',
    content: `**SIP signaling normally uses port 5060 over UDP or TCP, and 5061 for TLS. Voice travels separately as RTP on a range of UDP ports.** Both have to get through, or calls fail or go silent.

## Port reference

| Purpose | Port | Protocol |
| --- | --- | --- |
| SIP | 5060 | UDP and TCP |
| SIP over TLS | 5061 | TCP |
| RTP, Asterisk default (\`rtp.conf\`) | 10000 to 20000 | UDP |
| RTP, FreeSWITCH default | 16384 to 32768 | UDP |
| STUN and TURN | 3478 | UDP and TCP |
| TURN over TLS | 5349 | TCP |
| WebSocket SIP | Configurable | TCP |

Providers and vendors sometimes use other ports, so confirm with yours. A media relay such as rtpengine has its own configurable range.

## Why RTP needs a range

Each call leg uses its own port for audio, plus the next one for RTCP statistics unless the two are multiplexed. Size the range for your peak concurrent calls with plenty of spare, and make the firewall match the platform setting exactly.

## Firewall rules that are safe

1. Allow SIP **only from your provider's signaling addresses** and your own office or VPN addresses.
2. Allow the RTP range from your provider's media addresses, or widely if they are not published.
3. Never expose management ports (event socket 8021, AMI 5038, web admin) to the internet.
4. Drop everything else and log it.

An example with \`nftables\`, using placeholder addresses:

\`\`\`bash
nft add rule inet filter input ip saddr 198.51.100.0/24 udp dport 5060 accept
nft add rule inet filter input udp dport 16384-32768 accept
\`\`\`

## Is changing port 5060 worth it?

Moving SIP to a different port cuts noise from automated scanners, but it is not protection. Anyone scanning properly will find it. Rely on address filtering, strong passwords, TLS and [fail2ban](/blog/freeswitch-fail2ban-firewall-hardening).

## Roaming users

If phones connect from changing addresses, you cannot filter by IP. Require TLS, use long random secrets, limit registration attempts, and consider a VPN. Put a proxy or session border controller in front so the PBX is never directly exposed.

## Router features that break things

SIP ALG and similar "helpers" rewrite packets and cause failed registrations and [one-way audio](/blog/one-way-audio-voip-causes-fixes). Disable them.

## Test

From outside the network, place a call and capture both SIP and RTP. An open port that nothing listens on tells you little, so test with real calls.

## How much of an RTP range do you need?

Allow at least two ports per call leg, and remember that a call passing through your server has two legs, so roughly four ports per concurrent call when RTP and RTCP use separate ports. For 200 concurrent calls that is about 800 ports, comfortably inside the default ranges, with room for ports that are briefly held after calls end.

## Cloud firewalls

On cloud servers there are usually two firewalls: the provider's security group and the host's own. Both must allow the traffic. A rule that exists in one but not the other produces exactly the symptoms people blame on the PBX.

## Check what is listening

\`\`\`bash
ss -lunp | grep -E '5060|5061'
ss -ltnp | grep -E '5060|5061|8021|5038'
\`\`\`

If a management port shows a public address such as \`0.0.0.0\`, bind it to localhost or block it. After changing rules, confirm from an external host that the management ports are closed, and place inbound and outbound test calls.

## Symptoms and the Port Behind Them

| What you see | Check |
| --- | --- |
| Phone never registers | SIP port blocked, wrong transport, or DNS |
| Registers, but no incoming calls | Router closed the mapping; enable keep-alives |
| Call connects with no audio | RTP range blocked or private address advertised |
| Audio stops on some calls only | RTP range in the firewall narrower than the server's |
| TLS phones fail after a renewal | Certificate, not the port |

The fourth row is easy to miss. If the platform uses 16384 to 32768 and the firewall allows only the first few thousand, calls work until traffic grows and then fail apparently at random.

## Write the Rules Down

Keep a short table of every open port, who it is open to and why. Review it when a provider changes addresses or an office moves, and remove rules nobody can explain.

## Get the edge right

A badly exposed SIP port is one of the fastest ways to lose money to [toll fraud](/blog/voip-toll-fraud-prevention). Controva designs hardened edges with [Kamailio and session border control](/services/kamailio-load-balancing) and audits existing platforms through [VoIP DevOps](/services/enterprise-voip-devops).

## Frequently asked questions

### Do I need to port-forward 5060?
Only if your PBX is behind NAT and the provider sends calls to it without a registration keeping the path open.

### Does SIP use TCP or UDP?
Both are standard. UDP is common, TCP helps with large messages, and TLS runs over TCP.
`
  },
  {
    id: '141',
    title: 'WebRTC ICE Connection Failed: How to Debug It',
    excerpt: 'When a WebRTC call never connects, ICE is usually the reason. How to see which candidates were found, test your TURN server and fix common faults.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 22, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'webrtc-ice-connection-failed',
    image: 'https://images.unsplash.com/photo-1616587226960-4a03badbe8bf?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'WebRTC ICE Connection Failed: How to Fix | Controva',
    seoDescription: 'Diagnose ICE failures with candidate logging and webrtc-internals, force TURN to test it, and fix firewall, credential and server configuration faults.',
    content: `**"ICE failed" means the two sides could not find any working network path between them.** ICE tries candidate addresses in pairs; failure means none of the pairs got through.

## The candidate types

| Type | Meaning |
| --- | --- |
| \`host\` | A local network address |
| \`srflx\` | Your public address, discovered with STUN |
| \`relay\` | An address on a TURN server that relays media |

If you never see \`relay\` candidates, TURN is not working, and users behind strict firewalls will fail.

## Log what happens

\`\`\`javascript
pc.addEventListener("icecandidate", (e) => {
  if (e.candidate) console.log(e.candidate.type, e.candidate.protocol);
});
pc.addEventListener("iceconnectionstatechange", () => {
  console.log("ice:", pc.iceConnectionState);
});
\`\`\`

In Chrome, \`chrome://webrtc-internals\` shows candidates, checked pairs and the selected one. Firefox has \`about:webrtc\`.

## Force the relay to test TURN

\`\`\`javascript
const pc = new RTCPeerConnection({
  iceServers: [{ urls: "turns:turn.example.com:5349", username, credential }],
  iceTransportPolicy: "relay",
});
\`\`\`

If this fails, the fault is your TURN server or credentials, not the client's network.

## Common causes

1. **No TURN server.** STUN alone cannot get through every NAT.
2. **Expired credentials.** Time-limited TURN credentials must be generated fresh and server clocks kept in sync.
3. **UDP blocked.** Offer TURN over TCP and TLS, ideally also on port 443.
4. **Wrong public address on the server.** A TURN or media server behind NAT must advertise its external IP (\`external-ip\` in coturn).
5. **Relay port range closed** in the cloud firewall.
6. **Candidates lost in signaling.** With trickle ICE, make sure candidates are delivered and applied after the remote description is set.

## Failures mid-call

Networks change, for example from Wi-Fi to mobile. Watch for \`disconnected\` or \`failed\` and perform an ICE restart (\`pc.restartIce()\` followed by a new offer).

## Verify the server

See the [coturn setup guide](/blog/coturn-stun-turn-server-setup). Monitor the share of calls that use relay and that fail to connect.

## Reading the statistics

To confirm which path a working call used, or why none worked, inspect candidate pairs:

\`\`\`javascript
const stats = await pc.getStats();
stats.forEach((r) => {
  if (r.type === "candidate-pair") {
    console.log(r.state, r.nominated, r.localCandidateId, r.remoteCandidateId);
  }
});
\`\`\`

Pairs stuck in \`in-progress\` or ending \`failed\` with no \`succeeded\` entry mean packets are not getting through. No pairs at all usually means remote candidates never arrived, which is a signaling bug.

## Testing a TURN server on its own

The WebRTC project's public Trickle ICE sample page lets you enter a TURN URL and credentials and shows which candidates come back. Use temporary credentials for this, never your long-term secret. A \`relay\` candidate means the server accepted you and allocated a port; an authentication error points to the credential mechanism.

## Capture it in production

Record the final ICE state, selected candidate types and protocol for every call. When a customer reports a failure you can then tell at once whether their network blocked UDP, whether TURN was reachable, or whether the call failed for another reason entirely.

## A coturn Starting Point

Most failures trace back to a few settings:

\`\`\`
listening-port=3478
tls-listening-port=5349
external-ip=203.0.113.10/10.0.0.10
min-port=49152
max-port=65535
use-auth-secret
static-auth-secret=<long random string>
realm=turn.example.com
cert=/etc/coturn/fullchain.pem
pkey=/etc/coturn/privkey.pem
\`\`\`

The \`external-ip\` line gives the public address and then the private one. It is needed on cloud servers that only see a private address on their interface. Open the listening ports and the whole relay range in every firewall in front of the server.

## Temporary Credentials

With \`use-auth-secret\`, your backend creates a username containing an expiry time and a password derived from the shared secret:

\`\`\`javascript
const username = \`\${Math.floor(Date.now() / 1000) + 3600}:user42\`;
const credential = crypto.createHmac("sha1", secret)
  .update(username).digest("base64");
\`\`\`

The secret stays on the server. The browser receives only a pair that stops working after an hour.

## Reading the Pattern of Failures

If everyone fails, suspect signaling or server configuration. If only users on one corporate or hotel network fail, suspect blocked UDP and test TURN over TLS. If calls connect and then drop after a few minutes, look at credential lifetime and NAT timeouts.

## What the States Mean

| \`iceConnectionState\` | Meaning |
| --- | --- |
| \`checking\` | Candidate pairs are being tried |
| \`connected\` | A working pair was found, checks may continue |
| \`completed\` | Checking has finished |
| \`disconnected\` | Packets stopped arriving, often briefly |
| \`failed\` | No pair works |
| \`closed\` | The connection was shut down |

Do not tear the call down on \`disconnected\`. Give it a few seconds, since it often recovers, and restart ICE only if it does not or if it moves to \`failed\`.

## Get it fixed

Intermittent connection failures are hard to reproduce without the right logging. Controva diagnoses and hardens live deployments through [WebRTC development](/services/webrtc-development-usa), or you can [hire WebRTC developers](/services/hire-webrtc-developers).

## Frequently asked questions

### Why does it work on my network but not the client's?
Their firewall is stricter. Test with relay forced and TLS.

### Is STUN enough?
It works for many users and fails for enough of them to matter.
`
  },
  {
    id: '142',
    title: 'Voicemail to Text: How Transcription Works and How to Build It',
    excerpt: 'From carrier features to building your own: how voicemail transcription works, why phone audio is hard, privacy rules to check, and a working design for a PBX.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Nov 23, 2026',
    readTime: '5 min read',
    slug: 'voicemail-to-text-transcription',
    image: 'https://images.unsplash.com/photo-1753161618072-47595bed770f?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Voicemail to Text: How It Works and How to Build | Controva',
    seoDescription: 'How voicemail to text works on phones and business systems, why accuracy varies, what to check for privacy, and how to add it to Asterisk or FreeSWITCH.',
    content: `**Voicemail to text converts a recorded message into written text using speech recognition, then delivers it by app, email or message.** It lets you triage messages in seconds, search them, and push them into the systems where work happens.

## Three ways to get it

1. **Your mobile carrier or handset.** Many phones offer built-in or carrier voicemail transcription. It is the easiest option for a personal line. Availability depends on your carrier, device and language.
2. **A hosted business phone service.** Most cloud phone systems include transcription, sometimes on higher plans.
3. **Your own PBX plus a speech-to-text API.** This suits teams that run Asterisk or FreeSWITCH, need data to stay in a particular place, or want the text inside their own software.

## Why phone transcription is imperfect

Phone audio is often sampled at 8 kHz, which drops high-frequency detail that helps separate similar sounds. Add background noise, speakerphones, accents and names the model has never seen, and errors appear in exactly the parts you care about: names, numbers and addresses.

Practical habits that help:

- Keep the original audio one click away from the text.
- Use a recognition model tuned for telephone audio.
- Supply hint words such as product names and staff names, if the service supports it.
- Never act automatically on a transcribed phone number or account number without a check.

Our [Deepgram vs Whisper for Streaming Speech Recognition in Voice Agents](/blog/deepgram-vs-whisper-streaming-asr) covers what to evaluate.

## A design for Asterisk or FreeSWITCH

1. The PBX records the message to a file.
2. An event or script fires when the message is saved.
3. A small worker service sends the audio to the speech-to-text engine.
4. The text, the caller ID and a link to the audio are delivered to email, chat or your CRM.
5. The result is logged, and failures are retried.

Keep transcription in a separate worker. If the speech service is slow or down, voicemail itself must still work.

A minimal worker looks like this, with \`transcribe\` and \`notify\` standing in for the services you choose:

\`\`\`python
import pathlib

def handle_message(audio_path, caller, mailbox):
    audio = pathlib.Path(audio_path).read_bytes()
    try:
        text = transcribe(audio)
    except Exception:
        text = "(Transcription unavailable. Listen to the recording.)"
    notify(mailbox, caller=caller, text=text, recording=audio_path)
\`\`\`

In Asterisk, \`voicemail.conf\` offers hooks such as \`externnotify\` and a configurable mail command. In FreeSWITCH you can subscribe to voicemail events over the [event socket](/blog/freeswitch-event-socket-esl-guide).

## Making the text useful

Once you have text, small additions save real time:

- A one-line summary at the top of the notification.
- Detection of urgency words, so urgent messages are flagged.
- A callback task created in the CRM against the matching contact.
- Search across all messages.

## Privacy and compliance

A voicemail can contain health details, payment information or other sensitive data. Before sending audio to any service, check:

- Where it is processed and how long it is kept.
- Whether your audio is used to train models, and how to opt out.
- For US healthcare, whether the vendor will sign a business associate agreement. See [HIPAA-compliant VoIP](/blog/hipaa-compliant-voip-requirements-architecture).
- For UK and EU callers, your lawful basis and retention period under data protection law.

## Choosing a transcription engine

Test candidates on your own recordings, not on the vendor's demo. Take thirty real messages with different accents, noise levels and message lengths, and check four things: names, phone numbers, addresses and your product terms. Also note how long each result takes and what happens with silence or a hang-up, since many "messages" are only a second of background noise.

Self-hosted speech models are an option when audio must not leave your network. They need capacity planning and someone to maintain them, so weigh that against a hosted API.

## Delivering the result well

The notification should be readable on a locked phone screen. Put the caller's name or number first, then a one-line summary, then the full text and a link to the audio. Avoid attaching the recording to email if it may contain sensitive data; a link that requires sign-in is safer and can expire.

## Handling failures

- Retry temporary errors a few times with increasing delays.
- Never delete the original recording until delivery is confirmed.
- Send the notification even when transcription fails, so no message is silently lost.
- Alert someone when the failure rate rises, for example after an expired API key.

## Cost control

Transcription is usually billed by audio length. Skip recordings shorter than a couple of seconds, set a maximum message length on the PBX, and keep an eye on unusual spikes, which can indicate abuse of your voicemail boxes.

## Getting it built

If you want transcription inside your own phone system or product, Controva can design the recording, processing and delivery pipeline as part of [AI voice agent development](/services/ai-voice-agents-usa), or connect it to your existing tools through [telecom API and middleware](/services/telecom-api-middleware) work.

## Frequently asked questions

### Is voicemail to text accurate?
It is usually good enough to tell who called and why. Treat names and numbers as unverified until you check the audio.

### Can old voicemails be transcribed?
If you still have the audio files, yes. Run them through the same worker in a batch.

### Does the caller need to consent?
A caller leaving a message knows it is being recorded, but rules about processing and storing that data still apply. Get legal advice for regulated industries.
`
  },
  {
    id: '143',
    title: 'FreeSWITCH ESL With Python: Originate, Monitor and Control Calls',
    excerpt: 'Working Python patterns for FreeSWITCH\'s event socket: connecting, running API commands, listening to call events, originating calls and handling reconnects.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Nov 24, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'freeswitch-esl-python-examples',
    image: 'https://images.unsplash.com/photo-1762242298589-582f5f6c3fb1?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'FreeSWITCH ESL Python Examples | Controva',
    seoDescription: 'Python examples for the FreeSWITCH Event Socket Library: connect, run commands, subscribe to call events, originate calls and keep it secure.',
    content: `**The Event Socket Library (ESL) lets your Python code control FreeSWITCH: run commands, receive call events and steer live calls.** This guide shows practical patterns. For the protocol itself, start with our [event socket guide](/blog/freeswitch-event-socket-esl-guide).

## Get a client library

FreeSWITCH ships Python bindings in its \`libs/esl\` directory, and there are pure-Python libraries as well. The examples use the official \`ESL\` module.

## Connect safely

The event socket is configured in \`event_socket.conf.xml\` and listens on port 8021 by default. Change the default password, bind to localhost or a private address, and apply an access list. Anyone who reaches this socket can make calls on your account.

\`\`\`python
import os
import ESL

con = ESL.ESLconnection("127.0.0.1", "8021", os.environ["ESL_PASSWORD"])
if not con.connected():
    raise SystemExit("Could not connect to FreeSWITCH")

print(con.api("status").getBody())
\`\`\`

## Listen for call events

\`\`\`python
con.events("plain", "CHANNEL_ANSWER CHANNEL_HANGUP_COMPLETE")

while con.connected():
    event = con.recvEvent()
    if not event:
        continue
    print(
        event.getHeader("Event-Name"),
        event.getHeader("Unique-ID"),
        event.getHeader("Hangup-Cause"),
    )
\`\`\`

Subscribe only to events you use. Subscribing to everything on a busy system creates a lot of work for no benefit.

## Originate a call

\`\`\`python
job = con.bgapi(
    "originate",
    "{origination_caller_id_number=15551234567}user/1001 &park()",
)
print(job.getHeader("Job-UUID"))
\`\`\`

Use \`bgapi\` for anything slow. The result arrives later as a \`BACKGROUND_JOB\` event, so your program is not blocked while a phone rings.

Never build an originate string from unchecked user input. Validate numbers against a strict pattern and an allow-list of destinations.

## Production habits

- **Reconnect** with a backoff when the socket drops.
- **Keep handlers fast.** Push slow work such as database writes to a queue.
- **Track calls by UUID**, not by caller number.
- **Expect events out of order** across different calls.
- **Log every command** your service issues.

## Inbound or outbound mode

In *inbound* mode your program connects to FreeSWITCH, which suits dashboards, dialers and monitoring. In *outbound* mode the dialplan connects each call to your server through the \`socket\` application, which suits per-call logic such as custom IVRs.

## Control a live call

Once you have a call's UUID, API commands act on it:

\`\`\`python
con.api("uuid_transfer", f"{uuid} 5000 XML default")
con.api("uuid_record", f"{uuid} start /var/recordings/{uuid}.wav")
con.api("uuid_getvar", f"{uuid} caller_id_number")
con.api("uuid_kill", uuid)
\`\`\`

Check the reply body: commands return \`+OK\` or \`-ERR\`, and ignoring errors is a common cause of "it works sometimes".

## Tag calls so you can find them

Set your own variable at originate time and it will appear on later events:

\`\`\`python
con.bgapi("originate",
    "{my_campaign=renewals,ignore_early_media=true}user/1001 &park()")
\`\`\`

In event handlers, read it with \`event.getHeader("variable_my_campaign")\`. This is far more reliable than matching on phone numbers.

## Structure for a real service

Separate three things: a connection manager that reconnects and resubscribes, an event dispatcher that hands events to workers, and your business logic. Keep call state in a store that survives a restart, and on startup ask FreeSWITCH for current channels (\`show channels as json\`) so you can rebuild your picture after a crash.

## A Reconnecting Event Loop

Put connection, subscription and recovery together so a FreeSWITCH restart does not silently stop your service:

\`\`\`python
import os, time
import ESL

def run(handle):
    delay = 1
    while True:
        con = ESL.ESLconnection("127.0.0.1", "8021", os.environ["ESL_PASSWORD"])
        if not con.connected():
            time.sleep(delay)
            delay = min(delay * 2, 30)
            continue
        delay = 1
        con.events("plain", "CHANNEL_HANGUP_COMPLETE")
        while con.connected():
            event = con.recvEvent()
            if event:
                handle(event)

def on_hangup(event):
    print(event.getHeader("Unique-ID"),
          event.getHeader("variable_billsec"),
          event.getHeader("Hangup-Cause"))

run(on_hangup)
\`\`\`

Events that happen while you are disconnected are not replayed. For anything that must be complete, such as billing, treat call detail records as the source of truth and ESL events as the live view.

## Testing Without Making Real Calls

Originate to the built-in \`park\` or \`echo\` applications on a local test extension, and keep your event handling in plain functions that accept a dictionary. You can then unit test the logic with recorded event data, with no switch running at all.

## Checking Background Job Results

A \`bgapi\` command only tells you it was queued. To learn whether the originate worked, subscribe to \`BACKGROUND_JOB\` and match the job ID:

\`\`\`python
con.events("plain", "BACKGROUND_JOB")
job_id = con.bgapi("originate", "user/1001 &park()").getHeader("Job-UUID")

while con.connected():
    event = con.recvEvent()
    if event and event.getHeader("Job-UUID") == job_id:
        print(event.getBody())   # +OK <uuid> or -ERR <reason>
        break
\`\`\`

Handle the \`-ERR\` reasons you expect, such as a busy or unregistered user, and record the rest for review instead of retrying blindly. Put a limit on attempts per number, so that a fault in your own code cannot ring the same person over and over.

## Where this leads

ESL is the usual foundation for [call queues](/blog/mod-callcenter-freeswitch-queues), dialers, click-to-call and voice AI bridges. If you want it built and load tested, see [FreeSWITCH development](/services/freeswitch-development), or connect it to your business systems through [telecom API middleware](/services/telecom-api-middleware).

## Frequently asked questions

### Is ESL the only way to integrate?
No. \`mod_xml_curl\` fetches configuration over HTTP, described in [FreeSWITCH Event Socket (ESL) Guide: Inbound vs Outbound Mode](/blog/freeswitch-event-socket-esl-guide).

### Can several programs connect at once?
Yes. Each gets the events it subscribed to.
`
  },
  {
    id: '146',
    title: 'Voice Activity Detection and Turn Detection in Voice AI',
    excerpt: 'The part of a voice agent that decides when to speak: VAD, silence-based endpointing, semantic turn models, and how to tune them without cutting people off.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Nov 27, 2026',
    readTime: '5 min read',
    slug: 'voice-ai-turn-detection-vad-endpointing',
    image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Voice Activity and Turn Detection Explained | Controva',
    seoDescription: 'How voice activity detection, endpointing and semantic turn detection decide when a caller has finished speaking, and how to tune them for phone calls.',
    content: `**Voice activity detection (VAD) answers "is someone speaking right now?" Turn detection answers the harder question, "have they finished?"** A voice agent that gets the second one wrong either interrupts people or leaves awkward silences.

## The three layers

| Layer | What it decides | Typical method |
| --- | --- | --- |
| VAD | Speech or not speech, in short frames | Energy thresholds or a small neural model |
| Endpointing | The utterance has ended | Silence longer than a set time |
| Semantic turn detection | The thought is complete | A model that reads the words, the audio, or both |

**VAD** runs on frames of a few tens of milliseconds. Simple detectors compare loudness to a threshold and struggle with noise. Neural detectors, such as the open-source Silero VAD, are far better at separating speech from traffic, keyboards and music.

**Endpointing** waits for silence. It is easy to build and has an obvious trade-off: a short wait feels quick but cuts off slow speakers, while a long wait feels sluggish.

**Semantic turn detection** looks at content. "My account number is four two seven..." is clearly unfinished even after a pause. "Yes, that's right." is complete almost immediately. Using meaning lets the agent wait longer only when it should.

## Why phone calls are harder

- Narrowband 8 kHz audio gives the detector less to work with.
- Speakerphones and car kits feed the agent's own voice back, which can look like the caller speaking.
- Packet loss creates false gaps. See [jitter buffers](/blog/voip-jitter-buffer-explained).
- Background voices trigger detection even when the caller is silent.

Echo cancellation and noise suppression belong before the VAD, not after it.

## Tuning that works

1. **Set the silence threshold by dialogue step.** After "What is your date of birth?" allow longer pauses. After a yes-or-no question, respond fast.
2. **Require a minimum speech length** before treating sound as an interruption, so a cough does not stop the agent.
3. **Handle backchannels.** "Uh-huh" and "okay" while the agent talks usually mean "go on", not "stop".
4. **Start work early.** Begin preparing a reply on a likely end of turn and discard it if the caller continues.
5. **Measure on real calls.** Label a few hundred recordings and count false cut-offs and slow responses separately.

Interrupting the agent is its own topic, covered in [barge-in detection](/blog/barge-in-detection-voice-ai-agents).

## What to measure

- **False cut-off rate:** how often the agent starts while the caller is still mid-thought.
- **Response delay:** time from the caller's last word to the agent's first sound.
- **Missed interruption rate:** how often the agent keeps talking over someone.

Improving one of these often worsens another, so look at all three together. The rest of the delay budget comes from recognition, the language model and speech synthesis, described in [VoIP Latency: Causes, Acceptable Limits (G.114) and How to Reduce It](/blog/voip-latency-causes-and-fixes).

## A worked example

Suppose an agent asks, "Can I have your order number?" The caller says "Sure, it's A," pauses to find the email, then reads six digits. A fixed half-second silence rule would fire during the pause, and the agent would respond to "Sure, it's A".

Better behaviour combines signals. The dialogue state says a number is expected. The words so far do not contain a complete number. So the agent waits longer, perhaps with a quiet "take your time" if the silence grows. Once six digits arrive and match the expected pattern, it can respond almost immediately.

## Settings you will usually find

Most voice frameworks expose some version of these:

- **Activation threshold:** how confident the detector must be that a frame is speech.
- **Minimum speech duration:** filters out clicks and coughs.
- **Silence duration:** how long before an utterance is considered ended.
- **Prefix padding:** audio kept from just before speech starts, so first syllables are not clipped.

Change one at a time and replay the same recordings, otherwise you cannot tell what helped.

## Logging that makes tuning possible

Record timestamps for speech start, speech end, the end-of-turn decision and the first audio of the reply. With those four you can separate "the detector waited too long" from "the model was slow", which look identical to a caller but need completely different fixes.

## Build or configure?

Voice frameworks ship sensible defaults, and you should start with them. Custom work pays off when your callers are unusual: elderly patients, noisy job sites, drivers, or people reading long reference numbers. Controva tunes and builds these pipelines as part of [AI voice agent development](/services/ai-voice-agents-usa).

## Frequently asked questions

### Is VAD the same as speech recognition?
No. VAD only detects that speech is present. Recognition turns it into words.

### What silence threshold should I start with?
Start from your framework's default, then adjust using recordings from your own callers. There is no single correct value.

### Can a speech-to-speech model handle turns itself?
Many include server-side turn detection with adjustable settings. You still need to test it on phone audio.
`
  },
  {
    id: '150',
    title: 'How to Choose a Business Phone System for a Small Business',
    excerpt: 'A practical buying guide for small teams: which type of system fits, the features that matter, the costs people miss and the questions to ask before signing.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 01, 2026',
    updated: 'Jan 02, 2027',
    readTime: '4 min read',
    slug: 'business-phone-system-small-business-guide',
    image: 'https://images.unsplash.com/photo-1758873268528-af4613d099b6?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Business Phone System: A Small Business Guide | Controva',
    seoDescription: 'Compare cloud, on-premise and hybrid business phone systems, the features small teams actually use, hidden costs, and a checklist to use before signing.',
    content: `**For most small businesses the right phone system is a hosted (cloud) service with softphone apps and, if wanted, a few desk phones.** You pay per user, the provider runs the servers, and you manage it from a web page. Running your own system makes sense in narrower cases.

## The three options

| Type | Who runs it | Fits |
| --- | --- | --- |
| Cloud (hosted PBX) | Provider | Small teams, remote staff, no telephony skills in-house |
| On-premise PBX | You | Sites with unreliable internet or strict control needs |
| Hybrid | Shared | Keeping existing equipment while adding cloud features |

A PBX (private branch exchange) is simply the system that connects your extensions to each other and to the outside world.

## Features small teams actually use

- A main number with a short menu.
- Ring groups or a queue so calls are not lost.
- Business hours and holiday routing.
- Voicemail delivered to email, ideally with [transcription](/blog/voicemail-to-text-transcription).
- A mobile app that shows the business number on outgoing calls.
- Call history and simple reports on missed calls.

Buy for these first. Features like advanced analytics can be added later.

## Costs people miss

- Charges for extra numbers, toll-free minutes and international calls.
- Desk phones, headsets and possibly new network switches.
- Call recording or transcription sold as add-ons.
- Fees for porting numbers or for leaving early.
- Time: someone has to write down how calls should flow.

Ask for a quote that includes your real usage, not just the per-seat headline price.

## Check your internet first

Each active call uses roughly 80 to 100 kbps in each direction with the common G.711 codec. Bandwidth is rarely the problem on a modern connection. Delay, jitter and packet loss are. Test during busy hours, prioritise voice traffic on your router, and turn off [SIP ALG](/blog/sip-alg-what-it-is-how-to-disable).

## Plan for outages

- What happens to incoming calls if your office internet fails?
- Can calls fail over to mobiles automatically?
- Do critical devices depend on a phone line, such as alarms or lifts?
- Is the emergency calling address correct for each location?

UK businesses still on traditional lines should read our [PSTN switch-off guide](/blog/uk-pstn-switch-off-2027-business-guide).

## Checklist before you sign

1. Can you keep your existing numbers, and take them with you later?
2. What is the contract length and notice period?
3. Where is support, and how fast do they respond?
4. Is there an API or a ready integration with your CRM?
5. Are calls encrypted?
6. Can you trial it with a real number first?

## Map your calls before you shop

Spend half an hour writing down a week's calls: who calls, why, when, and who should answer. Most small businesses find three or four reasons cover nearly everything, and that a large share of calls arrive at predictable times. That list tells you what to configure and stops a salesperson's feature list from deciding for you.

## A simple starting setup

- One public number.
- A short greeting with no more than three menu options, or none at all for a very small team.
- A ring group for general calls, with a time limit.
- A clear fallback: voicemail with transcription, or an answering service.
- A separate after-hours message that says when you will call back.

Review it after a month using the missed-call report, and change what the numbers suggest.

## Rollout tips

Run the new system on a temporary number first. Ask one or two staff to use it for a week, including from home and on mobile data. Print a one-page sheet showing how to transfer, park and pick up calls, since these are the things people forget. Schedule number porting for a quiet day and keep the old service active until you have received test calls on the new one.

## Who Looks After It

Name one person who adds and removes users, updates holiday greetings and holds the provider login. Remove access the day someone leaves, turn on two-factor sign-in for the admin portal and keep international dialing off unless it is needed. Small systems are rarely broken into through clever attacks; old accounts and weak passwords are the usual way in.

## When to go custom

If you need call routing driven by your own database, many tenants, per-minute billing control, or telephony inside a product you sell, off-the-shelf services start to fight you. That is where [custom VoIP development](/services/custom-voip-development) pays off, or [hiring VoIP developers](/services/hire-voip-developers) to extend an open-source platform such as FreeSWITCH or Asterisk.

## Frequently asked questions

### Do I need desk phones?
No. Many teams use headsets and apps. Desk phones still suit reception and shared areas.

### Can I keep my current number?
In most cases yes, through porting. Do not cancel the old service until the port completes.

### How long does setup take?
A small hosted system can be configured quickly. Porting numbers is usually the slowest part.
`
  },
  {
    id: '154',
    title: 'Call Tracking Explained: How to Know Which Marketing Makes the Phone Ring',
    excerpt: 'Unique numbers, dynamic number insertion, attribution limits, recording consent and keeping your local SEO intact, explained for business owners and developers.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 05, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'call-tracking-how-it-works',
    image: 'https://images.unsplash.com/photo-1790614108104-337c880ec536?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Call Tracking: How It Works and How to Set It Up | Controva',
    seoDescription: 'How call tracking uses unique and dynamic numbers to attribute phone calls to ads and pages, how to protect local SEO, and when to build your own.',
    content: `**Call tracking assigns different phone numbers to different sources, then records which number each caller dialed.** It tells you whether a call came from a search advert, a flyer, a directory listing or a particular page of your website.

## Two methods

**Static numbers.** One number per channel: one on the van, one on the billboard, one in a directory. Simple and reliable, and the only option offline.

**Dynamic number insertion (DNI).** A script on your website swaps the displayed number for one from a pool, based on how the visitor arrived. Because each active visitor can see a different number, a call can be matched to a visit, including the campaign and landing page.

## How DNI works

1. A visitor arrives with campaign parameters or a referrer.
2. Your script asks the tracking service for a number.
3. The service reserves one from the pool and stores the visit details against it.
4. The page shows that number.
5. When it is dialed, the service looks up the reservation, forwards the call to you and logs the match.

The pool must be large enough for your traffic. If numbers are reused too quickly, a late caller gets credited to the wrong visit.

## Protect your local SEO

Search engines and directories compare your business name, address and phone number across the web. Do not replace your main number in directory listings or your business profile with random tracking numbers. Keep your real number in the page's HTML and structured data, and let the script change only what the visitor sees.

## What to record

- Source, medium, campaign and landing page.
- Time, duration and whether the call was answered.
- Whether it became a lead or a sale, fed back from your CRM.

A list of calls is interesting. Calls linked to outcomes change budget decisions.

## Recording and consent

Call recording laws differ. Some US states require consent from everyone on the call, and UK and EU rules require a lawful basis and clear notice. Read the call recording compliance guide and announce recording at the start. Limit who can listen, and delete recordings on a schedule.

## Limits

- A person who saves your number and calls next week may not be attributed.
- Visitors who block scripts see the default number.
- Attribution shows what preceded a call, not what caused it.

## A minimal build, step by step

If you do build your own, the core is small:

1. Buy a handful of numbers on a SIP trunk and store them in a table.
2. Add an endpoint your website calls with the visitor's campaign details. It reserves a free number for a set period and returns it.
3. Configure the PBX so any call to a pool number looks up the current reservation.
4. Forward the call to your real line and write a record linking call and visit.
5. Release reservations when they expire.

The hard parts come later: handling a pool that runs out, filtering spam calls, and feeding outcomes back from the CRM.

## Reading the reports sensibly

Count **answered** calls of a minimum length, not just dials. A source that produces many ten-second calls may be attracting the wrong people, or your team may be missing them. Look at missed calls by hour: fixing when nobody picks up is often worth more than changing where you advertise.

## Offline channels

Give each print piece, vehicle or sign its own static number. Keep a simple register of which number is where and when the campaign ran, so the data still makes sense a year later. Retire numbers slowly, because old flyers stay in kitchen drawers for a long time.

## Tell Your Team What It Is For

Staff sometimes worry that tracked and recorded calls are a way of watching them. Say what is measured, who can listen and how long recordings are kept. Used well, the data shows when more people are needed on the phones and which questions the website should answer, both of which help the people taking the calls.

## Buy or build

A hosted tracking service is right for most businesses. Building your own is worth it when you manage tracking for many clients, want data kept in your own systems, or need it inside a CRM you already run. The pieces are a pool of numbers on a SIP trunk, a small routing service, and an API to your CRM. Controva builds exactly this as [telecom API and middleware](/services/telecom-api-middleware) work.

## Frequently asked questions

### Does call tracking affect call quality?
It adds a forwarding step. With a decent provider the effect is not noticeable.

### Can callers see that a number is a tracking number?
No. It behaves like any other number.

### How many numbers do I need?
It depends on how many visitors are on your site at once and how long each reservation lasts. Providers normally size the pool from your traffic.
`
  },
  {
    id: '155',
    title: 'One-Way Audio in VoIP: Causes and How to Fix It',
    excerpt: 'The call connects but only one person can hear. Here is how to find which direction is failing, why it happens and the fix for each cause.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 06, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'one-way-audio-voip-causes-fixes',
    image: 'https://images.unsplash.com/photo-1589903308904-1010c2294adc?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'One-Way Audio in VoIP: Causes and Fixes | Controva',
    seoDescription: 'Why one side of a VoIP call cannot hear the other: NAT, SIP ALG, blocked RTP ports, wrong SDP addresses and codecs, with a step-by-step diagnosis.',
    content: `**One-way audio almost always means media (RTP) packets are being sent to an address or port that cannot receive them.** The call connects because signaling (SIP) works. The voice travels separately, and that path is broken in one direction.

## Find which direction fails

Note who cannot hear whom. If the outside party cannot hear you, look at how your packets leave and what address you advertise. If you cannot hear them, look at what address they were told and what your firewall blocks.

## The usual causes

**1. A private address in the SDP.** The \`c=\` line in the call setup says where to send audio. If it shows \`192.168.x.x\` or \`10.x.x.x\` to someone on the internet, their packets go nowhere. Configure the external address on the PBX or media server.

**2. SIP ALG on the router.** It rewrites SIP messages, often badly. Turn it off: [how to disable SIP ALG](/blog/sip-alg-what-it-is-how-to-disable).

**3. Blocked UDP ports.** The firewall allows 5060 but not the RTP range. See [SIP and RTP ports](/blog/sip-ports-5060-5061-rtp-firewall).

**4. NAT mapping.** Phones behind strict NAT need symmetric RTP handling on the server, or STUN and TURN. See [How to Set Up a coturn STUN/TURN Server for WebRTC and VoIP](/blog/coturn-stun-turn-server-setup).

**5. Codec or encryption mismatch.** One side sends SRTP while the other expects plain RTP, or codecs are negotiated inconsistently.

**6. Hardware.** A muted headset or the wrong audio device. Check before blaming the network.

## Diagnose in four steps

1. Capture the call:
\`\`\`bash
sngrep
tcpdump -i any -w call.pcap udp
\`\`\`
2. Read the SDP in the INVITE and the 200 OK. Note each side's IP and port.
3. Check whether RTP is flowing in both directions, and to the addresses in the SDP.
4. Where packets stop is where the problem is.

[SDP explained](/blog/sdp-offer-answer-explained) decodes the lines.

## Fixes by platform

| Platform | Settings to check |
| --- | --- |
| Asterisk (PJSIP) | \`external_media_address\`, \`local_net\`, \`rtp_symmetric\`, \`direct_media=no\` |
| FreeSWITCH | \`ext-rtp-ip\`, \`ext-sip-ip\`, NAT ACLs |
| Kamailio | A media relay such as rtpengine, correct NAT detection |
| Router | SIP ALG off, RTP range forwarded if the PBX is inside |

## Audio that drops after a while

If audio works and then stops, suspect NAT timeouts, session timer re-invites that change media details, or a firewall state expiring. Capture across the moment it happens.

## Reading the SDP: an example

Suppose the INVITE sent by your PBX contains:

\`\`\`
c=IN IP4 192.168.1.20
m=audio 16402 RTP/AVP 0 101
\`\`\`

and the far end is on the public internet. It has just been told to send audio to a private address, so its packets will never arrive. You will hear nothing while they hear you fine. Setting the external media address so the \`c=\` line shows your public IP fixes it.

## Cases that are easy to miss

- **Early media:** audio before answer works, then stops at answer because the 200 OK carries a different address.
- **Hold and resume:** a re-INVITE changes the media direction to \`sendonly\` or \`inactive\` and never changes it back.
- **Transfers:** media is redirected directly between two parties that cannot reach each other.
- **Multiple network interfaces or VPNs:** the server picks the wrong interface for one destination.

## A quick isolation test

Route the call through an echo test on your own server (\`Echo()\` in Asterisk or the \`echo\` application in FreeSWITCH). If you hear yourself, your path to the server works in both directions, and the fault lies between the server and the other party. That halves the search space in under a minute.

## The Settings in Practice

For an Asterisk server behind NAT, the public address goes on the transport and the symmetry options on the endpoint:

\`\`\`ini
[transport-udp]
external_media_address=203.0.113.10
external_signaling_address=203.0.113.10
local_net=10.0.0.0/8

[100]
rtp_symmetric=yes
direct_media=no
\`\`\`

These lines are added to your existing sections. In FreeSWITCH, set \`ext-rtp-ip\` and \`ext-sip-ip\` on the Sofia profile. Reload, place a new call and check the \`c=\` line again before declaring it fixed.

## Keep a Good Capture

Once audio works, save a capture of one successful call from each site. The next time someone reports silence, comparing the addresses and codecs with the known good call usually shows the difference in minutes.

## When it keeps coming back

Intermittent one-way audio across many sites usually points to an architecture problem: media going direct between networks that cannot reach each other. Putting a session border controller or media relay in the path fixes the class of problem. Controva designs that with [Kamailio and rtpengine](/services/kamailio-load-balancing), and troubleshoots live platforms through [VoIP DevOps](/services/enterprise-voip-devops).

## Frequently asked questions

### Is one-way audio a bandwidth problem?
Rarely. Low bandwidth causes choppy audio in both directions, not complete silence in one.

### Why only on some calls?
Different routes and carriers offer different addresses and codecs. Compare a good and a bad capture.
`
  },
  {
    id: '156',
    title: 'DTMF Not Working? RFC 4733, SIP INFO and In-Band Explained',
    excerpt: 'Callers press 1 and nothing happens. The three ways key presses travel, why mismatches break menus and how to find and fix the fault.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 07, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'dtmf-not-working-rfc4733-sip-info-inband',
    image: 'https://images.unsplash.com/photo-1785666660723-577a49478600?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'DTMF Not Working in VoIP: Causes and Fixes | Controva',
    seoDescription: 'Why menu key presses fail on VoIP calls: the three DTMF methods, how to check SDP, settings for Asterisk and FreeSWITCH, and how to debug.',
    content: `**DTMF failures usually happen because two sides are using different methods to send key presses.** There are three, and they are not interchangeable.

## The three methods

| Method | How it travels | Notes |
| --- | --- | --- |
| RFC 4733 (formerly RFC 2833) | Special event packets in the RTP stream | The usual choice |
| SIP INFO | In signaling messages | Used by some systems and gateways |
| In-band | As actual tones in the audio | Reliable only with uncompressed codecs such as G.711 |

Compressed codecs distort tones, so in-band digits sent over them are often missed or doubled.

## Check what was negotiated

In the SDP, RFC 4733 support looks like this:

\`\`\`
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-16
\`\`\`

The number 101 is a common choice, not a fixed one. If one side offers \`telephone-event\` and the other does not answer with it, the event method is not agreed for that call.

## Settings

**Asterisk (PJSIP endpoint):**

\`\`\`ini
dtmf_mode=rfc4733
\`\`\`

Other values include \`inband\`, \`info\` and \`auto\`.

**FreeSWITCH:** the SIP profile has a \`dtmf-type\` setting (\`rfc2833\`, \`info\` or \`none\`). For in-band digits from a legacy trunk, the \`start_dtmf\` application detects tones in audio.

## Debug it

1. Capture the call.
2. Press a few keys and filter for \`rtpevent\` or \`sip.Method == "INFO"\`.
3. If you see neither, the digits are probably tones in the audio.
4. Compare what you send with what the far end expects.

## Other causes

- A transcoding hop or media relay that drops event packets.
- Both in-band and event digits sent, producing doubled input.
- A softphone or app set to a different method than the server.
- An IVR that only listens after its prompt finishes.

## Carriers and gateways

When calls work internally and fail from outside, ask the carrier which method they use on your trunk. Analog gateways have their own DTMF settings, covered in [VoIP gateways](/blog/voip-gateway-fxo-vs-fxs-explained).

## Reading event packets

In Wireshark, a key press sent as RFC 4733 appears as a short burst of packets with the same timestamp, an increasing duration field and an end flag on the last ones, which are repeated to survive loss. If you see the burst leaving your side but not arriving at the far capture point, something in between is dropping or not translating it.

## Interworking between methods

A PBX in the middle of a call can translate: receive INFO and send RFC 4733, or detect in-band tones and convert them. Translation requires the media to pass through the server, so direct media between endpoints must be disabled for that call. Avoid translating more than once along the path, because each conversion is a chance to lose or duplicate digits.

## A test matrix worth keeping

Test key presses from a desk phone, a softphone, a mobile through your trunk and a landline, into your IVR and out to an external bank or conference system. Record which combinations work. After any upgrade or carrier change, repeat it. Ten minutes of testing prevents the unpleasant discovery that customers could not choose a menu option all weekend.

## A Test Extension That Reads Digits Back

Take the IVR out of the picture with a small extension that repeats what Asterisk received:

\`\`\`ini
exten => 799,1,Answer()
 same => n,Read(DIGITS,beep,6,,1,10)
 same => n,SayDigits(\${DIGITS})
 same => n,Hangup()
\`\`\`

Dial 799, wait for the beep and key in six digits, including a repeated one such as 5 5. Missing digits point to the wrong method. Doubled digits point to the same press arriving twice, often as both a tone and an event. Correct digits here mean the fault is in the IVR logic or in a later leg.

## Timing Problems

Some systems reject very short key presses or digits sent too close together. This matters when software dials them, for example a dialer entering a conference PIN. Send each digit with a sensible duration and a short gap, and wait for the prompt before sending. With \`SendDTMF\` in Asterisk, both the gap and the duration can be set.

## Keep Digits Private

Key presses often carry PINs and card numbers, and they can appear in captures, logs and recordings. Mask them in application logs and limit who can open packet traces taken from payment calls.

## Test menus before customers do

Automated calls that press digits and check the result catch regressions after any change. See [IVR testing automation](/blog/ivr-testing-automation-strategies) and [IVR Testing: Automated Strategies to Catch Broken Menus Before Callers Do](/blog/ivr-testing-automation-strategies).

Controva fixes interworking problems like this in [FreeSWITCH](/services/freeswitch-development) and [custom VoIP](/services/custom-voip-development) projects.

## Frequently asked questions

### Why do digits work on mobile but not desk phones?
Each device has its own DTMF setting and codec preference.

### Is RFC 2833 different from RFC 4733?
RFC 4733 replaced RFC 2833. Many settings still use the old name.
`
  },
  {
    id: '158',
    title: 'CNAM Lookup Explained: How Caller ID Names Work',
    excerpt: 'The name on caller ID usually does not travel with your call. Here is how the receiving carrier looks it up, why it goes wrong and what you can do about it.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Dec 09, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'cnam-caller-id-name-explained',
    image: 'https://images.unsplash.com/photo-1797649130912-023201d9eafe?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'CNAM Lookup: How Caller ID Names Work | Controva',
    seoDescription: 'Why your business name does or does not appear on caller ID, how CNAM lookup works in the US, the 15-character limit, and how to fix a wrong name.',
    content: `**CNAM is the caller name service used in the US. The receiving carrier looks up the calling number in a database and shows the name it finds.** Your phone system usually does not send the name across the public network, which surprises many businesses.

## How a CNAM lookup works

1. You call a customer and send your number.
2. The customer's carrier receives the call.
3. It queries a CNAM database for that number (a "dip").
4. It displays the returned name, if the subscriber has the service.

Setting a display name in your PBX changes what your internal extensions see. It generally does not change what a US mobile customer sees.

Canada commonly passes the name with the call. Many other countries, including the UK, generally show only the number unless the person has you saved.

## Why the name is wrong or missing

- The number has no CNAM record.
- The record was never updated after a port or a change of owner.
- The receiving carrier uses a different database, or a cached copy.
- The customer's plan does not include name display.
- A call-screening app is showing its own label instead.

## How to set your name

1. Ask your number provider to register a CNAM listing for each outbound number.
2. Keep it short: the traditional limit is 15 characters, so choose the abbreviation yourself.
3. Use your real business name, not a slogan.
4. Wait. Updates spread gradually and at different speeds between carriers.
5. Test by calling phones on several networks.

Toll-free numbers and mobile handsets may behave differently, so test the numbers you actually use.

## CNAM is not the same as trust

A correct name does not stop a call being labelled as likely spam. Labels come from analytics systems that look at calling patterns and complaints. See [fixing "Spam Likely"](/blog/caller-id-reputation-spam-likely-fix). Caller authentication is a separate layer, covered in [STIR/SHAKEN attestation levels](/blog/stir-shaken-attestation-levels).

Some carriers and vendors also sell branded calling, which can show a name, logo or call reason on supported phones. Coverage and price vary, so ask which networks and devices are included.

## Looking up other people's numbers

Businesses can query CNAM for incoming calls to show a name on agent screens. These queries are billed per lookup by providers, so cache results sensibly and only look up what you need. Treat the answer as a hint: it can be out of date or spoofed. For account access, verify identity another way.

## A checklist when the name is wrong

1. Confirm which number you actually present on outbound calls. It may not be the one you think.
2. Ask your provider what name is stored for that number today.
3. Request a correction and ask for confirmation that it was submitted.
4. Test on phones from at least three different networks over the following days.
5. If one network still shows the old name, ask your provider to raise it with that carrier.

Keep a short record of numbers, registered names and the date each was changed. This helps a lot when you manage several locations.

## Choosing a 15-character name

Abbreviate the way customers would recognise you. "SMITH PLUMBING" is better than "SMITH AND SONS PL", which cuts off mid-word. Avoid punctuation that may not display, and do not add words such as "urgent" or "important", which invite distrust and can cause problems with providers.

## After porting a number

When a number moves to a new provider, the name record does not always move with it. Add CNAM to your porting checklist, alongside the emergency address and text messaging registration, and verify it once the port completes. See [Migrating from Avaya to a Cloud Phone System: A Planning Guide](/blog/avaya-to-cloud-phone-system-migration-guide).

## Testing Properly

Do not judge from one phone. A saved contact overrides the network's name, so test from phones that have never stored your number, on at least a few carriers, and note the exact text each one shows along with the date. Repeat a week or two after any change, since cached results can linger.

## Set Expectations Internally

Tell sales and support staff that the name a customer sees cannot be fully controlled. Asking them to state the business name at the start of every call covers the cases where the lookup is missing or out of date.

## If you manage many numbers

Agencies, multi-location businesses and platforms need CNAM, reputation and authentication handled together across hundreds of numbers. Controva can automate that through [telecom API integration](/services/telecom-api-middleware) and [VoIP DevOps](/services/enterprise-voip-devops).

## Frequently asked questions

### Is there a free way to set caller ID name?
Some providers include a listing with the number. Others charge. Ask yours.

### Why does my old business name still show?
The record or a carrier cache is out of date. Ask your provider to resubmit it.

### Can anyone set any name?
Providers are responsible for accurate records, and misleading caller information can breach law.
`
  },
  {
    id: '162',
    title: 'chan_sip to PJSIP: An Asterisk Migration Guide',
    excerpt: 'chan_sip is gone from current Asterisk. This guide maps sip.conf to PJSIP objects, lists the dialplan changes and gives a safe cutover plan.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 13, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'pjsip-vs-chan-sip-asterisk-migration',
    image: 'https://images.unsplash.com/photo-1760548425298-22aa4b60fc16?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'chan_sip to PJSIP Migration Guide for Asterisk | Controva',
    seoDescription: 'chan_sip was removed in Asterisk 21. Learn how PJSIP configuration differs, how to convert sip.conf, what breaks in dialplans and how to test safely.',
    content: `**Asterisk removed the old \`chan_sip\` driver in version 21, so upgrading past version 20 means moving to PJSIP (\`res_pjsip\`).** The migration is very manageable if you treat it as a configuration redesign rather than a find-and-replace.

## The main conceptual difference

\`sip.conf\` describes a peer in one block. PJSIP splits it into separate objects:

| PJSIP object | Holds |
| --- | --- |
| \`transport\` | Listening IP, port, protocol, NAT addresses |
| \`endpoint\` | Call behaviour: codecs, context, media options |
| \`auth\` | Username and password |
| \`aor\` | Where the device can be reached (contacts) |
| \`identify\` | Matching incoming traffic by IP |
| \`registration\` | Outbound registration to a provider |

It is more verbose, but far clearer for multiple devices per user and complex trunks.

## A converted extension

\`\`\`ini
[transport-udp]
type=transport
protocol=udp
bind=0.0.0.0

[100]
type=endpoint
context=internal
disallow=all
allow=ulaw,alaw
auth=100-auth
aors=100

[100-auth]
type=auth
auth_type=userpass
username=100
password=use-a-long-random-password

[100]
type=aor
max_contacts=2
remove_existing=yes
\`\`\`

The endpoint and AOR share a name on purpose. Phones register to the AOR that matches the user part.

## Converting an existing file

Asterisk's source tree includes a conversion script at \`contrib/scripts/sip_to_pjsip/sip_to_pjsip.py\`. Use it to get a first draft, then review every object by hand. It cannot know which options were cargo-culted into your old file.

## Dialplan and tooling changes

- \`Dial(SIP/100)\` becomes \`Dial(PJSIP/100)\`.
- To ring all registered contacts, use \`Dial(\${PJSIP_DIAL_CONTACTS(100)})\`.
- Functions such as \`SIPPEER\` and \`SIP_HEADER\` have PJSIP equivalents (\`PJSIP_ENDPOINT\`, \`PJSIP_HEADER\`).
- CLI commands change: \`pjsip show endpoints\`, \`pjsip show registrations\`, \`pjsip set logger on\`.
- Anything that parses channel names in AMI, ARI or CDR reports must expect the \`PJSIP/\` prefix.

The last item is the one that breaks reporting dashboards quietly.

## Migration plan

1. Inventory every peer, trunk, custom header and script that mentions SIP.
2. Build a test server on the target version.
3. Convert and review the configuration.
4. Test registration, inbound, outbound, transfers, hold, voicemail and DTMF.
5. Load test if the system is busy. See the [SIPp tutorial](/blog/sipp-load-testing-tutorial).
6. Cut over with the old server ready as a rollback.

## Options that often need translating

| In sip.conf | In PJSIP |
| --- | --- |
| \`nat=force_rport,comedia\` | \`force_rport=yes\`, \`rtp_symmetric=yes\`, \`rewrite_contact=yes\` |
| \`canreinvite=no\` / \`directmedia=no\` | \`direct_media=no\` |
| \`qualify=yes\` | \`qualify_frequency=60\` on the AOR |
| \`register =>\` line | A \`registration\` object |
| \`insecure=invite\` for a trunk | An \`identify\` object matching the provider's IP |
| \`dtmfmode=rfc2833\` | \`dtmf_mode=rfc4733\` |

## Custom headers and features

Scripts that add or read SIP headers need attention. In PJSIP, headers on the outbound leg are added with a pre-dial handler that calls \`PJSIP_HEADER(add,...)\` on the new channel, not on the caller's channel. This is a frequent source of "my header disappeared" reports after migration.

Also check call pickup, paging and auto-answer headers for desk phones, busy lamp subscriptions, and anything that relies on realtime database tables, which use a different schema for PJSIP.

## Testing checklist

Register two devices to one extension, call between extensions on different subnets, call out and in through every trunk, hold and resume, transfer both ways, and leave and retrieve a voicemail. Keep a packet capture of each on the new system so you have a known-good reference later.

## Do Not Forget Security Tooling

Log messages change with the driver, so a Fail2ban filter written for \`chan_sip\` may silently match nothing after the upgrade. Enable the security log in \`logger.conf\` with \`security => security\`, update the filter to read it, and test with a deliberately wrong password before relying on it. Check monitoring checks and alert scripts that run \`sip show\` commands too, since those commands no longer exist.

## Plan the Cutover Window

Registrations do not move with you instantly. Phones re-register on their own schedule, so either wait out the old expiry or restart them. Announce a window, keep one person testing inbound numbers throughout, and agree in advance what would make you roll back.

## After the Cutover

Keep the old configuration files until a full billing cycle has passed. Compare call volumes, failed calls and report totals with the weeks before, because problems with channel name parsing often show up first as numbers that quietly drop.

## Is this the moment to change platform?

If you are fighting Asterisk at high concurrency, compare options before investing: [migrating Asterisk to FreeSWITCH](/blog/migrating-asterisk-to-freeswitch-concurrency). Otherwise PJSIP is a solid, supported stack. See [PJSIP explained](/blog/pjsip-explained-what-it-is-how-it-works).

If you would rather hand the migration to someone, you can [hire VoIP developers](/services/hire-voip-developers) from Controva to plan, convert and test it.

## Frequently asked questions

### Can I keep using chan_sip?
Only by staying on an older Asterisk release, which eventually stops receiving security fixes.

### Can both drivers run together?
On older versions that include both, yes, on different ports. That can help a staged move before upgrading.

### Do phones need reconfiguring?
Usually not, if usernames, passwords, port and server address stay the same.
`
  },
  {
    id: '166',
    title: 'How to Configure a SIP Trunk in Asterisk With PJSIP',
    excerpt: 'A practical pjsip.conf walkthrough for connecting Asterisk to a SIP provider, with registration and IP-based variants, NAT settings and troubleshooting steps.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 17, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'asterisk-pjsip-sip-trunk-configuration',
    image: 'https://images.unsplash.com/photo-1698668975271-2ba9a323be6b?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Asterisk PJSIP SIP Trunk Configuration Guide | Controva',
    seoDescription: 'A working pattern for a PJSIP SIP trunk in Asterisk: registration and IP authentication, NAT settings, dialplan, and how to debug failed calls.',
    content: `**A PJSIP trunk needs an endpoint, an address of record and, depending on your provider, either a registration with credentials or an IP match.** This guide shows both patterns. Replace the example names and addresses with your provider's values.

## Transport and NAT

If the server sits behind NAT, tell Asterisk its public address:

\`\`\`ini
[transport-udp]
type=transport
protocol=udp
bind=0.0.0.0
local_net=10.0.0.0/8
external_signaling_address=203.0.113.10
external_media_address=203.0.113.10
\`\`\`

## Trunk with registration

\`\`\`ini
[provider]
type=registration
transport=transport-udp
outbound_auth=provider-auth
server_uri=sip:sip.provider.example
client_uri=sip:youraccount@sip.provider.example
retry_interval=60

[provider-auth]
type=auth
auth_type=userpass
username=youraccount
password=your-password

[provider-endpoint]
type=endpoint
context=from-provider
disallow=all
allow=ulaw,alaw
outbound_auth=provider-auth
aors=provider-aor
from_domain=sip.provider.example
direct_media=no
rtp_symmetric=yes
force_rport=yes
rewrite_contact=yes

[provider-aor]
type=aor
contact=sip:sip.provider.example

[provider-identify]
type=identify
endpoint=provider-endpoint
match=198.51.100.20
\`\`\`

## IP-authenticated trunk

If the provider trusts your public IP, drop the \`registration\` and \`auth\` sections and keep the endpoint, AOR and identify. List every signaling address the provider publishes in \`match\`.

## Dialplan

\`\`\`ini
[from-provider]
exten => 15551234567,1,Dial(PJSIP/100,30)
 same => n,Hangup()

[internal]
exten => _1NXXNXXXXXX,1,Set(CALLERID(num)=15551234567)
 same => n,Dial(PJSIP/\${EXTEN}@provider-endpoint,60)
\`\`\`

Do not let the \`from-provider\` context reach your outbound rules. That mistake is how [toll fraud](/blog/voip-toll-fraud-prevention) happens.

## Verify

\`\`\`bash
asterisk -rx "pjsip show registrations"
asterisk -rx "pjsip show endpoint provider-endpoint"
asterisk -rx "pjsip set logger on"
\`\`\`

## Common failures

| Symptom | Likely cause |
| --- | --- |
| Registration rejected with 401 or 403 | Wrong credentials, or provider expects a different username or domain |
| Inbound calls not matched | Provider IP missing from \`identify\` |
| One-way or no audio | NAT addresses or blocked RTP ports |
| 488 Not Acceptable | No codec in common |

Full explanations: [SIP response codes](/blog/sip-response-codes-403-408-503-troubleshooting) and [one-way audio](/blog/one-way-audio-voip-causes-fixes).

## Caller ID and number formats

Providers differ in what they expect. Some want E.164 with a plus sign, some without, and many require the caller ID to be a number on your account. If outbound calls are rejected with 403, check the \`From\` header in a SIP trace before anything else. Settings such as \`from_user\`, \`send_pai\` and \`trust_id_outbound\` control how your identity is presented; use what your provider's documentation asks for.

## Failover between two providers

Define a second trunk and try it when the first fails:

\`\`\`ini
exten => _1NXXNXXXXXX,1,Dial(PJSIP/\${EXTEN}@provider-endpoint,60)
 same => n,GotoIf($["\${DIALSTATUS}" = "CHANUNAVAIL"]?backup)
 same => n,GotoIf($["\${DIALSTATUS}" = "CONGESTION"]?backup)
 same => n,Hangup()
 same => n(backup),Dial(PJSIP/\${EXTEN}@backup-endpoint,60)
\`\`\`

Do not retry when the number is simply busy or unanswered, or you will ring people twice.

## Before going live

Call emergency services test numbers only as your provider instructs, confirm the registered address, set an international spending limit, and place test calls long enough to reveal session timer problems, since some faults only appear after several minutes.

## Reading a Failed Call

Turn on the logger, place one call and read from the top:

1. Did Asterisk send the \`INVITE\` to the address you expected?
2. Was there a \`401\` or \`407\`, followed by a second \`INVITE\` with credentials?
3. What final response came back?

A \`403 Forbidden\` after authentication usually means the account is not allowed to make that call, often because of caller ID or destination. A \`404\` suggests the number format is wrong. No reply at all points to DNS, a firewall or the wrong port.

## Keeping the Trunk Alive

Add a qualify interval to the AOR so Asterisk notices when the provider stops answering:

\`\`\`ini
qualify_frequency=60
\`\`\`

Then \`pjsip show aor provider-aor\` reports whether the contact is reachable and how long a reply takes. Check your provider accepts \`OPTIONS\` requests; some ignore them, which would show a working trunk as unavailable.

## Codecs and Transcoding

Offer only the codecs you want to carry. If phones use a wideband codec such as G.722 and the trunk uses G.711, Asterisk converts between them, which costs some CPU on a busy system. Check with \`core show channel\` during a call to see whether translation is happening.

## Document the Trunk

Write down the provider's signaling and media addresses, the authentication method, the number format expected in each direction, the codecs agreed and the support contact. Keep it with the configuration file. When the provider announces an address change, this is the page that tells you what to update, and the person on call at night will not have to guess.

## Secure it

Allow SIP only from your provider's addresses at the firewall, use TLS and SRTP where the provider supports them, and set spending limits on the account. Our [The Complete Buyer's Guide to SIP Trunking Providers in 2026](/blog/sip-trunking-buyers-guide-2026) covers what to ask.

If you run many trunks and want failover and least-cost routing, a proxy layer helps. Controva designs that with [Kamailio load balancing](/services/kamailio-load-balancing), and our engineers can also configure and audit your Asterisk trunks when you [hire VoIP developers](/services/hire-voip-developers).

## Frequently asked questions

### Do I need registration and identify together?
Often yes: registration tells the provider where you are, and identify recognises calls coming from them.

### Which codec should I allow?
Allow what the provider supports, typically G.711 µ-law in North America and A-law in Europe.
`
  },
  {
    id: '167',
    title: 'How to Connect an AI Voice Agent to Asterisk',
    excerpt: 'Your PBX can talk to a voice AI in three ways. How AudioSocket, ARI external media and SIP compare, with a minimal server and the pitfalls to avoid.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Dec 18, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'connect-ai-voice-agent-to-asterisk',
    image: 'https://images.unsplash.com/photo-1688039763740-9036cb5d566e?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Connect an AI Voice Agent to Asterisk | Controva',
    seoDescription: 'Three ways to stream Asterisk call audio to an AI agent: AudioSocket, ARI external media and SIP, with a Python example, latency and fallback advice.',
    content: `**To put an AI agent on an Asterisk call, you stream the call audio to your service and play its replies back into the channel.** There are three common routes.

## The options

| Method | How audio moves | Good for |
| --- | --- | --- |
| AudioSocket | Simple TCP protocol | Fast prototypes and straightforward agents |
| ARI external media | RTP, controlled through the REST interface | Full call control, bridging, recording |
| SIP | Call the AI platform as a SIP endpoint | Hosted platforms that accept SIP |

Newer Asterisk releases also add a WebSocket channel driver. Check what your version provides.

## AudioSocket in the dialplan

\`\`\`ini
[ai-agent]
exten => 700,1,Answer()
 same => n,Set(CALL_UUID=\${SHELL(uuidgen | tr -d '\\n')})
 same => n,AudioSocket(\${CALL_UUID},127.0.0.1:9092)
 same => n,Hangup()
\`\`\`

The module must be loaded. Messages have a three-byte header (type, then a two-byte length) followed by the payload. Audio is commonly 16-bit signed linear at 8 kHz, in 20 ms chunks.

## A minimal server

\`\`\`python
import asyncio

async def handle(reader, writer):
    while True:
        header = await reader.readexactly(3)
        kind, length = header[0], int.from_bytes(header[1:], "big")
        payload = await reader.readexactly(length) if length else b""
        if kind == 0x00:          # hang up
            break
        if kind == 0x10:          # audio from the caller
            writer.write(header + payload)   # echo test
            await writer.drain()
    writer.close()

async def main():
    server = await asyncio.start_server(handle, "127.0.0.1", 9092)
    async with server:
        await server.serve_forever()

asyncio.run(main())
\`\`\`

Get the echo working first. Then replace the echo with your speech recognition, model and speech synthesis pipeline. Verify message types against the documentation for your Asterisk version.

## What makes it feel natural

- **Stream everything.** Do not wait for complete sentences before acting.
- **Handle interruption.** Stop sending audio the moment the caller speaks.
- **Pace playback** in real time rather than pushing audio as fast as it is generated.
- **Detect turns well.** See [turn detection](/blog/voice-ai-turn-detection-vad-endpointing).

## Plan the failure path

If the AI service is slow or down, the dialplan must fall through to a queue or voicemail. Also offer a way to reach a person, and tell callers they are speaking with an automated system where the law or good practice requires it. Outbound use brings extra rules, covered in our [AI outbound calling guide](/blog/ai-outbound-calling-architecture-compliance).

## Keep it private

Bind the audio socket to localhost or a private network. It carries the conversation in clear form.

## Returning a result to the dialplan

After the agent finishes, you often want the PBX to act: transfer to sales, send to voicemail or hang up. With AudioSocket the simplest pattern is to have your service record its decision against the call's UUID, close the socket, and let the dialplan look it up:

\`\`\`ini
 same => n,AudioSocket(\${CALL_UUID},127.0.0.1:9092)
 same => n,Set(NEXT=\${SHELL(cat /run/agent/\${CALL_UUID} 2>/dev/null)})
 same => n,GotoIf($["\${NEXT}" = "human"]?support,1,1)
\`\`\`

ARI is cleaner when you need richer control, because your application can move channels between bridges directly.

## Testing before real callers

- Call with background noise and on speakerphone.
- Interrupt the agent mid-sentence.
- Stay silent and check what happens.
- Disconnect the AI service during a call and confirm the fallback works.
- Run several calls at once and watch delay.

## Keep records you can learn from

Log timing, transcripts where permitted, the outcome and whether the caller asked for a person. Reviewing twenty calls a week finds more problems than any dashboard.

## The ARI External Media Route

With ARI, your application creates a channel that sends the call's audio to you as RTP:

\`\`\`
POST /ari/channels/externalMedia?app=voicebot&external_host=127.0.0.1:9999&format=ulaw
\`\`\`

Then create a mixing bridge and add both the caller's channel and this new channel to it. The channel variables \`UNICASTRTP_LOCAL_ADDRESS\` and \`UNICASTRTP_LOCAL_PORT\` on the external channel tell you where to send your reply audio. You handle RTP headers, sequence numbers and packet timing yourself, which is the price of the extra control.

## Measuring Delay

Record a test call and measure the gap between the end of your sentence and the start of the reply. Then log timestamps for end of speech, final transcript, first model token and first audio sent. One of those gaps is usually much larger than the rest, and that is the one worth fixing first.

## Start With One Narrow Job

Give the first agent a single task with a clear end, such as taking a message or confirming a booking. It is easier to test, easier to explain to callers and easier to switch off if something goes wrong.

## Build it with help

Controva connects voice AI to existing PBXs without replacing them: [AI voice agent development](/services/ai-voice-agents-usa). If you only need calls answered and appointments booked, our [AI receptionist](/services/ai-receptionist) service may be enough. Running FreeSWITCH instead? Read [streaming FreeSWITCH audio to AI](/blog/stream-freeswitch-audio-to-speech-ai).

## Frequently asked questions

### Do I need to replace my PBX?
No. The agent can be one extension or one branch of your menu.

### Can the agent transfer the call?
Yes, through ARI or by returning control to the dialplan with a result.
`
  },
  {
    id: '169',
    title: 'STIR/SHAKEN Attestation Levels A, B and C Explained',
    excerpt: 'Every signed call carries a level showing how much the provider knows about the caller. What each letter means and how to improve yours.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Dec 20, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'stir-shaken-attestation-levels',
    image: 'https://images.unsplash.com/photo-1507296710784-6516111b74d4?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'STIR/SHAKEN Attestation Levels A, B, C | Controva',
    seoDescription: 'What A, B and C attestation mean, why your calls get B, how to reach A, and why full attestation does not remove spam labels by itself.',
    content: `**Attestation is the originating provider's statement about how well it knows who is making a call and whether they may use that number.** It travels with the call in a signed token under the STIR/SHAKEN framework used in the US and Canada.

## The three levels

| Level | Name | The provider knows |
| --- | --- | --- |
| A | Full | The customer, and that they are authorised to use the calling number |
| B | Partial | The customer, but not their right to that number |
| C | Gateway | Only where the call entered its network |

## Why you might be getting B or C

- You send numbers bought from a different provider than the one carrying the call.
- Your provider has not verified your business.
- Calls pass through a reseller that signs on your behalf.
- An international or legacy path enters through a gateway.

## How to get A

1. Complete your provider's identity verification.
2. Use numbers that provider assigned to you, or follow its process to prove your right to others.
3. Send caller ID in full E.164 format.
4. Ask the provider which level your calls receive today.

## Check what was sent

Signed SIP calls carry an \`Identity\` header containing a token whose payload includes \`"attest": "A"\` (or B or C). It may be removed or not visible by the time the call reaches you, so ask your provider for reports.

## A is not a clean reputation

Attestation says who is calling, not whether people want the call. Spam labels depend on analytics: volume, short calls, complaints and patterns. See [fixing "Spam Likely"](/blog/caller-id-reputation-spam-likely-fix).

Caller ID name is separate again: see [CNAM lookup](/blog/cnam-caller-id-name-explained).

## Rules keep changing

The FCC continues to propose changes to authentication and call blocking. A proposal is not a rule, so check current requirements with your provider or counsel.

## What the token contains

The signed token in the \`Identity\` header includes the calling number, the called number, a timestamp, the attestation letter and an origination identifier chosen by the signing provider. The terminating provider checks the signature using the signer's certificate. If the numbers were altered on the way, or the certificate is not trusted, verification fails.

## Why it can be lost

Signatures are carried in SIP. A call that passes through older non-IP network segments can arrive without it, even though it was signed at the start. This is one reason you may not see consistent results across destinations.

## Questions to ask your provider

1. Do you sign my calls with your own certificate?
2. Which attestation level do my numbers receive?
3. What do you need from me to reach full attestation?
4. How are calls with numbers from another carrier treated?
5. Can you share delivery and labelling data?

Put the answers in writing. If you switch providers, ask the same questions before porting.

## A Decoded Example

The token has a header and a payload, shown here with made-up values:

\`\`\`json
{ "alg": "ES256", "ppt": "shaken", "typ": "passport",
  "x5u": "https://certs.example.com/sp.pem" }

{ "attest": "A",
  "orig": { "tn": "12095550147" },
  "dest": { "tn": ["12025550100"] },
  "iat": 1767225600,
  "origid": "123e4567-e89b-12d3-a456-426655440000" }
\`\`\`

The \`x5u\` address is where the verifier fetches the signer's certificate. Reading a token only means decoding base64. Trusting it requires checking the signature and the certificate chain.

## Response Codes Related to Identity

| Code | Meaning |
| --- | --- |
| 428 | Use Identity Header: a signature was required and missing |
| 436 | Bad Identity Info: the certificate address could not be used |
| 437 | Unsupported Credential: the certificate was not acceptable |
| 438 | Invalid Identity Header: the signature did not validate |
| 607 | Unwanted: the called party did not want the call |
| 608 | Rejected: blocked by an analytics or intermediary system |

If you start seeing 608 or 607 on a number, treat it as a reputation problem and look at your calling pattern. The 43x codes point to signing or certificate faults to raise with your provider.

## Keep a Record of What You Were Told

When your provider confirms the attestation level for your numbers, save the reply with the date and the list of numbers. Ask again after porting numbers, adding a carrier or changing how calls are routed, because each can change the result.

## For providers and platforms

If you carry calls for others, you have obligations around signing and knowing your customers. Controva integrates signing and verification into SIP platforms through [custom VoIP development](/services/custom-voip-development) and [Kamailio engineering](/services/kamailio-load-balancing).

## Frequently asked questions

### Do UK calls use STIR/SHAKEN?
The framework described here is the US and Canadian deployment. Other countries have their own approaches.

### Can I choose my attestation level?
No. The signing provider decides based on what it can verify.
`
  },
  {
    id: '170',
    title: 'PJSIP License Explained: GPL or Commercial?',
    excerpt: 'Before you ship an app built on PJSIP, understand the dual license: what GPL requires when you distribute, and when teams buy the commercial license.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 21, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'pjsip-license-gpl-vs-commercial',
    image: 'https://images.unsplash.com/photo-1484417894907-623942c8ee29?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'PJSIP License: GPL vs Commercial Explained | Controva',
    seoDescription: 'PJSIP is dual-licensed under GPL v2 or later and a commercial license from Teluu. What that means for apps you ship, internal tools and third-party code.',
    content: `**PJSIP is dual-licensed: you can use it under the GNU GPL version 2 or later, or under a commercial license arranged with Teluu, the company behind it.** Which one you need depends mainly on whether you distribute your software and whether you are willing to release your source code.

This is a plain-language summary, not legal advice. Read the [official licensing page](https://docs.pjsip.org/en/latest/overview/license_pjsip.html) and ask a lawyer before shipping.

## The GPL route

Under the GPL you may use, modify and distribute PJSIP free of charge. The key obligation arrives when you **distribute** software that links with it: the combined work must be offered under GPL-compatible terms, including the corresponding source code.

That matters for:

- Mobile apps published to app stores.
- Desktop softphones you give to customers.
- Firmware on devices you sell.

## When the GPL is usually not a problem

- Internal tools that never leave your organisation.
- Projects you were going to release as open source anyway.

Running software as a hosted service is a different question from distributing it. Check your specific situation rather than assuming.

## The commercial route

A commercial license from Teluu lets you ship a closed-source product. Terms and pricing are agreed with them directly. Teams usually buy it when the app's code is a competitive asset or when app store terms make GPL distribution awkward.

## Do not forget the other components

PJSIP can be built with third-party libraries for codecs, encryption and media. Each has its own license, and some codecs also involve patent considerations. List everything in your build and check each one.

## Alternatives worth comparing

| Option | Typical licensing shape |
| --- | --- |
| Linphone SDK (liblinphone) | Open source with a commercial option |
| SIP.js and JsSIP (browser) | Permissive open-source licenses |
| A commercial SIP SDK | Paid license |

For browser calling you may not need a native SIP stack at all. See [JsSIP and SIP.js softphones](/blog/jssip-sipjs-webrtc-softphone).

## Choose before you build

Changing SIP stacks late is expensive, so settle licensing during design:

1. Will customers receive a copy of the software?
2. Can the source be published?
3. Which platforms and codecs are required?
4. What is the budget for licensing compared with engineering time?

## Questions teams ask in practice

**"We only link dynamically. Does that avoid the GPL?"** Do not assume so. The GPL's treatment of linked works is broader than that of some other licenses, and the project offers the commercial license for closed distribution.

**"Our app talks to a separate process that uses PJSIP."** Whether two programs form one combined work depends on how tightly they are integrated. This is exactly the kind of question for a lawyer.

**"A contractor built our app. Who is responsible?"** The company distributing the app. Require contractors to list every open-source component and its license as a deliverable.

## A simple compliance habit

- Keep a software bill of materials, updated at each release.
- Record the PJSIP version and every optional library enabled at build time.
- If you use the GPL route, publish the corresponding source, including your changes and build instructions.
- Keep the commercial agreement and its scope (products, platforms) where the team can find it.
- Review again before adding a new platform or selling to a new kind of customer.

Sorting this out during design costs a few hours. Discovering it during an acquisition review or an app store complaint costs far more.

## Put the Decision in Writing

Record which route you chose, why, who approved it and for which products. Developers join and leave, and a one page note prevents someone shipping a new closed-source app on the assumption that an older license covers it. Add a check to your release process that the component list matches what was actually built, since a codec enabled for a test has a habit of reaching production.

## If You Hire the Work Out

Put license duties in the contract: who buys a commercial license if one is needed, whose name it is in and who delivers the component list and source. A license held by a contractor may not cover the product you ship under your own name.

## Get help building the softphone

Controva builds SIP and WebRTC clients and can advise on the technical side of stack choice. You can [hire VoIP developers](/services/hire-voip-developers) or ask about [custom VoIP development](/services/custom-voip-development). For background on the library, read [PJSIP explained](/blog/pjsip-explained-what-it-is-how-it-works).

## Frequently asked questions

### Is PJSIP free for commercial use?
Commercial use is allowed under the GPL if you meet its terms. It is not a permissive license.

### Does Asterisk's use of PJSIP affect me?
Using an Asterisk server is different from embedding PJSIP in your own distributed application.

### Who do I contact for a commercial license?
Teluu, through the contact details on the PJSIP licensing page.
`
  },
  {
    id: '171',
    title: 'Streaming FreeSWITCH Call Audio to Speech AI',
    excerpt: 'How to get live audio out of FreeSWITCH for transcription and voice agents: module options, commands, playback, scaling and what can go wrong.',
    category: 'Voice AI',
    author: 'Muhammad Aafaq',
    date: 'Dec 22, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'stream-freeswitch-audio-to-speech-ai',
    image: 'https://images.unsplash.com/photo-1720962158812-d16549f1e5a3?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'Stream FreeSWITCH Audio to Speech AI | Controva',
    seoDescription: 'Send live FreeSWITCH call audio to transcription or a voice agent over WebSockets using community modules, with design, scaling and privacy advice.',
    content: `**FreeSWITCH can copy a live call's audio to a WebSocket server, where speech recognition or a voice agent processes it.** This is usually done with a community module, because it is not part of a standard install.

## Module options

- **mod_audio_fork**, which came out of the drachtio project.
- **mod_audio_stream**, a related community module aimed at AI streaming.

Both expose an API command per call. Their syntax, features and licensing differ and change, so read the README for the version you build.

Typical forms:

\`\`\`bash
uuid_audio_fork <uuid> start wss://ai.example.com/stream mono 16k
uuid_audio_stream <uuid> start wss://ai.example.com/stream mono 16k
\`\`\`

## Starting it from the dialplan

\`\`\`xml
<extension name="ai_agent">
  <condition field="destination_number" expression="^700$">
    <action application="answer"/>
    <action application="set"
      data="api_on_answer=uuid_audio_stream \${uuid} start wss://ai.example.com/stream mono 16k"/>
    <action application="park"/>
  </condition>
</extension>
\`\`\`

You can also start and stop streams from the [event socket](/blog/freeswitch-event-socket-esl-guide).

## Choosing the audio format

\`mono\` sends the caller only, which is what a voice agent needs. Mixed or stereo modes suit transcription of both sides. Phone calls are often 8 kHz at source; upsampling to 16 kHz satisfies a model's input format but does not add detail.

## Sending audio back

For a two-way agent you need playback. Depending on the module, replies are returned over the same socket or written to files and played with \`uuid_broadcast\`. Whichever you use, make sure you can **stop playback instantly** when the caller interrupts.

## The server side

1. Accept the WebSocket and read the metadata identifying the call.
2. Forward audio frames to the recognition or speech-to-speech service.
3. Stream the reply back.
4. Log timing at every hop.

Keep one task per call with bounded buffers. If a downstream service stalls, drop old audio rather than letting memory grow.

## Scaling

Run the AI workers separately from the media server, so a slow model does not affect call handling. Put workers behind a load balancer, keep them in the same region as FreeSWITCH, and load test concurrency, not just one call.

## Privacy

You are sending live conversations to another service. Use encrypted connections, say that the call is processed or recorded, and check the vendor's retention terms. Card numbers and health information need particular care.

## What arrives on the socket

The server typically receives an initial text message carrying the metadata you passed, followed by binary messages containing raw 16-bit audio. At 16 kHz mono, one second is 32,000 bytes. Knowing that figure helps you size buffers and detect problems: if a ten second call delivers far less than 320 KB, audio is being lost or the stream started late.

A simple first test is to write the received bytes to a file and play it back. If it sounds right, the telephony side works and you can focus on the AI side.

## Building the module

Community modules are compiled against your FreeSWITCH version and need its development headers plus a WebSocket library. Pin the version you tested, keep the build steps in a script, and rebuild and retest after upgrading FreeSWITCH.

## Failure handling

Decide what happens if the WebSocket cannot connect or drops mid-call. Subscribe to the module's events or monitor the connection from your service, and have the dialplan or an [event socket](/blog/freeswitch-event-socket-esl-guide) controller transfer the caller to a person instead of leaving them in silence.

## A Minimal Receiving Server

This uses the Python \`websockets\` library to save what arrives, which proves the telephony side before any AI is involved:

\`\`\`python
import asyncio
import websockets

async def handle(ws):
    with open("call.raw", "wb") as out:
        async for message in ws:
            if isinstance(message, bytes):
                out.write(message)
            else:
                print("metadata:", message)

async def main():
    async with websockets.serve(handle, "127.0.0.1", 8080):
        await asyncio.Future()

asyncio.run(main())
\`\`\`

Point the module at \`ws://127.0.0.1:8080\`, make a short call and play the file with \`play -t raw -r 16000 -e signed -b 16 -c 1 call.raw\` (from SoX). Audio that sounds too fast or too slow means the sample rate you assumed does not match the one requested. This test server writes every call to the same file, so use one call at a time.

## Measure Before Adding Intelligence

Log the time the call was answered, the first audio frame received and the first audio frame sent back. Those three timestamps show whether a delay comes from starting the stream, from your services or from playback, and they are far easier to add now than after the system is live.

## Get it production ready

The demo takes an afternoon. Interruptions, reconnects, transfers and monitoring take longer. Controva builds that layer through [AI voice agent development](/services/ai-voice-agents-usa) and [FreeSWITCH development](/services/freeswitch-development). Using Asterisk? See [connecting an AI agent to Asterisk](/blog/connect-ai-voice-agent-to-asterisk).

## Frequently asked questions

### Can I transcribe without an AI agent?
Yes. Fork the audio, send it to speech-to-text and store the result.

### Does forking affect call quality?
The copy itself is light. Heavy processing on the same machine can affect it, so keep that elsewhere.
`
  },
  {
    id: '174',
    title: 'SIP Methods Explained: INVITE, REGISTER, BYE and the Rest',
    excerpt: 'A reference to SIP request methods: what each one does, which RFC defines it, how they fit together in a call and what to check when one fails.',
    category: 'VoIP Engineering',
    author: 'Muhammad Aafaq',
    date: 'Dec 25, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'sip-methods-explained',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'SIP Methods Explained: All Request Types | Controva',
    seoDescription: 'Every SIP method in plain English: INVITE, ACK, BYE, CANCEL, REGISTER, OPTIONS, REFER, UPDATE, INFO, PRACK and more, with when each appears.',
    content: `**A SIP method is the verb at the start of a request: it says what the sender wants done.** The core specification (RFC 3261) defines six, and later documents added more.

## All the common methods

| Method | Purpose | Defined in |
| --- | --- | --- |
| INVITE | Start or modify a session | RFC 3261 |
| ACK | Confirm a final response to an INVITE | RFC 3261 |
| BYE | End an established call | RFC 3261 |
| CANCEL | Abandon a request still in progress | RFC 3261 |
| REGISTER | Tell a registrar where you can be reached | RFC 3261 |
| OPTIONS | Ask about capabilities, often used as a ping | RFC 3261 |
| PRACK | Acknowledge a provisional response | RFC 3262 |
| SUBSCRIBE | Ask to be told about events | RFC 6665 |
| NOTIFY | Report an event | RFC 6665 |
| PUBLISH | Publish event state such as presence | RFC 3903 |
| INFO | Send mid-call information | RFC 6086 |
| REFER | Ask the other side to contact someone else (transfer) | RFC 3515 |
| MESSAGE | Send a short instant message | RFC 3428 |
| UPDATE | Change session details before or during a call | RFC 3311 |

## A normal call

1. \`INVITE\` goes out with the offered media.
2. \`100 Trying\`, then \`180 Ringing\` come back.
3. \`200 OK\` answers with the agreed media.
4. \`ACK\` confirms.
5. Audio flows as RTP, outside SIP.
6. \`BYE\` ends it, answered with \`200 OK\`.

The full walk-through is in [SIP INVITE call flow](/blog/sip-invite-call-flow-explained).

## Pairs people confuse

**CANCEL vs BYE.** CANCEL stops a call that has not been answered. BYE ends one that has.

**Re-INVITE vs UPDATE.** Both change a session, for example to put a call on hold. UPDATE can also be used before the call is answered.

**INFO vs RFC 4733 for key presses.** DTMF can travel in SIP INFO or inside the media stream. See [DTMF problems](/blog/dtmf-not-working-rfc4733-sip-info-inband).

## Troubleshooting by method

- **REGISTER failing:** check credentials and realm. See [registration and authentication](/blog/sip-registration-authentication-explained).
- **INVITE getting 4xx or 5xx:** read the [response code guide](/blog/sip-response-codes-403-408-503-troubleshooting).
- **ACK missing:** often NAT or a wrong Contact header. The call drops after about half a minute.
- **OPTIONS unanswered:** the far end may be down, or a firewall may be dropping it.

## Security note

Restrict which methods you accept from untrusted sources. Scanners probe with OPTIONS and REGISTER constantly. A proxy such as Kamailio can rate-limit and filter them before they reach your PBX.

## A transfer, method by method

Attended transfer shows several methods working together. Alice talks to Bob, puts him on hold with a re-INVITE, calls Carol with a new INVITE, then sends a \`REFER\` to Bob asking him to contact Carol, including a \`Replaces\` value that identifies her existing call. Bob sends an \`INVITE\` to Carol, reports progress back to Alice with \`NOTIFY\`, and Alice ends her legs with \`BYE\`. When transfers fail between vendors, this sequence is where to look.

## Methods you can safely restrict

At the internet edge many platforms only need INVITE, ACK, BYE, CANCEL, REGISTER and OPTIONS, plus whatever transfer and presence features you use. Refusing the rest with \`405 Method Not Allowed\` reduces the surface available to attackers. Test phones and trunks after tightening, since some rely on UPDATE or PRACK.

## Reliability notes

Over UDP, SIP retransmits requests until it gets a response, so repeated identical messages in a trace mean replies are not arriving. That is a network clue, not a method problem. Over TCP or TLS there are no retransmissions, and failures appear as connection errors or timeouts instead.

## OPTIONS as a Health Check

Many systems send \`OPTIONS\` every minute to see whether a peer is alive. Any response, even an error such as 404, shows that something is listening; silence is the warning sign. Decide which responses your monitoring accepts, and do not remove a trunk from service after a single lost packet. In Asterisk this is \`qualify_frequency\` on the AOR, and in Kamailio the dispatcher probes do the same job.

## Reading CSeq

Each request carries a \`CSeq\` header with a number and the method name. The number rises for new requests in a dialog, while ACK and CANCEL reuse the number of the INVITE they refer to. This helps match responses to requests in a busy trace.

## Need help with SIP behaviour?

When two vendors' equipment disagree about a method, someone has to read the traces and normalise the messages. Controva does that at the edge with [Kamailio](/services/kamailio-load-balancing) and as part of [custom VoIP development](/services/custom-voip-development).

## Frequently asked questions

### How many SIP methods are there?
The fourteen above are the ones in common use and registered through IETF specifications.

### Is a response a method?
No. Methods are requests. Responses carry status codes such as 200 or 486.
`
  },
  {
    id: '177',
    title: 'UK PSTN Switch-Off 2027: What Your Business Needs to Do',
    excerpt: 'The old copper phone service retires on 31 January 2027. What depends on it besides your phones, the replacement options and a checklist to move in time.',
    category: 'Telecom Compliance',
    author: 'Muhammad Aafaq',
    date: 'Dec 28, 2026',
    updated: 'Jan 02, 2027',
    readTime: '5 min read',
    slug: 'uk-pstn-switch-off-2027-business-guide',
    image: 'https://images.unsplash.com/photo-1599557041284-7e2a15610388?auto=format&fit=crop&w=800&q=80',
    seoTitle: 'UK PSTN Switch-Off 2027: Business Guide | Controva',
    seoDescription: 'Openreach is retiring the old UK phone network on 31 January 2027. What stops working, what to check, your VoIP options and a migration checklist.',
    content: `**Openreach is retiring the UK's Public Switched Telephone Network (PSTN) and ISDN on 31 January 2027.** Services that rely on those lines need to move to internet-based alternatives. If your business still has traditional lines, treat this as urgent.

## Who is affected

The date applies to services delivered over Openreach's network, which many suppliers sell under their own brands. Other networks have their own timetables. Ask your provider exactly which of your lines are affected and by when.

## It is not only desk phones

Check for anything plugged into a phone socket:

- Alarm and security systems.
- Lift emergency phones.
- Card payment terminals.
- Fax machines.
- Door entry systems.
- Monitoring lines, telemetry and vending equipment.
- Telecare devices for vulnerable people.

Each needs its supplier to confirm whether it works over IP, needs an adapter or must be replaced.

## Replacement options

| Option | Fits |
| --- | --- |
| Hosted (cloud) phone system | Most small businesses |
| SIP trunks into your existing PBX | Keeping equipment that supports SIP |
| Analog adapters or gateways | A few legacy devices |
| Mobile-based service | Very small or field teams |

See [gateways](/blog/voip-gateway-fxo-vs-fxs-explained) and [The Complete Buyer's Guide to SIP Trunking Providers in 2026](/blog/sip-trunking-buyers-guide-2026).

## Power cuts and emergency calls

Old lines were powered from the exchange. Internet phones are not: if your power or broadband fails, they stop. Plan battery backup or a mobile fallback, and make sure your provider holds the correct address for each location for 999 calls.

## A checklist

1. List every line and number from your bills.
2. Walk each site and record what is plugged in.
3. Ask device suppliers about compatibility.
4. Check broadband capacity and reliability.
5. Choose the replacement.
6. Order [Migrating from Avaya to a Cloud Phone System: A Planning Guide](/blog/avaya-to-cloud-phone-system-migration-guide) early. Do not cancel old lines first, or you may lose numbers.
7. Test everything, including alarms and lifts.
8. Train staff and keep a fallback for the first weeks.

## If you are running out of time

Move the critical items first: life safety devices, the main number and payments. Speak to your provider now about temporary options, since they are limited and not available for every line.

## Official information

Read the UK government's guidance on [moving to digital landlines](https://www.gov.uk/guidance/uk-transition-from-analogue-to-digital-landlines) and confirm dates with your supplier.

## Questions to ask your provider this week

1. Which of our lines and numbers are affected, and on what date?
2. What replaces each one, and what will it cost monthly?
3. Is our current broadband dependent on the old line?
4. What battery backup is offered for critical devices?
5. How long will number porting take, and what information do you need?
6. What happens to any line we have not moved by the deadline?

Ask for the answers in writing.

## Scams to watch for

Deadlines attract fraudsters. Be cautious about unexpected calls saying your line will be cut off today, asking for payment or bank details, or requesting remote access to your computer. Contact your supplier using the number on your bill.

## Multi-site businesses

Survey every location, including small ones such as storage units, kiosks and unmanned sites, which are where forgotten alarm and monitoring lines tend to hide. Give one person ownership of the list, record the status of each line, and test each site after migration rather than assuming that one successful office proves the rest.

## Planning the Cutover Day

Pick a quiet day and time, and have one person responsible for checking each item:

- Calls in from a mobile and a landline to every number.
- Calls out, including to mobiles and any premium or international destinations you legitimately use.
- The displayed caller ID.
- Alarm, lift and payment devices, tested with their suppliers.
- Forwarding to mobiles with the office router switched off.

Keep mobile numbers for key staff to hand and agree what customers will be told if calls fail. Once a number has ported, going back is not a quick option, so the testing before that moment is what protects you.

## Keep the Records

File the line list, supplier confirmations and test results together. If a device fails weeks later, such as a lift phone found during an inspection, you can see at once whether it was checked and who confirmed it.

## Help with the move

Controva helps businesses design SIP-based replacements, connect existing PBX equipment and plan cutovers: [custom VoIP development](/services/custom-voip-development) and [VoIP developers](/services/hire-voip-developers).

## Frequently asked questions

### Can I keep my phone number?
In most cases yes, by porting it before the old service ends.

### Is my broadband affected?
Some broadband products depend on a traditional line. Ask your provider which you have.

### Will my old handsets work?
Some will with an adapter. Others will need replacing.
`
  },
];
