
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PERMISSIONS = [
  { code: 'dashboard:read', description: 'View admin dashboard metrics' },
  { code: 'content:read', description: 'View company CMS content' },
  { code: 'content:write', description: 'Edit company CMS content' },
  { code: 'services:read', description: 'View all services' },
  { code: 'services:write', description: 'Create, update, publish, delete services' },
  { code: 'projects:read', description: 'View all portfolio projects' },
  { code: 'projects:write', description: 'Create, update, delete portfolio projects' },
  { code: 'gallery:read', description: 'View gallery media' },
  { code: 'gallery:write', description: 'Upload, edit, delete gallery media' },
  { code: 'press:read', description: 'View press releases' },
  { code: 'press:write', description: 'Create, publish, delete press releases' },
  { code: 'partners:read', description: 'View clients and partners' },
  { code: 'partners:write', description: 'Create, edit, delete clients and partners' },
  { code: 'jobs:read', description: 'View job openings' },
  { code: 'jobs:write', description: 'Create, edit, open/close, delete job openings' },
  { code: 'applications:read', description: 'View candidate applications' },
  { code: 'applications:write', description: 'Update candidate application status and notes' },
  { code: 'documents:read', description: 'Download and inspect candidate documents' },
  { code: 'enquiries:read', description: 'View business enquiries' },
  { code: 'enquiries:write', description: 'Update enquiry status and internal notes' },
  { code: 'admins:read', description: 'View admin accounts and roles' },
  { code: 'admins:write', description: 'Create, assign roles, and disable admin accounts' },
  { code: 'audit:read', description: 'View security audit logs' },
];

const ROLE_PERMISSION_MAP = {
  SUPER_ADMIN: PERMISSIONS.map((p) => p.code),

  CONTENT_MANAGER: [
    'dashboard:read',
    'content:read',
    'content:write',
    'services:read',
    'services:write',
    'projects:read',
    'projects:write',
    'gallery:read',
    'gallery:write',
    'press:read',
    'press:write',
    'partners:read',
    'partners:write',
  ],

  HR_MANAGER: [
    'dashboard:read',
    'jobs:read',
    'jobs:write',
    'applications:read',
    'applications:write',
    'documents:read',
  ],

  ENQUIRY_MANAGER: [
    'dashboard:read',
    'enquiries:read',
    'enquiries:write',
  ],
};

// --------------------------------------------------
// 1. SEED ROLES AND PERMISSIONS
// --------------------------------------------------

async function seedRbac() {
  console.log('Seeding permissions and roles...');

  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { description: perm.description },
      create: perm,
    });
  }

  const allPermissions = await prisma.permission.findMany();

  const permByCode = new Map(
    allPermissions.map((p) => [p.code, p.id])
  );

  const roleDescriptions = {
    SUPER_ADMIN: 'Full platform, security, and content administration',
    CONTENT_MANAGER: 'Manages corporate content, services, projects, gallery, news, and partners',
    HR_MANAGER: 'Manages job openings, candidate applications, and CV reviews',
    ENQUIRY_MANAGER: 'Manages incoming business enquiries and internal follow-ups',
  };

  for (const [roleName, permCodes] of Object.entries(ROLE_PERMISSION_MAP)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: { description: roleDescriptions[roleName] },
      create: {
        name: roleName,
        description: roleDescriptions[roleName],
      },
    });

    for (const code of permCodes) {
      const permissionId = permByCode.get(code);

      if (!permissionId) {
        throw new Error(`Permission not found: ${code}`);
      }

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId,
        },
      });
    }
  }

  console.log('Roles and permissions seeded successfully.');
}

// --------------------------------------------------
// 2. SEED ADMIN ACCOUNTS
// --------------------------------------------------

