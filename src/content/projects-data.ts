// Projects kept from the shared Infomover / Productiviti work.

export interface ProjectImage {
  url: string;
  alt: string;
}

export interface Technology {
  name: string;
  color?: string;
}

export interface Project {
  id: string;
  img: string;
  title: string;
  desc: string;
  longDesc?: string;
  technologies?: Technology[];
  images?: ProjectImage[];
  demoLink?: string;
  githubLink?: string;
  duration?: string;
  category: ("web" | "mobile" | "fullstack" | "ai")[];
}

export const PROJECTS: Project[] = [
  {
    id: "kavengo",
    img: "/image/kavengo-1.jpg",
    title: "Kavengo - Premium Home Decor Store",
    desc: "E-commerce platform for a Turkey-based client — canvas prints, glass wall art, wallpaper and rugs, with Iyzico payments.",
    longDesc:
      "Kavengo is a premium home-decor e-commerce platform for a Turkey-based client, curated for modern interiors. Customers browse and buy canvas wall art, tempered glass pieces, removable wallpaper and washable area rugs through a polished, conversion-focused shopping experience.\n\nAt TechKun I developed the responsive storefront with product browsing, search, auth flows and account pages. Checkout uses Iyzico payments with order status polling. I also built admin modules for products, promotions, shipping and orders, with Cloudinary uploads and Excel bulk product upload — shipping the live storefront at kavengo.com.",
    technologies: [
      { name: "Next.js", color: "blue" },
      { name: "React", color: "blue" },
      { name: "TypeScript", color: "blue" },
      { name: "Tailwind CSS", color: "blue" },
      { name: "shadcn/ui", color: "purple" },
      { name: "Iyzico", color: "blue" },
      { name: "Cloudinary", color: "orange" },
      { name: "REST APIs", color: "blue" },
    ],
    category: ["web", "fullstack"],
    duration: "Jun 2025 - Present",
    images: [
      { url: "/image/kavengo-1.jpg", alt: "Kavengo homepage hero" },
      { url: "/image/kavengo-2.png", alt: "Product catalog and filters" },
      { url: "/image/kavengo-4.jpg", alt: "Product detail page" },
      { url: "/image/kavengo-3.png", alt: "Footer and newsletter" },
    ],
    demoLink: "https://www.kavengo.com/",
  },
  {
    id: "career-bridge",
    img: "/image/careerbridge (5).png",
    title: "CareerBridge: Connecting Talent",
    desc: "CareerBridge is a Next.js-powered job platform offering advanced search, personalized recommendations, and application tracking.",
    longDesc:
      "CareerBridge is an innovative job platform that connects job seekers with exciting opportunities. Built with Next.js and React, it offers a seamless user experience with advanced search, personalized recommendations, and application tracking. The platform integrates modern UI components, data visualization, and interactive maps. It utilizes Redux for state management and React Slick for carousels. CareerBridge empowers job seekers to discover and apply for positions while helping employers efficiently manage hiring.",
    technologies: [
      { name: "Next.js", color: "blue" },
      { name: "Bootstrap", color: "blue" },
      { name: "Redux-toolkit", color: "blue" },
      { name: "AOS", color: "blue" },
      { name: "Chart.js", color: "blue" },
    ],
    category: ["web"],
    duration: "Aug 2024 - Nov 2024",
    images: [
      { url: "/image/careerbridge (3).png", alt: "Landing Page 1" },
      { url: "/image/careerbridge (4).png", alt: "Landing Page 2" },
      { url: "/image/careerbridge (5).png", alt: "Landing Page 3" },
      { url: "/image/careerbridge1.png", alt: "Landing Page mobile" },
      { url: "/image/careerbridge1 (1).png", alt: "Landing Page mobile" },
    ],
    demoLink: "https://careerbridgebyusaid.vercel.app",
  },
  {
    id: "hiretalentt",
    img: "/image/hiretalentt (5).png",
    title: "HireTalentt - Freelance Marketplace",
    desc: "A modern freelancing platform connecting businesses with skilled professionals, enabling seamless hiring and project collaboration.",
    longDesc:
      "HireTalentt is a comprehensive freelancing platform designed to connect businesses, startups, and entrepreneurs with top-tier freelance professionals from across the globe. Built with Next.js and a scalable architecture, the platform emphasizes speed, user experience, and reliability while maintaining a modern and intuitive design.\n\nThe platform provides a dual experience—businesses can post projects, browse through a diverse pool of talent, and seamlessly manage their hiring process, while freelancers can create professional profiles, showcase their skills, and apply for projects that match their expertise. With advanced search and filtering, businesses can quickly find the right talent based on skillset, experience, and budget.\n\nHireTalentt prioritizes trust and transparency. Verified profiles, detailed freelancer portfolios, and client reviews ensure that both sides have confidence in their collaborations. The platform supports secure communication, milestone-based payments, and efficient project tracking, reducing the friction commonly experienced in freelance hiring.\n\nOne of the standout features is its streamlined onboarding and Google Sign-In integration, allowing users to quickly set up accounts and start engaging without unnecessary friction. State management with Zustand ensures smooth user flows, while Formik and Yup provide robust validation and form handling for critical sections such as project postings, applications, and account management.\n\nFrom a business perspective, HireTalentt empowers companies to scale quickly by providing access to a global talent pool, while freelancers benefit from fair opportunities, project diversity, and visibility. Tailwind and PrimeReact power the responsive design, ensuring the platform works seamlessly across devices—whether on desktop or mobile.\n\nIn essence, HireTalentt is not just another freelancing platform—it’s a modern, reliable, and scalable solution built for the future of work. By combining technology, usability, and trust, it creates an ecosystem where businesses can grow and freelancers can thrive.",
    technologies: [
      { name: "Next.js", color: "blue" },
      { name: "React", color: "blue" },
      { name: "Tailwind CSS", color: "blue" },
      { name: "PrimeReact", color: "orange" },
      { name: "Zustand", color: "purple" },
      { name: "RESTful APIs", color: "blue" },
      { name: "Google Sign-In", color: "blue" },
      { name: "TypeScript", color: "blue" },
      { name: "Formik", color: "purple" },
      { name: "Yup Validation", color: "purple" },
    ],
    category: ["web"],
    duration: "Mar 2024 - Aug 2024",
    images: [
      { url: "/image/hiretalentt (1).png", alt: "talent marketplace" },
      { url: "/image/hiretalentt (6).png", alt: "project posting interface" },
      { url: "/image/hiretalentt (5).png", alt: "freelancer profile" },
      { url: "/image/hiretalentt (2).png", alt: "client dashboard" },
      { url: "/image/hiretalentt (3).png", alt: "homepage" },
      { url: "/image/hiretalentt (8).png", alt: "project listing" },
      { url: "/image/hiretalentt (4).png", alt: "login and authentication" },
      { url: "/image/hiretalentt (7).png", alt: "search and filter" },
    ],
    demoLink: "https://www.hiretalentt.com/",
  },
  {
    id: "time-monitoring",
    img: "/image/productiviti.webp",
    title: "Time Monitoring Application",
    desc: "Productiviti is a workforce productivity and employee monitoring platform offering real-time activity logging and analytics.",
    longDesc:
      "Productiviti is a comprehensive solution designed to enhance workforce productivity through advanced monitoring and analytics. It provides real-time tracking of employee activities, delivering data-driven insights to optimize team performance. Key features include automated attendance tracking, enterprise asset management, and customizable monitoring parameters to meet diverse organizational needs. The platform offers both user-specific and business-wide analytics, allowing for a unified view of productivity metrics. With options for custom branding and flexible deployment, Productiviti caters to businesses seeking to improve efficiency and maintain compliance in today's dynamic work environments.",
    technologies: [
      { name: "React.js", color: "blue" },
      { name: "Prime React", color: "purple" },
      { name: "Typescript", color: "purple" },
      { name: "Chart.js", color: "purple" },
      { name: "formik", color: "purple" },
      { name: "Primeflex", color: "purple" },
    ],
    category: ["web", "fullstack"],
    duration: "Feb 2024 - Sept 2024",
    images: [
      { url: "/image/productiviti.webp", alt: "Dashboard" },
      { url: "/image/productiviti1.webp", alt: "Screenshots" },
      { url: "/image/productiviti2.webp", alt: "table" },
      { url: "/image/productiviti3.webp", alt: "Permissions" },
      { url: "/image/productiviti4.webp", alt: "App Usage" },
      { url: "/image/productiviti5.jpg", alt: "Table" },
      { url: "/image/productiviti6.jpg", alt: "Table" },
    ],
  },
  {
    id: "time-monitoring-mobile",
    img: "/image/productivitimobile.jpg",
    title: "Time Monitoring Mobile",
    desc: "Productiviti's mobile app provides real-time employee activity analytics for productivity optimization.",
    longDesc:
      "The Productiviti mobile application offers on-the-go access to comprehensive workforce productivity analytics. Users can monitor active versus idle time, track absenteeism, and review activity reports across various intervals—hourly, weekly, monthly, quarterly, and yearly. The app also provides insights into active applications used by employees, facilitating informed decisions to enhance team performance. Designed for simplicity and efficiency, the mobile app ensures that managers and team leaders can stay connected to key productivity metrics anytime, anywhere.",
    technologies: [
      { name: "React Native", color: "blue" },
      { name: "Expo", color: "purple" },
      { name: "Native Wind", color: "purple" },
      { name: "Native Base", color: "purple" },
      { name: "Context API", color: "purple" },
      { name: "Jest", color: "purple" },
    ],
    category: ["mobile"],
    duration: "Aug 2024 - Oct 2024",
    images: [
      { url: "/image/productivitimobile.jpg", alt: "mobile" },
      { url: "/image/productivitimobile1.jpg", alt: "mobile" },
      { url: "/image/productivitimobile6.png", alt: "mobile" },
      { url: "/image/productivitimobile2.jpg", alt: "mobile" },
      { url: "/image/productivitimobile4.jpg", alt: "mobile" },
    ],
  },
  {
    id: "productiviti-marketing",
    img: "/image/productiviti-web (7).png",
    title: "Productiviti Marketing Web",
    desc: "The Productiviti marketing website showcases the platform’s features, benefits, and solutions, guiding businesses toward productivity optimization.",
    longDesc:
      "The Productiviti marketing website serves as an engaging and informative platform designed to highlight the core offerings of the Productiviti solution. It provides a visually appealing and user-friendly interface to communicate the platform's benefits, such as real-time workforce monitoring, analytics, and productivity optimization.\n\nThis website aims to attract potential customers by showcasing key features through interactive visuals, testimonials, and case studies. It also simplifies navigation for businesses seeking information about the platform, pricing, and support. With clear calls-to-action and well-structured content, the marketing site effectively bridges the gap between the product and its target audience.",
    technologies: [
      { name: "Next js", color: "blue" },
      { name: "SEO", color: "blue" },
      { name: "Prime React", color: "purple" },
      { name: "Formik", color: "purple" },
      { name: "next-auth", color: "purple" },
      { name: "primeflex", color: "purple" },
      { name: "yup", color: "purple" },
    ],
    category: ["web"],
    duration: "May 2024 - Jul 2024",
    images: [
      { url: "/image/productiviti-web (7).png", alt: "marketing website" },
      { url: "/image/productiviti-web (4).png", alt: "marketing website" },
      { url: "/image/productiviti-web (5).png", alt: "marketing website" },
      { url: "/image/productiviti-web (3).png", alt: "marketing website" },
      { url: "/image/productiviti-web (6).png", alt: "marketing website" },
      { url: "/image/productiviti-web (2).png", alt: "marketing website" },
    ],
    demoLink: "https://www.productiviti.io",
  },
  {
    id: "ghar-dekho",
    img: "/image/ghar-dekho-mobile-1.png",
    title: "Ghar Dekho — Real Estate Marketplace",
    desc: "India-focused property marketplace with a consumer app and a companion admin APK — discovery, listings, chat, KYC, payments and ops in one product.",
    longDesc:
      "Ghar Dekho is a real-estate marketplace for India: buyers and renters discover homes; owners, brokers and builders list properties; agents run leads and visits; admins keep the marketplace clean. The product ships as two React Native APKs — the consumer app and a mobile-first admin console — on a shared Node/Express/Prisma backend.\n\nOn the consumer side I built location-aware discovery (Buy, Rent, Plot, Co-working), property detail with gallery and amenities, a multi-step Post Property flow with Cloudinary media, wishlist and history, property-linked real-time chat (Socket.io), memberships with PayU, EMI tools, and agent-mode CRM for leads, visits and team invites.\n\nThe admin APK covers the ops loop: attention dashboard, listing moderation (approve / reject / feature), agent KYC review, users and memberships, payments ledger, Hot Deals curation, and segmented push broadcasts — so the marketplace stays verified, monetized and live from phone.",
    technologies: [
      { name: "React Native", color: "blue" },
      { name: "TypeScript", color: "blue" },
      { name: "Zustand", color: "purple" },
      { name: "NativeWind", color: "blue" },
      { name: "Socket.io", color: "green" },
      { name: "Firebase", color: "orange" },
      { name: "PayU", color: "green" },
      { name: "Cloudinary", color: "orange" },
      { name: "Node.js", color: "green" },
      { name: "Prisma", color: "blue" },
      { name: "PostgreSQL", color: "blue" },
    ],
    category: ["mobile", "fullstack"],
    duration: "2025 - Present",
    images: [
      { url: "/image/ghar-dekho-mobile-1.png", alt: "Consumer app — home discovery and featured listings" },
      { url: "/image/ghar-dekho-admin-1.png", alt: "Admin APK — login, dashboard and listings moderation" },
      { url: "/image/ghar-dekho-mobile-2.png", alt: "Profile, history, listing wizard and EMI tools" },
      { url: "/image/ghar-dekho-admin-2.png", alt: "Payments, broadcasts, KYC and ops menu" },
      { url: "/image/ghar-dekho-mobile-5.png", alt: "Home feed with Buy Rent categories" },
      { url: "/image/ghar-dekho-mobile-6.png", alt: "Property chat with expert" },
      { url: "/image/ghar-dekho-mobile-7.png", alt: "Membership and plan status" },
      { url: "/image/ghar-dekho-mobile-8.png", alt: "Account type onboarding" },
      { url: "/image/ghar-dekho-admin-4.png", alt: "Admin dashboard needs-attention queue" },
      { url: "/image/ghar-dekho-admin-5.png", alt: "Listings pending review" },
      { url: "/image/ghar-dekho-admin-7.png", alt: "Payments and transaction ledger" },
      { url: "/image/ghar-dekho-admin-9.png", alt: "Broadcast campaign composer" },
      { url: "/image/ghar-dekho-admin-10.png", alt: "Agent KYC document review" },
    ],
  },
];
