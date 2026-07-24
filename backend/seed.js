import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";
import WorkerProfile from "./models/WorkerProfile.js";
import EmployerProfile from "./models/EmployerProfile.js";
import Job from "./models/Job.js";
import { currencyForCountry } from "./utils/currency.js";

dotenv.config();

const PASSWORD = "Password123"; // same password for every seed account, for easy testing

const EMPLOYERS = [
  {
    fullName: "David Mwangi",
    email: "employer.kenya@test.com",
    companyName: "BuildRight Contractors",
    industry: "construction",
    country: "Kenya",
    county: "Nairobi",
    town: "Westlands",
    websiteUrl: "buildright.co.ke",
    description:
      "Nairobi-based construction firm specializing in commercial and residential builds.",
  },
  {
    fullName: "Sarah Khan",
    email: "employer.pakistan@test.com",
    companyName: "TechNova Solutions",
    industry: "technology",
    country: "Pakistan",
    county: "Punjab",
    town: "Lahore",
    websiteUrl: "technova.pk",
    description:
      "Software house building MERN-stack products for regional and global clients.",
  },
  {
    fullName: "James Carter",
    email: "employer.usa@test.com",
    companyName: "Swift Logistics",
    industry: "driving & delivery",
    country: "United States",
    county: "Texas",
    town: "Austin",
    websiteUrl: "swiftlogistics.com",
    description:
      "Regional delivery and freight company serving the greater Austin metro area.",
  },
  {
    fullName: "Amina Yusuf",
    email: "employer.nigeria@test.com",
    companyName: "SparkClean Services",
    industry: "cleaning",
    country: "Nigeria",
    county: "Lagos",
    town: "Ikeja",
    websiteUrl: "sparkclean.ng",
    description: "Commercial and residential cleaning services across Lagos.",
  },
];

const WORKERS = [
  {
    fullName: "Jane Doe",
    email: "worker.jane@test.com",
    headline: "Experienced Delivery Driver",
    bio: "5+ years driving experience with a clean record. Reliable and punctual.",
    skills: ["Driving", "Navigation", "Valid License", "Customer Service"],
    experienceYears: 5,
    educationLevel: "secondary",
    county: "Nairobi",
    town: "Westlands",
    preferredJobType: "full-time",
    expectedSalary: 40000,
  },
  {
    fullName: "Ali Raza",
    email: "worker.ali@test.com",
    headline: "MERN Stack Developer",
    bio: "Full-stack developer specializing in React, Node.js, and MongoDB. 3 years of freelance and agency experience.",
    skills: [
      "React",
      "Node.js",
      "MongoDB",
      "Express",
      "JavaScript",
      "Tailwind CSS",
    ],
    experienceYears: 3,
    educationLevel: "degree",
    county: "Punjab",
    town: "Lahore",
    preferredJobType: "contract",
    expectedSalary: 150000,
  },
  {
    fullName: "Grace Wanjiru",
    email: "worker.grace@test.com",
    headline: "Professional Office Cleaner",
    bio: "Detail-oriented cleaner with experience in both residential and commercial spaces.",
    skills: ["Cleaning", "Attention to Detail", "Time Management"],
    experienceYears: 2,
    educationLevel: "primary",
    county: "Nairobi",
    town: "Nairobi CBD",
    preferredJobType: "part-time",
    expectedSalary: 22000,
  },
  {
    fullName: "Michael Johnson",
    email: "worker.michael@test.com",
    headline: "Class-A CDL Truck Driver",
    bio: "10 years of long-haul and regional trucking experience across the Southwest.",
    skills: ["Driving", "CDL Class A", "Logistics", "Route Planning"],
    experienceYears: 10,
    educationLevel: "secondary",
    county: "Texas",
    town: "Austin",
    preferredJobType: "full-time",
    expectedSalary: 5200,
  },
  {
    fullName: "Chidinma Okafor",
    email: "worker.chidinma@test.com",
    headline: "IT Support Technician",
    bio: "Certified IT support specialist with strong troubleshooting and networking skills.",
    skills: ["Networking", "Windows OS", "Help Desk", "Hardware Repair"],
    experienceYears: 4,
    educationLevel: "diploma",
    county: "Lagos",
    town: "Ikeja",
    preferredJobType: "any",
    expectedSalary: 180000,
  },
];