async function seedAdminAccounts() {
  console.log('Seeding administrator accounts...');

  const accounts = [
    {
      email: 'superadmin@cits-infratech.com',
      fullName: 'Vikramaditya Rao',
      phone: '+91 80 4567 8901',
      department: 'Executive IT',
      password: process.env.SEED_SUPER_ADMIN_PASSWORD,
      roleName: 'SUPER_ADMIN',
    },
    {
      email: 'content@cits-infratech.com',
      fullName: 'Kavya Menon',
      phone: '+91 80 4567 8902',
      department: 'Corporate Communications',
      password: process.env.SEED_CONTENT_PASSWORD,
      roleName: 'CONTENT_MANAGER',
    },
    {
      email: 'hr@cits-infratech.com',
      fullName: 'Siddharth Verma',
      phone: '+91 80 4567 8903',
      department: 'Talent Acquisition',
      password: process.env.SEED_HR_PASSWORD,
      roleName: 'HR_MANAGER',
    },
    {
      email: 'enquiries@cits-infratech.com',
      fullName: 'Neha Krishnan',
      phone: '+91 80 4567 8904',
      department: 'Client Solutions',
      password: process.env.SEED_ENQUIRY_PASSWORD,
      roleName: 'ENQUIRY_MANAGER',
    },
  ];

  // Validate every password before creating any account.
  for (const acc of accounts) {
    if (
      typeof acc.password !== 'string' ||
      acc.password.length < 12
    ) {
      throw new Error(
        `Missing or weak password for ${acc.roleName}. Configure its SEED_*_PASSWORD environment variable.`
      );
    }
  }

  let superAdminId = null;

  await prisma.$transaction(async (tx) => {
    for (const acc of accounts) {
      const passwordHash = await bcrypt.hash(acc.password, 12);

      const user = await tx.user.upsert({
        where: { email: acc.email },
        update: {
          fullName: acc.fullName,
          phone: acc.phone,
          userType: 'ADMIN',
          isActive: true,
        },
        create: {
          email: acc.email,
          fullName: acc.fullName,
          phone: acc.phone,
          userType: 'ADMIN',
          isActive: true,
        },
      });

      const adminUser = await tx.adminUser.upsert({
        where: { userId: user.id },
        update: {
          department: acc.department,
          passwordHash,
          isDisabled: false,
        },
        create: {
          userId: user.id,
          passwordHash,
          department: acc.department,
          isDisabled: false,
        },
      });

      const role = await tx.role.findUnique({
        where: { name: acc.roleName },
      });

      if (!role) {
        throw new Error(`Role not found: ${acc.roleName}`);
      }

      await tx.adminUserRole.upsert({
        where: {
          adminUserId_roleId: {
            adminUserId: adminUser.id,
            roleId: role.id,
          },
        },
        update: {},
        create: {
          adminUserId: adminUser.id,
          roleId: role.id,
        },
      });

      if (acc.roleName === 'SUPER_ADMIN') {
        superAdminId = adminUser.id;
      }

      console.log(`Admin account processed: ${acc.email}`);
    }
  });

  console.log('Administrator accounts seeded successfully.');

  return superAdminId;
}

// --------------------------------------------------
// 3. SEED COMPANY CONTENT
// --------------------------------------------------

