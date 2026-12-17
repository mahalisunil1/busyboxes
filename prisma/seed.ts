import {
  PrismaClient,
  AuthProvider,
  CompanyMemberRole,
  JobType,
  WorkLocation,
  ExperienceLevel,
  ApplicationStatus,
  SellerTier,
  PackageTier,
  OrderStatus,
  LedgerEntryType,
  LedgerStatus,
  AlertFrequency,
  SavedItemType,
} from '@prisma/client';
import {
  DEMO_PERSONAS,
  INITIAL_JOBS,
  INITIAL_GIGS,
  INITIAL_APPLICATIONS,
} from '../data/mockData';

const prisma = new PrismaClient();

function mapJobType(type: string): JobType {
  switch (type) {
    case 'Full-Time':
      return JobType.FULL_TIME;
    case 'Part-Time':
      return JobType.PART_TIME;
    case 'Contract':
      return JobType.CONTRACT;
    case 'Freelance':
      return JobType.FREELANCE;
    case 'Internship':
      return JobType.INTERNSHIP;
    default:
      return JobType.FULL_TIME;
  }
}

function mapWorkLocation(wl: string): WorkLocation {
  switch (wl) {
    case 'Remote':
      return WorkLocation.REMOTE;
    case 'Hybrid':
      return WorkLocation.HYBRID;
    case 'On-site':
      return WorkLocation.ON_SITE;
    default:
      return WorkLocation.REMOTE;
  }
}

function mapExperienceLevel(level: string): ExperienceLevel {
  switch (level) {
    case 'Entry-Level':
      return ExperienceLevel.ENTRY_LEVEL;
    case 'Mid-Level':
      return ExperienceLevel.MID_LEVEL;
    case 'Senior':
      return ExperienceLevel.SENIOR;
    case 'Lead':
      return ExperienceLevel.LEAD;
    case 'Executive':
      return ExperienceLevel.EXECUTIVE;
    default:
      return ExperienceLevel.SENIOR;
  }
}

function mapSellerTier(tier: string): SellerTier {
  switch (tier) {
    case 'Top Rated Plus':
      return SellerTier.TOP_RATED_PLUS;
    case 'Top Rated':
      return SellerTier.TOP_RATED;
    case 'Level 2':
      return SellerTier.LEVEL_2;
    default:
      return SellerTier.RISING_STAR;
  }
}

