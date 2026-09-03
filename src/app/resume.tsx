"use client";

import { Typography, Button } from "@material-tailwind/react";
import {
  AcademicCapIcon,
  BriefcaseIcon,
  CommandLineIcon,
  ArrowDownTrayIcon,
  LanguageIcon,
  SparklesIcon,
  DevicePhoneMobileIcon,
  CircleStackIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/solid";

const EDUCATION_ITEMS = [
  {
    title: "Bachelor of Technology — Artificial Intelligence & Data Science",
    period: "2021 – 2025",
    institution: "Jai Narain College of Technology (RGPV University), Bhopal",
    children: "Studied AI & DS with focus on practical programming, data structures, and software development.",
  },
];

const EXPERIENCE_ITEMS = [
  {
    title: "Software Developer",
    company: "TechKun",
    companyUrl: "https://techkun.vercel.app/",
    location: "Bhopal, Madhya Pradesh, India",
    period: "Jun 2025 – Jul 2026",
    children: [
      "Architected and delivered a full-featured e-commerce platform from scratch — owning UX research, Figma wireframes, component architecture, API integration, and mobile-responsive implementation.",
      "Engineered a library of reusable React components and custom hooks using shadcn/ui, reducing boilerplate and improving maintainability.",
      "Spearheaded R&D initiatives — evaluating new libraries, frontend patterns, and AI tooling to keep the team aligned with modern industry standards.",
      "Implemented advanced authentication (JWT, OAuth 2.0), dynamic routing, and SSG for content-heavy websites.",
      "Integrated RESTful APIs and configured Webpack with linters, Husky, and ESLint for development workflows.",
      "Owned end-to-end UI/UX design — producing user flows, interactive Figma prototypes, and scalable design systems.",
      "Applied lazy loading and optimization techniques to reduce page size and load times.",
    ],
  },
  {
    title: "Front End Developer",
    company: "Infomover Technologies",
    companyUrl: "https://infomovertech.com/",
    location: "Vadodara, Gujarat, India",
    period: "Feb 2024 – Jun 2025",
    children: [
      "Designed and developed the marketing website for a workforce monitoring platform using Next.js, including creating image content on Canva.",
      "Contributed to a Singapore-based client project, delivering pixel-perfect, responsive UI using Salesforce Lightning Web Components (LWC) based on detailed Figma layouts.",
      "Built a cross-platform React Native mobile app for time monitoring, providing easy access to workforce data on mobile devices.",
      "Created scalable design systems with reusable atomic components (Button, Input, Dropdown, Form Fields) using TypeScript and ES6.",
      "Proficient in React + Tailwind CSS, specializing in theme variations and pixel-perfect design implementation.",
    ],
  },
];

const SKILLS_ITEMS = [
  {
    icon: CommandLineIcon,
    title: "Frontend",
    children: "React.js, Next.js, JavaScript, TypeScript, HTML5, CSS3, RESTful APIs",
  },
  {
    icon: DevicePhoneMobileIcon,
    title: "Mobile Development",
    children: "React Native, Expo, NativeBase, NativeWind, React Navigation",
  },
  {
    icon: SparklesIcon,
    title: "UI & Styling",
    children: "Tailwind CSS, Material UI, Bootstrap, shadcn/ui, PrimeReact, PrimeFlex",
  },
  {
    icon: CircleStackIcon,
    title: "Database",
    children: "MongoDB, Supabase, MySQL, PostgreSQL",
  },
  {
    icon: WrenchScrewdriverIcon,
    title: "Tools & Design",
    children: "Git, GitHub, Figma, Canva, Postman, Webpack, ESLint, Husky",
  },
  {
    icon: LanguageIcon,
    title: "Languages",
    children: "English, Hindi",
  },
];

export function Resume() {
  return (
    <section className="px-8 py-24">
      <div className="container mx-auto max-w-6xl">
        {/* Header Section */}
        <div className="text-center mb-16">
          <Typography
            variant="h2"
            color="blue-gray"
            className="mb-3 font-bold"
            placeholder={undefined}
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
          >
            My Experience
          </Typography>
          <Typography
            className="font-normal text-gray-500 lg:w-2/3 mx-auto"
            placeholder={undefined}
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
          >
            Dedicated Frontend & Mobile App Developer with hands-on experience building modern, responsive, and scalable
            web and mobile applications using React.js, React Native, TypeScript, Next.js, and TailwindCSS.
          </Typography>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column - Experience */}
          <div className="lg:col-span-8">
            <div className="space-y-12">
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <BriefcaseIcon className="h-8 w-8 text-blue-500" />
                  <Typography
                    variant="h4"
                    color="blue-gray"
                    placeholder={undefined}
                    onPointerEnterCapture={undefined}
                    onPointerLeaveCapture={undefined}
                  >
                    Work Experience
                  </Typography>
                </div>

                <div className="space-y-10">
                  {EXPERIENCE_ITEMS.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative pl-8 border-l-2 border-gray-200"
                    >
                      <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-blue-500"></div>
                      <Typography
                        variant="h6"
                        color="blue-gray"
                        className="mb-1"
                        placeholder={undefined}
                        onPointerEnterCapture={undefined}
                        onPointerLeaveCapture={undefined}
                      >
                        {item.title}
                      </Typography>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <a
                          href={item.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-medium"
                        >
                          {item.company}
                        </a>
                        <span className="text-gray-400 text-sm">— {item.location}</span>
                      </div>
                      <Typography
                        variant="small"
                        className="mb-4 text-gray-600 font-semibold"
                        placeholder={undefined}
                        onPointerEnterCapture={undefined}
                        onPointerLeaveCapture={undefined}
                      >
                        {item.period}
                      </Typography>
                      <div className="space-y-2">
                        {item.children.map((point, i) => (
                          <div key={i} className="flex gap-3">
                            <span className="text-blue-500 font-bold mt-0.5">•</span>
                            <Typography
                              className="text-gray-700 text-sm"
                              placeholder={undefined}
                              onPointerEnterCapture={undefined}
                              onPointerLeaveCapture={undefined}
                            >
                              {point}
                            </Typography>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Education & Skills */}
          <div className="lg:col-span-4 space-y-10">
            {/* Education */}
            <div>
              <div className="flex items-center gap-4 mb-6">
                <AcademicCapIcon className="h-8 w-8 text-blue-500" />
                <Typography
                  variant="h4"
                  color="blue-gray"
                  placeholder={undefined}
                  onPointerEnterCapture={undefined}
                  onPointerLeaveCapture={undefined}
                >
                  Education
                </Typography>
              </div>

              <div className="space-y-4">
                {EDUCATION_ITEMS.map((item, idx) => (
                  <div key={idx}>
                    <Typography
                      variant="h6"
                      color="blue-gray"
                      className="mb-1"
                      placeholder={undefined}
                      onPointerEnterCapture={undefined}
                      onPointerLeaveCapture={undefined}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      className="text-gray-700 mb-1 text-sm"
                      placeholder={undefined}
                      onPointerEnterCapture={undefined}
                      onPointerLeaveCapture={undefined}
                    >
                      {item.institution}
                    </Typography>
                    <Typography
                      variant="small"
                      className="text-gray-600 mb-2 font-semibold"
                      placeholder={undefined}
                      onPointerEnterCapture={undefined}
                      onPointerLeaveCapture={undefined}
                    >
                      {item.period}
                    </Typography>
                    <Typography
                      className="text-gray-600 text-sm"
                      placeholder={undefined}
                      onPointerEnterCapture={undefined}
                      onPointerLeaveCapture={undefined}
                    >
                      {item.children}
                    </Typography>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div>
              <div className="flex items-center gap-4 mb-6">
                <CommandLineIcon className="h-8 w-8 text-blue-500" />
                <Typography
                  variant="h4"
                  color="blue-gray"
                  placeholder={undefined}
                  onPointerEnterCapture={undefined}
                  onPointerLeaveCapture={undefined}
                >
                  Skills
                </Typography>
              </div>
              {SKILLS_ITEMS.map((item, idx) => (
                <div key={idx} className="mb-6">
                  <Typography
                    variant="h6"
                    color="blue-gray"
                    className="mb-3 flex items-center gap-2"
                    placeholder={undefined}
                    onPointerEnterCapture={undefined}
                    onPointerLeaveCapture={undefined}
                  >
                    <item.icon className="h-5 w-5 text-blue-500" />
                    {item.title}
                  </Typography>
                  <div className="flex flex-wrap gap-2">
                    {item.children.split(", ").map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Download CV Button */}
            <Button
              size="lg"
              color="blue-gray"
              className="flex items-center gap-3"
              onClick={() => window.open("/Musharraf-CV.pdf", "_blank")}
              fullWidth
              placeholder={undefined}
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
            >
              Download CV
              <ArrowDownTrayIcon className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Resume;
