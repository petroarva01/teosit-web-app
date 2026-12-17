import type { ServiceOption } from "@/data/contact"
import type { ProjectSlug } from "@/data/projects"
import type { Locale } from "@/i18n/routing"
import type messages from "@/messages/en.json"

import { serviceSlugs, type ServiceSlug } from "./service-slugs"

type Item = { title: string; body: string }

export type ServiceContent = {
  /** Short name for links, breadcrumbs and the footer */
  name: string
  metaTitle: string
  metaDescription: string
  title: string
  lead: string
  includes: { title: string; items: Item[] }
  /** Heading and intro above the projects; left out when there are none */
  proof?: { title: string; body: string }
  steps: { title: string; items: Item[] }
  fit: { title: string; yes: string[]; no: string[] }
  faq: { q: string; a: string }[]
  /** Above the contact form */
  cta: { title: string; body: string }
}

export type Service = {
  slug: ServiceSlug
  /** 3D object in the header */
  object: "phones" | "amplitude" | "layers" | "team" | "laptop" | "board"
  /** Ticked in the contact form at the bottom of the page */
  formServices: ServiceOption[]
  projects: ProjectSlug[]
  testimonial?: keyof typeof messages.Testimonials
  related: ServiceSlug[]
  /** Slugs from data/blog.ts */
  posts: string[]
  content: Partial<Record<Locale, ServiceContent>>
}

/** Answers that are the same on every page they appear on */
const commonFaq = {
  usHours: {
    q: "Can you work with clients in the US?",
    a: "Yes. We are in the CET time zone and can be available for calls until 20:00, which is usually 2 pm in New York and 11 am in San Francisco. The rest we handle in writing, so you start your day with an update.",
  },
  invoicing: {
    q: "In which currency do you invoice?",
    a: "In euros or US dollars, whichever suits you. We agree on it before the project starts.",
  },
  nda: {
    q: "Will you sign an NDA before we share details?",
    a: "Yes. Send us yours and we will read it before the detailed conversation. The first call works without one, because we only need the general idea.",
  },
}