// Jobs keyed by employer email — matched up to the employer created above
const JOBS_BY_EMPLOYER = {
  "employer.kenya@test.com": [
    {
      title: "Site Supervisor",
      category: "construction",
      description:
        "Oversee daily operations on residential construction sites, manage subcontractors, and ensure safety compliance across all active projects.",
      requirements:
        "3+ years supervisory experience. OSHA safety certification preferred.",
      jobType: "full-time",
      workMode: "on-site",
      experienceLevel: "mid",
      skillsRequired: [
        "Site Management",
        "Safety Compliance",
        "Team Leadership",
      ],
      county: "Nairobi",
      town: "Westlands",
      salaryMin: 55000,
      salaryMax: 75000,
      vacancies: 2,
      isFeatured: true,
    },
    {
      title: "Delivery Driver",
      category: "driving & delivery",
      description:
        "Deliver construction materials to job sites across Nairobi. Must have a valid driving license and clean driving record.",
      jobType: "full-time",
      workMode: "on-site",
      experienceLevel: "entry",
      skillsRequired: ["Driving", "Navigation", "Valid License"],
      county: "Nairobi",
      town: "Mombasa Road",
      salaryMin: 35000,
      salaryMax: 45000,
      vacancies: 3,
    },
  ],
  "employer.pakistan@test.com": [
    {
      title: "MERN Stack Developer",
      category: "technology",
      description:
        "Build and maintain full-stack web applications for our client portfolio. Work directly with senior engineers on production systems.",
      requirements:
        "Strong knowledge of React, Node.js, Express, and MongoDB. Git experience required.",
      benefits: "Remote-friendly, health insurance, annual bonus.",
      jobType: "full-time",
      workMode: "hybrid",
      experienceLevel: "mid",
      skillsRequired: ["React", "Node.js", "MongoDB", "Express", "JavaScript"],
      county: "Punjab",
      town: "Lahore",
      salaryMin: 120000,
      salaryMax: 180000,
      vacancies: 2,
      isFeatured: true,
    },
    {
      title: "Junior Frontend Developer",
      category: "technology",
      description:
        "Assist in building responsive UI components using React and Tailwind CSS under senior developer guidance.",
      jobType: "full-time",
      workMode: "remote",
      experienceLevel: "junior",
      skillsRequired: ["React", "Tailwind CSS", "JavaScript"],
      county: "Punjab",
      town: "Lahore",
      salaryMin: 60000,
      salaryMax: 90000,
      vacancies: 1,
    },
  ],
  "employer.usa@test.com": [
    {
      title: "Regional Truck Driver",
      category: "driving & delivery",
      description:
        "Regional delivery routes across Central Texas. Home most nights. Well-maintained fleet.",
      requirements: "Valid Class A CDL, 2+ years experience, clean MVR.",
      jobType: "full-time",
      workMode: "on-site",
      experienceLevel: "mid",
      skillsRequired: ["CDL Class A", "Driving", "Route Planning"],
      county: "Texas",
      town: "Austin",
      salaryMin: 4800,
      salaryMax: 6000,
      vacancies: 4,
      isFeatured: true,
    },
  ],
  "employer.nigeria@test.com": [
    {
      title: "Office Cleaning Staff",
      category: "cleaning",
      description:
        "Daily cleaning and maintenance of corporate office spaces across Ikeja business district.",
      jobType: "part-time",
      workMode: "on-site",
      experienceLevel: "entry",
      skillsRequired: ["Cleaning", "Attention to Detail"],
      county: "Lagos",
      town: "Ikeja",
      salaryMin: 25000,
      salaryMax: 35000,
      vacancies: 5,
    },
    {
      title: "IT Support Technician",
      category: "technology",
      description:
        "Provide first-line IT support to office staff, manage hardware inventory, and troubleshoot network issues.",
      jobType: "contract",
      workMode: "on-site",
      experienceLevel: "junior",
      skillsRequired: ["Networking", "Windows OS", "Help Desk"],
      county: "Lagos",
      town: "Ikeja",
      salaryMin: 150000,
      salaryMax: 200000,
      vacancies: 1,
      isFeatured: true,
    },
  ],
};

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  // Clean previous seed accounts only (safe — won't touch real user data)
  const seedEmails = [
    ...EMPLOYERS.map((e) => e.email),
    ...WORKERS.map((w) => w.email),
  ];
  const existingUsers = await User.find({ email: { $in: seedEmails } });
  const existingIds = existingUsers.map((u) => u._id);
  await Job.deleteMany({ employer: { $in: existingIds } });
  await WorkerProfile.deleteMany({ user: { $in: existingIds } });
  await EmployerProfile.deleteMany({ user: { $in: existingIds } });
  await User.deleteMany({ email: { $in: seedEmails } });
  console.log("Cleared previous seed data.");

  // ── Create employers ──────────────────────────────────
  for (const emp of EMPLOYERS) {
    const user = await User.create({
      fullName: emp.fullName,
      email: emp.email,
      passwordHash,
      role: "employer",
      isVerified: true,
    });

    await EmployerProfile.create({
      user: user._id,
      companyName: emp.companyName,
      industry: emp.industry,
      country: emp.country,
      county: emp.county,
      town: emp.town,
      websiteUrl: emp.websiteUrl,
      description: emp.description,
      isVerifiedCompany: true,
    });

    const currency = currencyForCountry(emp.country).code;
    const jobsForThisEmployer = JOBS_BY_EMPLOYER[emp.email] || [];

    for (const job of jobsForThisEmployer) {
      await Job.create({
        ...job,
        employer: user._id,
        currency,
        status: "active",
        publishedAt: new Date(),
      });
    }

    console.log(
      `Created employer: ${emp.companyName} (${emp.country}, ${currency}) — ${jobsForThisEmployer.length} jobs`
    );
  }

  // ── Create workers ────────────────────────────────────
  for (const w of WORKERS) {
    const user = await User.create({
      fullName: w.fullName,
      email: w.email,
      passwordHash,
      role: "worker",
      isVerified: true,
    });

    await WorkerProfile.create({
      user: user._id,
      headline: w.headline,
      bio: w.bio,
      skills: w.skills,
      experienceYears: w.experienceYears,
      educationLevel: w.educationLevel,
      county: w.county,
      town: w.town,
      preferredJobType: w.preferredJobType,
      expectedSalary: w.expectedSalary,
      isAvailable: true,
    });

    console.log(`Created worker: ${w.fullName} (${w.county})`);
  }

  console.log("\n✅ Seed complete.");
  console.log(`All accounts use password: ${PASSWORD}\n`);
  console.log("Login as any of:");
  [...EMPLOYERS, ...WORKERS].forEach((p) => console.log(`  ${p.email}`));

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