function mapApplicationStatus(status: string): ApplicationStatus {
  switch (status) {
    case 'Shortlisted':
      return ApplicationStatus.SHORTLISTED;
    case 'Interview Scheduled':
      return ApplicationStatus.INTERVIEW_SCHEDULED;
    case 'Offer Extended':
      return ApplicationStatus.OFFER_EXTENDED;
    case 'Declined':
      return ApplicationStatus.DECLINED;
    default:
      return ApplicationStatus.UNDER_REVIEW;
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  console.log('Seeding BusyBoxes PostgreSQL database...');

  // 1. Seed 4 Demo Persona Users + Profiles
  const userByPersonaKey = new Map<string, string>();
  const userByEmail = new Map<string, string>();

  for (const persona of DEMO_PERSONAS) {
    const user = await prisma.user.upsert({
      where: { email: persona.email },
      update: {
        name: persona.name,
        avatarUrl: persona.avatar,
        isDemo: true,
        demoPersonaKey: persona.id,
        authProvider: AuthProvider.DEMO,
        emailVerified: true,
      },
      create: {
        email: persona.email,
        name: persona.name,
        avatarUrl: persona.avatar,
        isDemo: true,
        demoPersonaKey: persona.id,
        authProvider: AuthProvider.DEMO,
        emailVerified: true,
      },
    });

    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        title: persona.title,
        location: persona.location,
        bio: persona.bio,
        yearsExperience: persona.yearsExperience,
        skills: persona.skills,
        resumeFileName: `${persona.name.replace(/\s+/g, '_')}_Resume.pdf`,
        resumeFileSize: '2.4 MB',
        profileCompleteness: 95,
      },
      create: {
        userId: user.id,
        phone: persona.id === 'alex' ? '+1 (555) 234-8901' : '+1 (555) 880-9921',
        title: persona.title,
        location: persona.location,
        bio: persona.bio,
        yearsExperience: persona.yearsExperience,
        skills: persona.skills,
        portfolioUrl: `https://${persona.name.toLowerCase().replace(/\s+/g, '')}.dev`,
        githubUrl: `https://github.com/${persona.name.toLowerCase().replace(/\s+/g, '')}`,
        resumeFileName: `${persona.name.replace(/\s+/g, '_')}_Resume.pdf`,
        resumeFileSize: '2.4 MB',
        profileCompleteness: 95,
      },
    });

    userByPersonaKey.set(persona.id, user.id);
    userByEmail.set(persona.email, user.id);
  }

  const alexId = userByPersonaKey.get('alex')!;
  const elenaId = userByPersonaKey.get('elena')!;
  const sarahId = userByPersonaKey.get('sarah')!;
  const davidId = userByPersonaKey.get('david')!;

  // 2. Seed Companies & Memberships
  const companyByName = new Map<string, string>();
  for (const job of INITIAL_JOBS) {
    if (companyByName.has(job.company)) continue;
    const slug = slugify(job.company);
    const company = await prisma.company.upsert({
      where: { slug },
      update: {
        name: job.company,
        logoUrl: job.companyLogo,
        sizeRange: job.companySize || '50-200 employees',
        verified: true,
      },
      create: {
        name: job.company,
        slug,
        logoUrl: job.companyLogo,
        sizeRange: job.companySize || '50-200 employees',
        verified: true,
      },
    });
    companyByName.set(job.company, company.id);
  }

  const hyperscaleId = companyByName.get('HyperScale AI');
  if (hyperscaleId) {
    await prisma.companyMember.upsert({
      where: { companyId_userId: { companyId: hyperscaleId, userId: sarahId } },
      update: { memberRole: CompanyMemberRole.OWNER },
      create: {
        companyId: hyperscaleId,
        userId: sarahId,
        memberRole: CompanyMemberRole.OWNER,
      },
    });
  }

  const veloceId = companyByName.get('Veloce Protocol');
  if (veloceId) {
    await prisma.companyMember.upsert({
      where: { companyId_userId: { companyId: veloceId, userId: davidId } },
      update: { memberRole: CompanyMemberRole.OWNER },
      create: {
        companyId: veloceId,
        userId: davidId,
        memberRole: CompanyMemberRole.OWNER,
      },
    });
  }

  // 3. Seed Jobs
  for (const job of INITIAL_JOBS) {
    const companyId = companyByName.get(job.company)!;
    const postedById = job.company === 'Veloce Protocol' ? davidId : sarahId;

    await prisma.job.upsert({
      where: { id: job.id },
      update: {
        title: job.title,
        category: job.category,
        type: mapJobType(job.type),
        location: job.location,
        workLocation: mapWorkLocation(job.workLocation),
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency,
        experienceLevel: mapExperienceLevel(job.experienceLevel),
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities,
        benefits: job.benefits,
        tags: job.tags,
        featured: Boolean(job.featured),
      },
      create: {
        id: job.id,
        companyId,
        postedById,
        title: job.title,
        category: job.category,
        type: mapJobType(job.type),
        location: job.location,
        workLocation: mapWorkLocation(job.workLocation),
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency,
        experienceLevel: mapExperienceLevel(job.experienceLevel),
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities,
        benefits: job.benefits,
        tags: job.tags,
        featured: Boolean(job.featured),
      },
    });
  }

  // 4. Seed Gigs + Packages (assign seller accounts cleanly)
  for (const gig of INITIAL_GIGS) {
    let sellerId = elenaId;
    if (gig.sellerId !== 'user-elena') {
      const sellerEmail = `${slugify(gig.sellerName)}@seller.busyboxes.dev`;
      const sellerUser = await prisma.user.upsert({
        where: { email: sellerEmail },
        update: { name: gig.sellerName, avatarUrl: gig.sellerAvatar },
        create: {
          email: sellerEmail,
          name: gig.sellerName,
          avatarUrl: gig.sellerAvatar,
          authProvider: AuthProvider.DEMO,
          emailVerified: true,
          isDemo: true,
        },
      });
      await prisma.profile.upsert({
        where: { userId: sellerUser.id },
        update: { title: gig.sellerTitle },
        create: {
          userId: sellerUser.id,
          title: gig.sellerTitle,
          skills: gig.tags,
          profileCompleteness: 90,
        },
      });
      sellerId = sellerUser.id;
    }

    await prisma.gig.upsert({
      where: { id: gig.id },
      update: {
        title: gig.title,
        sellerId,
        sellerTier: mapSellerTier(gig.sellerTier),
        category: gig.category,
        subcategory: gig.subcategory || null,
        thumbnailUrl: gig.thumbnail,
        bannerGradient: gig.bannerGradient,
        startingPrice: gig.startingPrice,
        deliveryDays: gig.deliveryDays,
        tags: gig.tags,
        description: gig.description,
        faqs: gig.faqs,
        featured: Boolean(gig.featured),
        ratingAvg: gig.rating,
        reviewsCount: gig.reviewsCount,
        ordersInQueue: gig.ordersInQueue || 0,
      },
      create: {
        id: gig.id,
        title: gig.title,
        sellerId,
        sellerTier: mapSellerTier(gig.sellerTier),
        category: gig.category,
        subcategory: gig.subcategory || null,
        thumbnailUrl: gig.thumbnail,
        bannerGradient: gig.bannerGradient,
        startingPrice: gig.startingPrice,
        deliveryDays: gig.deliveryDays,
        tags: gig.tags,
        description: gig.description,
        faqs: gig.faqs,
        featured: Boolean(gig.featured),
        ratingAvg: gig.rating,
        reviewsCount: gig.reviewsCount,
        ordersInQueue: gig.ordersInQueue || 0,
      },
    });

    const tiers: Array<{ key: 'starter' | 'standard' | 'premium'; enumTier: PackageTier }> = [
      { key: 'starter', enumTier: PackageTier.STARTER },
      { key: 'standard', enumTier: PackageTier.STANDARD },
      { key: 'premium', enumTier: PackageTier.PREMIUM },
    ];

    for (const { key, enumTier } of tiers) {
      const pkg = gig.packages[key];
      await prisma.gigPackage.upsert({
        where: { gigId_tier: { gigId: gig.id, tier: enumTier } },
        update: {
          name: pkg.name,
          priceCents: pkg.price * 100,
          deliveryDays: pkg.deliveryDays,
          revisions: pkg.revisions,
          description: pkg.description,
          features: pkg.features,
        },
        create: {
          gigId: gig.id,
          tier: enumTier,
          name: pkg.name,
          priceCents: pkg.price * 100,
          deliveryDays: pkg.deliveryDays,
          revisions: pkg.revisions,
          description: pkg.description,
          features: pkg.features,
        },
      });
    }
  }

  // 5. Seed Job Applications
  for (const app of INITIAL_APPLICATIONS) {
    let applicantId = userByEmail.get(app.applicantEmail);
    if (!applicantId) {
      const candidate = await prisma.user.upsert({
        where: { email: app.applicantEmail },
        update: { name: app.applicantName },
        create: {
          email: app.applicantEmail,
          name: app.applicantName,
          authProvider: AuthProvider.DEMO,
          emailVerified: true,
          isDemo: true,
        },
      });
      applicantId = candidate.id;
    }

    await prisma.jobApplication.upsert({
      where: { jobId_applicantId: { jobId: app.jobId, applicantId } },
      update: {
        status: mapApplicationStatus(app.status),
        coverLetter: app.coverLetter,
        resumeFileName: app.resumeFileName,
      },
      create: {
        id: app.id,
        jobId: app.jobId,
        applicantId,
        applicantName: app.applicantName,
        applicantEmail: app.applicantEmail,
        applicantPhone: app.applicantPhone,
        resumeFileName: app.resumeFileName,
        portfolioUrl: app.portfolioUrl || null,
        coverLetter: app.coverLetter,
        yearsExperience: app.yearsExperience,
        status: mapApplicationStatus(app.status),
      },
    });
  }

  // 6. Seed Sample Order & Escrow Ledger Entry
  const dueAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  await prisma.gigOrder.upsert({
    where: { id: 'ord-101' },
    update: {},
    create: {
      id: 'ord-101',
      gigId: 'gig-1',
      buyerId: alexId,
      sellerId: elenaId,
      packageTier: PackageTier.STANDARD,
      priceCents: 85000,
      status: OrderStatus.IN_PROGRESS,
      progressPercentage: 65,
      requirementsNotes: 'Need Supabase auth + Stripe webhook setup for tiered billing.',
      dueAt,
    },
  });

  const existingBalance = await prisma.escrowLedger.findFirst({
    where: { userId: elenaId, entryType: LedgerEntryType.ESCROW_RELEASE },
  });
  if (!existingBalance) {
    await prisma.escrowLedger.create({
      data: {
        orderId: 'ord-101',
        userId: elenaId,
        entryType: LedgerEntryType.ESCROW_RELEASE,
        amountCents: 345000,
        status: LedgerStatus.AVAILABLE,
      },
    });
  }

  // 7. Seed Saved Items & Job Alerts for Alex
  await prisma.savedItem.upsert({
    where: {
      userId_itemType_itemId: {
        userId: alexId,
        itemType: SavedItemType.JOB,
        itemId: 'job-1',
      },
    },
    update: {},
    create: {
      userId: alexId,
      itemType: SavedItemType.JOB,
      itemId: 'job-1',
    },
  });

  await prisma.savedItem.upsert({
    where: {
      userId_itemType_itemId: {
        userId: alexId,
        itemType: SavedItemType.GIG,
        itemId: 'gig-1',
      },
    },
    update: {},
    create: {
      userId: alexId,
      itemType: SavedItemType.GIG,
      itemId: 'gig-1',
    },
  });

  const alexAlertsCount = await prisma.jobAlert.count({ where: { userId: alexId } });
  if (alexAlertsCount === 0) {
    await prisma.jobAlert.createMany({
      data: [
        {
          userId: alexId,
          keyword: 'Senior Full-Stack Engineer',
          location: 'Remote',
          experienceLevel: 'Senior',
          frequency: AlertFrequency.DAILY,
          active: true,
        },
        {
          userId: alexId,
          keyword: 'Next.js & React Developer',
          location: 'Anywhere',
          experienceLevel: 'Mid-Level',
          frequency: AlertFrequency.WEEKLY,
          active: true,
        },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