export const services: Service[] = [
  {
    slug: "react-native-app-development",
    object: "phones",
    formServices: ["mobile"],
    projects: ["amplitude", "myrv", "kellion", "hortium"],
    testimonial: "amplitude",
    related: [
      "fintech-app-development",
      "app-rescue-and-takeover",
      "hire-react-native-developers",
    ],
    posts: [
      "react-native-or-native",
      "mvp-cost",
      "app-store-review-first-time",
    ],
    content: {
      en: {
        name: "React Native app development",
        metaTitle: "React Native App Development Agency | TEOS IT",
        metaDescription:
          "iOS and Android apps from one React Native codebase, from first sketch to store release. Senior engineers, weekly builds, projects from €10,000.",
        title: "React Native app development, from sketch to both stores.",
        lead: "We design, build and release iOS and Android apps from one React Native codebase. You work directly with the engineers and get a new build to try every week.",
        includes: {
          title: "What you get",
          items: [
            {
              title: "One codebase, two apps",
              body: "React Native, Expo and TypeScript. Features reach iOS and Android at the same time, and one team maintains both.",
            },
            {
              title: "Design before code",
              body: "User flows and screens in Figma, agreed with you before we build. The people who design it also know what it takes to ship it.",
            },
            {
              title: "Backend included",
              body: "Accounts, database, file storage and APIs on Supabase, Firebase, AWS or Node.js, or a connection to the backend you already have.",
            },
            {
              title: "Offline and maps",
              body: "Local databases, downloadable maps and background alerts for apps that have to work without signal. We have built this several times.",
            },
            {
              title: "Payments and subscriptions",
              body: "In-app purchases, trials and paid plans, set up to follow App Store and Google Play rules.",
            },
            {
              title: "Store release",
              body: "Test builds, store listings, privacy forms and review. We submit the app and deal with the questions from Apple and Google.",
            },
          ],
        },
        proof: {
          title: "Apps we built with React Native",
          body: "One client app for the German market and three products of our own. Each case study shows what we did and what came out of it.",
        },
        steps: {
          title: "How a project runs",
          items: [
            {
              title: "Free 30-minute call",
              body: "You explain the idea, we ask questions and tell you honestly whether React Native fits and what it will roughly take.",
            },
            {
              title: "Discovery",
              body: "We turn the idea into a list of screens and features, decide what stays out of the first version, and give you a timeline and a fixed price.",
            },
            {
              title: "Design and build",
              body: "Short cycles with a working build on your phone every week, so you can change your mind early, while it is still cheap.",
            },
            {
              title: "Release and after",
              body: "We take the app through store review, watch for crashes after launch and stay for updates if you need us.",
            },
          ],
        },
        fit: {
          title: "Is React Native right for your app?",
          yes: [
            "People use your app to book, buy, track, learn or manage something",
            "You want iOS and Android without paying for two teams",
            "You already have a React web app and want to share code and types",
          ],
          no: [
            "The app is a 3D game or processes video in real time",
            "Most of the work is in watch apps, CarPlay or advanced Bluetooth",
            "You already have strong native iOS and Android teams",
          ],
        },
        faq: [
          {
            q: "How much does a React Native app cost?",
            a: "Our projects start at €10,000. The price depends on the number of screens, user roles and connections to other systems. After discovery you get a fixed price, not an estimate that keeps moving.",
          },
          {
            q: "How long does it take to build the first version?",
            a: "Usually 6–10 weeks from kickoff to the store release for an MVP, depending on scope. You get an exact timeline after discovery.",
          },
          {
            q: "Will it feel like a native app?",
            a: "Yes. React Native renders real native components, not a website in a wrapper. For the rare screen that needs more, we can add a module in Swift or Kotlin.",
          },
          commonFaq.usHours,
          commonFaq.invoicing,
          commonFaq.nda,
          {
            q: "Who owns the code and the store accounts?",
            a: "You do, from day one. The code, the designs and the Apple and Google accounts are yours.",
          },
        ],
        cta: {
          title: "Tell us about your app.",
          body: "A few lines are enough. You will hear back from Petro, the engineer who leads every project.",
        },
      },
    },
  },
  {
    slug: "fintech-app-development",
    object: "amplitude",
    formServices: ["mobile", "backend"],
    projects: ["amplitude"],
    testimonial: "amplitude",
    related: [
      "react-native-app-development",
      "app-rescue-and-takeover",
      "ai-automation",
    ],
    posts: ["app-store-review-first-time", "react-native-or-native"],
    content: {
      en: {
        name: "Fintech app development",
        metaTitle: "Fintech App Development in React Native | TEOS IT",
        metaDescription:
          "We lead the mobile team behind a personal finance app for the German market: bank sync, two-factor sign-in, live on the App Store and Google Play.",
        title: "Fintech app development by a team that has shipped one.",
        lead: "We lead the mobile team behind Amplitude, a personal finance app for the German market, live on the App Store and Google Play. We can bring the same experience to your product.",
        includes: {
          title: "What we know how to build",
          items: [
            {
              title: "Bank account connections",
              body: "Connecting an account in a few guided steps and keeping the transactions in sync.",
            },
            {
              title: "Secure sign-in",
              body: "Email sign-in with a two-factor SMS code, then Face ID or fingerprint to unlock the app.",
            },
            {
              title: "Automatic categories",
              body: "Transactions sorted into income, fixed, variable and financial costs, so people see where the money goes without typing anything.",
            },
            {
              title: "Budgets and forecasts",
              body: "Cash forecasts and a monthly budget compared with the last three months, in charts that make sense on a small screen.",
            },
            {
              title: "Onboarding that people finish",
              body: "Sign-up, security, bank connection and trial start broken into a few short, guided steps.",
            },
            {
              title: "Store review for finance",
              body: "Both Apple and Google approved Amplitude on the first submission. We prepare the answers and test accounts their reviewers ask for.",
            },
          ],
        },
        proof: {
          title: "The app behind this page",
          body: "Amplitude came to us as a rough concept. We set up the architecture, led the mobile team and took the app to both stores.",
        },
        steps: {
          title: "How we start",
          items: [
            {
              title: "Map the money and the data",
              body: "Which accounts, which transactions, which providers, and what data the app should never store on the phone.",
            },
            {
              title: "Agree who is responsible for what",
              body: "We build the app and its backend. Licences and legal advice stay with you and your advisers, and we build to what they require.",
            },
            {
              title: "Build the risky part first",
              body: "Bank connection and sign-in come before charts and settings, because that is where surprises hide.",
            },
            {
              title: "Test with real accounts",
              body: "Weekly test builds in your hands, then the store release once the numbers match.",
            },
          ],
        },
        fit: {
          title: "Is this the right service?",
          yes: [
            "You are building personal finance, budgeting or a payments front end",
            "You have a bank data provider, or need help connecting one",
            "You need a mobile lead for developers you already have",
          ],
          no: [
            "You need a licence or legal advice, which an engineering team can't give",
            "You want a trading engine or core banking system built from scratch",
          ],
        },
        faq: [
          {
            q: "Is React Native secure enough for a finance app?",
            a: "Security depends on how the app is built, not on the framework. Sign-in, encrypted storage, what stays on the server and how updates are reviewed matter far more. Amplitude runs on React Native on both stores.",
          },
          {
            q: "Can you work with our existing backend or bank data provider?",
            a: "Yes. We start by reading its documentation and testing the calls the app depends on, before we promise a timeline.",
          },
          {
            q: "Can you lead our own mobile developers?",
            a: "Yes. On Amplitude we set the architecture and coding standards, review every pull request and mentor the developers.",
          },
          commonFaq.nda,
          {
            q: "Who owns the code?",
            a: "You do, from day one: code, designs and store accounts.",
          },
        ],
        cta: {
          title: "Building something in finance?",
          body: "Tell us where you are: an idea, a prototype or an app that is already live.",
        },
      },
    },
  },
  {
    slug: "app-rescue-and-takeover",
    object: "layers",
    formServices: ["mobile"],
    projects: [],
    related: [
      "react-native-app-development",
      "hire-react-native-developers",
      "web-app-saas-development",
    ],
    posts: ["app-store-review-first-time", "react-native-or-native"],
    content: {
      en: {
        name: "App rescue and takeover",
        metaTitle: "App Rescue: We Take Over Existing Apps | TEOS IT",
        metaDescription:
          "Developer gone, releases stuck or app crashing? We audit existing React Native and web apps, fix what is urgent and take over the development.",
        title: "Your app is stuck. We take it over and get it moving.",
        lead: "The developer left, releases stopped, or every fix breaks something else. We read the code, tell you plainly what state it is in, and carry on from there.",
        includes: {
          title: "Problems we can help with",
          items: [
            {
              title: "The developer is gone",
              body: "No handover, no documentation. We work out how the app is built, released and hosted, and write it down.",
            },
            {
              title: "The stores reject updates",
              body: "Old SDK versions, missing privacy forms or a rejected review. We bring the app up to current store requirements.",
            },
            {
              title: "It crashes or it's slow",
              body: "We add error tracking first, so we fix what your users really hit instead of guessing.",
            },
            {
              title: "React Native is years behind",
              body: "Upgrades in steps you can release, instead of one big change that stops everything.",
            },
            {
              title: "Every change takes too long",
              body: "We find the parts that slow the work down, and clean up those instead of rewriting the app.",
            },
            {
              title: "Nobody knows who owns what",
              body: "Store accounts, domains, servers, keys. We help you list them and move them into your name.",
            },
          ],
        },
        steps: {
          title: "How a takeover works",
          items: [
            {
              title: "Access and a first look",
              body: "You share the code and the accounts you have. We check that the app builds and can be released at all.",
            },
            {
              title: "Code audit",
              body: "You get a written summary: what is fine, what is risky, what to fix first and what it will take.",
            },
            {
              title: "Urgent fixes",
              body: "Crashes, blocked releases and security problems come before anything new.",
            },
            {
              title: "A plan for the rest",
              body: "We continue month by month, or hand the project over to your own team with notes they can use.",
            },
          ],
        },
        fit: {
          title: "Repair it or start again?",
          yes: [
            "People use the app and the main idea works",
            "It is built with React Native, Expo, React or Next.js",
            "You have the source code, or can get it",
          ],
          no: [
            "The source code is lost, so a new build is the realistic option",
            "It is a fully native Swift or Kotlin app, which needs a native team",
            "The product itself is changing so much that little would remain",
          ],
        },
        faq: [
          {
            q: "Will you tell us to rewrite everything?",
            a: "Only if the audit shows that repairing costs more than rebuilding, and we will show you why. Usually the better path is to fix the app in steps while it stays live.",
          },
          {
            q: "What do you need to start?",
            a: "Access to the source code, and to the store accounts and servers if you have them. If some access is missing, we help you find out who holds it.",
          },
          {
            q: "Can we stop after the audit?",
            a: "Yes. The audit is yours, and you can give it to any other team.",
          },
          {
            q: "Can you work next to our current developers?",
            a: "Yes. We can review their code, unblock a release or lead the team for a while.",
          },
        ],
        cta: {
          title: "Tell us what is going wrong.",
          body: "Describe the app and the problem. We will tell you whether we can help, and what we would look at first.",
        },
      },
    },
  },
  {
    slug: "hire-react-native-developers",
    object: "team",
    formServices: ["team"],
    projects: ["amplitude"],
    testimonial: "amplitude",
    related: [
      "react-native-app-development",
      "app-rescue-and-takeover",
      "fintech-app-development",
    ],
    posts: ["react-native-or-native"],
    content: {
      en: {
        name: "Hire React Native developers",
        metaTitle: "Hire React Native Developers in Europe | TEOS IT",
        metaDescription:
          "Senior React Native developers who join your team, tools and sprints. CET time zone, fluent English, monthly engagement you can cancel with notice.",
        title: "Hire React Native developers who can also lead.",
        lead: "Our engineers join your team, your tools and your sprints. If you have developers but nobody to set the direction, we can take the lead role too.",
        includes: {
          title: "Ways we join a team",
          items: [
            {
              title: "An extra pair of hands",
              body: "A senior React Native or web engineer who takes tickets, writes tests and reviews code like the rest of your team.",
            },
            {
              title: "A mobile team lead",
              body: "Architecture, coding standards, pull request reviews and release planning for the developers you already have.",
            },
            {
              title: "A web team that needs an app",
              body: "Your team knows React but not the stores. We build the mobile part together and leave the knowledge with you.",
            },
            {
              title: "Mentoring",
              body: "Regular reviews and pairing for junior developers, so the team gets stronger and needs us less over time.",
            },
          ],
        },
        proof: {
          title: "What leading a team looked like",
          body: "On Amplitude we set the architecture, reviewed the pull requests and mentored the developers, while shipping regular releases to both stores.",
        },
        steps: {
          title: "From first call to first commit",
          items: [
            {
              title: "A call about your team",
              body: "Who you have, what you build and where it hurts. We tell you whether you need a developer, a lead or neither.",
            },
            {
              title: "Meet the engineer",
              body: "You talk to the person who would join you, about your real code and not trivia questions.",
            },
            {
              title: "Start with real work",
              body: "Access, setup and a small task that goes to production, so both sides see how we work together.",
            },
            {
              title: "Month by month",
              body: "A monthly engagement that you can cancel with one month's notice, or grow when there is more to do.",
            },
          ],
        },
        fit: {
          title: "Is a developer from us the right choice?",
          yes: [
            "You have a product and a backlog, but not enough hands",
            "Your working day overlaps with Central European Time",
            "You want someone who speaks up when a plan looks wrong",
          ],
          no: [
            "You need ten developers next week, because we are a small team",
            "You need someone in your office every day",
            "You want a finished app and not a colleague; a fixed-scope project fits better",
          ],
        },
        faq: [
          {
            q: "Where are your developers?",
            a: "We are based in Novi Sad, Serbia, in the CET time zone. That is the same working day as Germany, Switzerland, the Netherlands and Belgium, and one hour ahead of the UK.",
          },
          commonFaq.usHours,
          {
            q: "Which tools do you work with?",
            a: "Yours. We are used to Jira, GitHub, Slack and Microsoft Teams, and to working in Scrum.",
          },
          {
            q: "How do we end the engagement?",
            a: "With one month's notice. We use that month to finish open work and hand over to your team.",
          },
          {
            q: "What does it cost?",
            a: "It is a monthly engagement. The price depends on the role and the hours, and you get an offer after the first call.",
          },
          commonFaq.invoicing,
          {
            q: "Who owns the code?",
            a: "You do. Everything is written in your repository, under your accounts.",
          },
        ],
        cta: {
          title: "Who is missing on your team?",
          body: "Tell us about the product, the stack and the gap. We will say honestly whether we are the right people.",
        },
      },
    },
  },
  {
    slug: "web-app-saas-development",
    object: "laptop",
    formServices: ["web", "backend"],
    projects: ["check-solar", "bukiraj"],
    testimonial: "checkSolar",
    related: [
      "ai-automation",
      "react-native-app-development",
      "app-rescue-and-takeover",
    ],
    posts: ["mvp-cost", "ai-assistant-in-existing-app"],
    content: {
      en: {
        name: "Web app and SaaS development",
        metaTitle: "SaaS & Web App Development with Next.js | TEOS IT",
        metaDescription:
          "SaaS products, dashboards and web platforms on Next.js and React: accounts, subscriptions, admin tools and pages that Google can find.",
        title: "SaaS and web app development, built to be found and used.",
        lead: "We build web platforms, SaaS products and dashboards on Next.js: the part your customers see, the tools your team uses, and the backend underneath.",
        includes: {
          title: "What you get",
          items: [
            {
              title: "Accounts, roles and teams",
              body: "Sign-up, permissions and separate data for every customer, checked in the database and not only on the screen.",
            },
            {
              title: "Plans and subscriptions",
              body: "Paid plans with different limits, trials and upgrades, with the rules in one place so you can change them later.",
            },
            {
              title: "Admin tools",
              body: "The screens your own team needs to manage customers, content and bookings without calling a developer.",
            },
            {
              title: "Pages that rank",
              body: "Fast, server-rendered pages with clean addresses and structured data, so search engines can read the product.",
            },
            {
              title: "More than one language",
              body: "Languages planned from the start, including addresses, emails and dates. Both of our web projects run in two.",
            },
            {
              title: "A mobile app when you need one",
              body: "React on the web and React Native on the phone can share types and logic, so the app doesn't start from zero.",
            },
          ],
        },
        proof: {
          title: "Two platforms, both live",
          body: "A comparison service for German homeowners, and our own booking product with paid plans.",
        },
        steps: {
          title: "How we build it",
          items: [
            {
              title: "Find the core",
              body: "The one thing a customer would pay for. Everything else is sorted into now, later and never.",
            },
            {
              title: "Design the main flow",
              body: "From landing on the page to getting the result, as a clickable prototype you can show to real customers.",
            },
            {
              title: "Build in weekly steps",
              body: "A preview link you can open every week, with real data as early as possible.",
            },
            {
              title: "Launch and measure",
              body: "Analytics, error tracking and search setup from the first day, so the next decision is based on use.",
            },
          ],
        },
        fit: {
          title: "Is this the right service?",
          yes: [
            "You have a SaaS idea and need a first version to sell",
            "Your business runs on spreadsheets and emails that a web app could replace",
            "Your current platform is too slow or too hard to change",
          ],
          no: [
            "You need a simple company site, where a website builder is cheaper",
            "You want a standard online shop, where Shopify is the better start",
          ],
        },
        faq: [
          {
            q: "How much does a SaaS MVP cost?",
            a: "Our projects start at €10,000. User roles, payments and integrations move the price most. After discovery you get a fixed price and a timeline.",
          },
          {
            q: "Why Next.js?",
            a: "One framework covers public pages that search engines can read and the app behind the login. It is widely used, so you can find other developers for it if you ever need to.",
          },
          {
            q: "Can you continue an existing web app?",
            a: "Yes, if it is built with React or Next.js. We start with a short code audit, then fix what is urgent and plan the rest.",
          },
          commonFaq.usHours,
          commonFaq.invoicing,
          {
            q: "Who owns the code and the hosting?",
            a: "You do. The repository, the domain, the database and the hosting account are yours.",
          },
        ],
        cta: {
          title: "Tell us about your platform.",
          body: "What should it do, for whom, and what are people using today instead?",
        },
      },
    },
  },
  {
    slug: "ai-automation",
    object: "board",
    formServices: ["ai"],
    projects: [],
    related: [
      "web-app-saas-development",
      "react-native-app-development",
      "app-rescue-and-takeover",
    ],
    posts: ["ai-assistant-in-existing-app"],
    content: {
      en: {
        name: "AI features and automation",
        metaTitle: "AI Integration & Automation for Your App | TEOS IT",
        metaDescription:
          "Assistants, document search and automations added to the app you already have. We start with one task, test it on your data and measure if it helps.",
        title: "AI integration that does one real job well.",
        lead: "We add assistants, document search and automations to apps and internal tools. We start with one task, test it on your own data, and only build further if it helps.",
        includes: {
          title: "What we build",
          items: [
            {
              title: "Assistants inside your app",
              body: "Chat or suggestions that know what the user is looking at, with the old way of doing the task still one tap away.",
            },
            {
              title: "Search over your documents",
              body: "Answers from your own contracts, manuals or tickets, with a link to the source so people can check them.",
            },
            {
              title: "Automations",
              body: "Reading incoming emails and files, filling in fields, sorting and routing, with a person approving what matters.",
            },
            {
              title: "Checks and limits",
              body: "A set of real examples that runs after every change, limits on spending, and a clear view of what each request costs.",
            },
          ],
        },
        steps: {
          title: "Small first, then bigger",
          items: [
            {
              title: "Pick one task",
              body: "Something that happens often, takes time and has a clear right answer. We say so if AI is the wrong tool for it.",
            },
            {
              title: "Try it on your data",
              body: "A small test with real examples, before anyone builds screens. If the quality isn't there, you find out early.",
            },
            {
              title: "Put it in the product",
              body: "One endpoint and one or two screens, with results that people can edit or reject.",
            },
            {
              title: "Measure",
              body: "How often people use it, how often they keep the result, and what it costs. Then we decide what comes next.",
            },
          ],
        },
        fit: {
          title: "Is your task a good fit?",
          yes: [
            "People read, sort or rewrite the same kind of text every day",
            "Answers are hidden in documents that nobody has time to search",
            "A person can check the result quickly",
          ],
          no: [
            "A wrong answer would be dangerous and nobody would check it",
            "A simple rule or a form would solve it",
            "You want AI in the product mainly to say that it's there",
          ],
        },
        faq: [
          {
            q: "Which AI models do you use?",
            a: "Mostly models from OpenAI and Anthropic. We choose after testing a few on your examples, and build it so the model can be changed later.",
          },
          {
            q: "Can you add AI to an app you didn't build?",
            a: "Yes. A focused first feature usually needs one endpoint and one or two screens, so it can be added without rebuilding the app.",
          },
          {
            q: "How long does the first feature take?",
            a: "For an app with a working backend, typically weeks, not months. The slowest part is usually deciding exactly what the feature should do.",
          },
          commonFaq.nda,
          {
            q: "What happens with our data?",
            a: "We agree that before we start: which data may leave your systems, which provider gets it and what must never be sent.",
          },
        ],
        cta: {
          title: "Which task would you hand over first?",
          body: "Describe it in a few lines. We will tell you whether AI is a good tool for it.",
        },
      },
    },
  },
]

export function getService(slug: string) {
  return services.find((s) => s.slug === slug)
}

/** Landing pages written in this language, in menu order. */
export function servicesIn(locale: Locale) {
  return serviceSlugs.flatMap((slug) => {
    const content = getService(slug)?.content[locale]
    return content ? [{ slug, content }] : []
  })
}