async function seedCompanyContent(adminId) {
  console.log('Seeding company content...');

  if (!adminId) {
    throw new Error('Super Admin ID is missing.');
  }

  const sections = [
    {
      sectionKey: 'home',
      title: 'Resilient Cloud & Enterprise Infrastructure Built to Scale',
      subtitle:
        'CITS – Cloud Infratech Solutions designs, secures, and operates mission-critical cloud platforms, hybrid networks, and enterprise software systems.',
      body:
        'From multi-cloud architecture and zero-trust security hardening to full-stack enterprise portals, CITS partners with organizations to modernize legacy infrastructure without operational disruption.',
      metadata: {
        heroMetrics: [
          { value: '99.98%', label: 'Managed Uptime SLA' },
          { value: '120+', label: 'Enterprise Deployments' },
          { value: '45+', label: 'Cloud & Security Architects' },
          { value: '24/7', label: 'NOC & Operations Support' },
        ],
        introTitle: 'Engineering Dependable Digital Foundations',
        introBody:
          'From multi-cloud architecture and zero-trust security hardening to full-stack enterprise portals, CITS partners with organizations to modernize legacy infrastructure without operational disruption.',
        techStack: [
          'AWS / Azure / GCP',
          'Kubernetes & Docker',
          'Terraform IaC',
          'React & Node.js',
          'MySQL & PostgreSQL',
          'Zero-Trust IAM',
          'CI/CD Automation',
          'Observability & SIEM',
        ],
      },
    },
    {
      sectionKey: 'about',
      title: 'About CITS – Cloud Infratech Solutions',
      subtitle:
        'Delivering measurable reliability, security, and engineering clarity since inception.',
      body:
        'CITS – Cloud Infratech Solutions is an enterprise cloud engineering and IT consulting organization dedicated to building resilient digital infrastructure.',
      metadata: {
        overview:
          'CITS – Cloud Infratech Solutions is a technology consulting and systems engineering firm specializing in cloud infrastructure modernization, enterprise application engineering, and managed IT security.',
        mission:
          'To empower enterprises and public-sector organizations with resilient, secure, and cost-transparent cloud and software infrastructure.',
        vision:
          'To be the most trusted engineering partner for high-availability digital platforms across emerging and global markets.',
        coreValues: [
          { title: 'Engineering Rigor', description: 'Architecture backed by benchmarks, redundancy, and clean documentation.' },
          { title: 'Security by Default', description: 'Least-privilege access, encryption, and auditability at every layer.' },
          { title: 'Operational Transparency', description: 'Clear milestones, measurable SLAs, and open client communication.' },
          { title: 'Continuous Modernization', description: 'Pragmatic adoption of automation without unnecessary complexity.' },
        ],
        objectives: [
          'Reduce enterprise cloud operational overhead through Infrastructure-as-Code automation.',
          'Maintain strict compliance and zero-trust governance across hybrid workloads.',
          'Deliver maintainable full-stack platforms tailored to client workflows.',
          'Cultivate high-caliber cloud, DevOps, and software engineering talent.',
        ],
        team: [
          { name: 'Arjun Deshmukh', role: 'Chief Executive Officer', focus: 'Enterprise Strategy & Cloud Governance' },
          { name: 'Meera Nair', role: 'VP of Cloud Engineering', focus: 'Multi-Cloud Architecture & SRE' },
          { name: 'Rohan Kulkarni', role: 'Head of Cybersecurity', focus: 'Zero-Trust & Compliance Auditing' },
          { name: 'Ananya Sharma', role: 'Director of Delivery', focus: 'Full-Stack Enterprise Platforms' },
        ],
      },
    },
    {
      sectionKey: 'contact',
      title: 'Contact CITS',
      subtitle:
        'Connect with our solutions architects and enterprise delivery team.',
      body:
        'Reach out for project consultations, managed services, or partnerships.',
      metadata: {
        address:
          'Tower B, 7th Floor, Enterprise Tech Park, Outer Ring Road, Bengaluru 560103, India',
        email: 'contact@cits-infratech.com',
        phone: '+91 80 4567 8900',
        businessHours: 'Monday – Friday, 9:30 AM – 6:30 PM IST',
      },
    },
  ];

  for (const sec of sections) {
    await prisma.companyContent.upsert({
      where: { sectionKey: sec.sectionKey },
      update: {},
      create: {
        ...sec,
        updatedById: adminId,
        isPublished: true,
      },
    });
  }

  console.log('Company content seeded successfully.');
}

// --------------------------------------------------
// 4. SEED DOMAIN DATA
// --------------------------------------------------

async function seedDomainData(adminId) {
  console.log('Seeding services, projects and domain data...');

  const services = [
    {
      title: 'Cloud Migration & Modernization',
      slug: 'cloud-migration-modernization',
      shortDescription:
        'Zero-downtime workload migration, landing zones, and hybrid cloud optimization.',
      fullDescription:
        'End-to-end cloud readiness assessments, secure VPC/network architecture, database migration, and FinOps cost governance across public and hybrid environments.',
      iconName: 'cloud',
      technologies: ['Terraform', 'Kubernetes', 'Linux', 'AWS / Azure'],
      displayOrder: 1,
    },
    {
      title: 'Managed Infrastructure & SRE',
      slug: 'managed-infrastructure-sre',
      shortDescription:
        '24/7 observability, incident response, automated patching, and SLA-backed operations.',
      fullDescription:
        'Proactive infrastructure monitoring, centralized logging, disaster recovery drills, and capacity engineering to keep mission-critical systems continuously available.',
      iconName: 'server',
      technologies: ['Prometheus', 'Grafana', 'Ansible', 'Docker'],
      displayOrder: 2,
    },
    {
      title: 'Cybersecurity & Zero-Trust IAM',
      slug: 'cybersecurity-zero-trust-iam',
      shortDescription:
        'Identity hardening, vulnerability assessments, WAF protection, and audit readiness.',
      fullDescription:
        'Comprehensive security posture reviews, role-based access enforcement, secrets management, and compliance alignment for regulated enterprise workloads.',
      iconName: 'shield',
      technologies: ['OAuth2 / JWT', 'TLS / mTLS', 'SIEM', 'Vault'],
      displayOrder: 3,
    },
    {
      title: 'Enterprise Application Engineering',
      slug: 'enterprise-application-engineering',
      shortDescription:
        'Scalable web portals, REST APIs, and database-driven business platforms.',
      fullDescription:
        'Custom React and Node.js systems integrated with relational databases, document workflows, and role-based administration consoles.',
      iconName: 'code',
      technologies: ['React', 'Node.js', 'Express', 'MySQL / Prisma'],
      displayOrder: 4,
    },
    {
      title: 'Database Architecture & Tuning',
      slug: 'database-architecture-tuning',
      shortDescription:
        'High-availability relational clusters, query optimization, and automated backups.',
      fullDescription:
        'Normalized schema design, replication topology, index optimization, and point-in-time recovery pipelines for enterprise transaction workloads.',
      iconName: 'database',
      technologies: ['MySQL 8.0', 'PostgreSQL', 'Prisma ORM', 'Redis'],
      displayOrder: 5,
    },
    {
      title: 'DevSecOps & CI/CD Automation',
      slug: 'devsecops-cicd-automation',
      shortDescription:
        'Automated testing, container hardening, and reproducible release pipelines.',
      fullDescription:
        'Standardized build pipelines, artifact verification, static security analysis, and staged environment promotions.',
      iconName: 'workflow',
      technologies: ['GitHub Actions', 'Docker', 'Nginx', 'SonarQube'],
      displayOrder: 6,
    },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  const projects = [
    {
      title: 'FinGrid Core Banking Cloud Migration',
      slug: 'fingrid-core-banking-cloud-migration',
      category: 'Cloud Migration',
      description:
        'Migrated 42 legacy financial services into hardened multi-zone container clusters with automated failover.',
      clientName: 'FinGrid Financial Services',
      technologies: ['Kubernetes', 'Terraform', 'MySQL 8.0', 'Prometheus'],
      pipelineStatus: 'COMPLETED',
      isFeatured: true,
    },
    {
      title: 'MetroHealth Unified Patient Portal',
      slug: 'metrohealth-unified-patient-portal',
      category: 'Enterprise Software',
      description:
        'Built an RBAC-enforced clinical portal and encrypted document repository serving 18 regional clinics.',
      clientName: 'MetroHealth Diagnostics',
      technologies: ['React', 'Express.js', 'MySQL', 'JWT'],
      pipelineStatus: 'COMPLETED',
      isFeatured: true,
    },
    {
      title: 'LogiChain Real-Time Fleet Telemetry',
      slug: 'logichain-real-time-fleet-telemetry',
      category: 'Infrastructure & SRE',
      description:
        'Engineered high-throughput ingestion pipelines and regional edge nodes for national logistics tracking.',
      clientName: 'LogiChain Freight Corp',
      technologies: ['Node.js', 'Docker', 'Grafana', 'Redis'],
      pipelineStatus: 'IN_PROGRESS',
      isFeatured: true,
    },
    {
      title: 'GovCivic Zero-Trust Identity Mesh',
      slug: 'govcivic-zero-trust-identity-mesh',
      category: 'Cybersecurity',
      description:
        'Implementing centralized identity federation, audit logging, and hardware-backed MFA policies.',
      clientName: 'Civic Utility Board',
      technologies: ['IAM', 'SIEM', 'TLS 1.3', 'Audit Trail'],
      pipelineStatus: 'PLANNING',
      isFeatured: false,
    },
  ];

  for (const proj of projects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
  }

  const existingGalleryCount = await prisma.galleryItem.count();

  if (existingGalleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: 'Bengaluru Cloud Operations Center',
          category: 'Infrastructure',
          caption: '24/7 NOC monitoring wall supporting hybrid enterprise clusters.',
          altText: 'CITS Cloud Operations Center',
          displayOrder: 1,
        },
        {
          title: 'Annual Cloud Architecture Summit',
          category: 'Events',
          caption: 'CITS engineering leadership presenting zero-trust blueprints.',
          altText: 'Cloud Architecture Summit',
          displayOrder: 2,
        },
        {
          title: 'Enterprise Delivery Workshop',
          category: 'Team',
          caption: 'Cross-functional sprint planning and architecture review.',
          altText: 'Engineering Team Workshop',
          displayOrder: 3,
        },
        {
          title: 'Tier-III Data Center Audit',
          category: 'Infrastructure',
          caption: 'Redundant fiber interconnect and disaster recovery validation.',
          altText: 'Data Center Infrastructure Audit',
          displayOrder: 4,
        },
      ],
    });
  }

  const releases = [
    {
      title: 'CITS Expands Managed Cloud & Security Operations Center in Bengaluru',
      slug: 'cits-expands-managed-cloud-soc-bengaluru',
      summary:
        'New 24/7 engineering hub adds dedicated SRE and zero-trust compliance specialists for enterprise clients.',
      content:
        'CITS – Cloud Infratech Solutions announced the expansion of its Bengaluru Cloud Operations Center to support growing demand for 24/7 managed infrastructure, hybrid cloud governance, and continuous security monitoring. The facility brings together site reliability engineers, database architects, and cybersecurity analysts under unified SLA workflows.',
      publishedAt: new Date('2026-11-18T10:00:00Z'),
      authorId: adminId,
    },
    {
      title: 'CITS Achieves 99.98% Uptime Benchmark Across Managed FinTech Workloads',
      slug: 'cits-achieves-9998-uptime-fintech-workloads',
      summary:
        'Annual operations report highlights automated failover and zero critical security incidents.',
      content:
        'Over the past twelve months, CITS maintained a 99.98% availability benchmark across 120+ production enterprise deployments. Key contributors include Infrastructure-as-Code standardization, proactive query tuning, and automated disaster recovery drills.',
      publishedAt: new Date('2026-10-05T09:00:00Z'),
      authorId: adminId,
    },
    {
      title: 'Strategic Partnership Announced for Enterprise Database Modernization',
      slug: 'strategic-partnership-enterprise-database-modernization',
      summary:
        'Joint reference architectures streamline migration from legacy monoliths to normalized MySQL clusters.',
      content:
        'CITS has formalized a technology alliance aimed at helping mid-market and enterprise organizations modernize aging database estates with minimal downtime, strong schema governance, and transparent performance telemetry.',
      publishedAt: new Date('2026-09-14T11:30:00Z'),
      authorId: adminId,
    },
  ];

  for (const rel of releases) {
    await prisma.pressRelease.upsert({
      where: { slug: rel.slug },
      update: {},
      create: rel,
    });
  }

  const existingJobs = [
    {
      title: 'Senior Cloud Infrastructure Engineer',
      slug: 'senior-cloud-infrastructure-engineer',
      department: 'Cloud Engineering',
      location: 'Bengaluru (Hybrid)',
      employmentType: 'FULL_TIME',
      experienceLevel: '4–7 Years',
      description:
        'Design, automate, and govern resilient multi-cloud environments and Kubernetes workloads for enterprise clients.',
      requirements: [
        'Terraform & IaC expertise',
        'Production Kubernetes & Linux operations',
        'Cloud networking & security hardening',
      ],
      responsibilities: [
        'Architect highly available landing zones',
        'Lead migration cutovers',
        'Mentor junior SRE engineers',
      ],
      isOpen: true,
    },
    {
      title: 'Full-Stack Software Engineer (React & Node.js)',
      slug: 'full-stack-software-engineer-react-node',
      department: 'Application Engineering',
      location: 'Bengaluru / Remote',
      employmentType: 'FULL_TIME',
      experienceLevel: '2–5 Years',
      description:
        'Build secure, database-backed enterprise web applications, REST APIs, and admin dashboards.',
      requirements: [
        'Strong React, Express.js, and ES6+ proficiency',
        'Relational modeling with MySQL & Prisma',
        'JWT/RBAC security patterns',
      ],
      responsibilities: [
        'Deliver modular frontend features',
        'Write clean API documentation',
        'Collaborate with QA and DevOps',
      ],
      isOpen: true,
    },
    {
      title: 'Junior Cloud & DevOps Associate',
      slug: 'junior-cloud-devops-associate',
      department: 'Infrastructure Operations',
      location: 'Bengaluru (On-site)',
      employmentType: 'FULL_TIME',
      experienceLevel: 'Fresher / 0–2 Years',
      description:
        'Join our 24/7 Cloud Operations team to assist with monitoring, CI/CD pipelines, and Linux administration.',
      requirements: [
        'B.E./B.Tech or equivalent CS degree',
        'Strong Linux, Git, and networking fundamentals',
        'Eagerness to learn cloud automation',
      ],
      responsibilities: [
        'Monitor cluster health & alerts',
        'Assist in automated deployments',
        'Document runbooks',
      ],
      isOpen: true,
    },
  ];

  for (const job of existingJobs) {
    await prisma.jobOpening.upsert({
      where: { slug: job.slug },
      update: {},
      create: job,
    });
  }

  const existingPartners = await prisma.clientPartner.count();

  if (existingPartners === 0) {
    await prisma.clientPartner.createMany({
      data: [
        {
          name: 'FinGrid Financial Services',
          type: 'CLIENT',
          category: 'FinTech & Banking',
          description:
            'Multi-zone cloud infrastructure modernization and 24/7 SRE governance.',
          websiteUrl: 'https://fingrid.example.com',
          displayOrder: 1,
        },
        {
          name: 'MetroHealth Diagnostics',
          type: 'CLIENT',
          category: 'Healthcare Systems',
          description:
            'Secure patient portal engineering and encrypted clinical record management.',
          websiteUrl: 'https://metrohealth.example.com',
          displayOrder: 2,
        },
        {
          name: 'LogiChain Freight Corp',
          type: 'CLIENT',
          category: 'Logistics & Supply Chain',
          description:
            'High-availability fleet telemetry APIs and real-time operational dashboards.',
          websiteUrl: 'https://logichain.example.com',
          displayOrder: 3,
        },
        {
          name: 'Aegis Cloud Security Labs',
          type: 'PARTNER',
          category: 'Cybersecurity Alliance',
          description:
            'Joint zero-trust auditing, penetration testing, and compliance readiness.',
          websiteUrl: 'https://aegis.example.com',
          displayOrder: 4,
        },
        {
          name: 'Stratos Compute Systems',
          type: 'PARTNER',
          category: 'Infrastructure Hardware',
          description:
            'Hybrid private-cloud rack integration and enterprise virtualization.',
          websiteUrl: 'https://stratos.example.com',
          displayOrder: 5,
        },
      ],
    });
  }

  const existingEnquiries = await prisma.enquiry.count();

  if (existingEnquiries === 0) {
    await prisma.enquiry.create({
      data: {
        fullName: 'Rahul Sen',
        email: 'rahul.sen@enterprise-demo.com',
        phone: '+91 98450 11223',
        company: 'Apex Logistics Ltd',
        subject: 'Cloud Migration Readiness Assessment',
        message:
          'We are looking to migrate our MySQL and Node.js workloads to a containerized environment in Q1.',
        status: 'NEW',
      },
    });
  }

  console.log('Domain data seeded successfully.');
}

// --------------------------------------------------
// 5. MAIN SEED FUNCTION
// --------------------------------------------------

async function main() {
  console.log('Starting CITS database seed...');

  await seedRbac();

  const superAdminId = await seedAdminAccounts();

  await seedCompanyContent(superAdminId);

  await seedDomainData(superAdminId);

  console.log('CITS database seed completed successfully.');
}

// --------------------------------------------------
// 6. ERROR HANDLING AND DATABASE DISCONNECTION
// --------------------------------------------------

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
