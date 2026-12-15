/**
 * Temporary Phase 2 UI verification dataset.
 * Used ONLY when Phase 3 backend REST endpoints are not yet mounted (404 / offline preview).
 * Removed once backend APIs are integrated in Phase 3–7.
 */
export const PHASE2_PREVIEW = {
  content: {
    home: {
      title: 'Resilient Cloud & Enterprise Infrastructure Built to Scale',
      subtitle:
        'CITS – Cloud Infratech Solutions designs, secures, and operates mission-critical cloud platforms, hybrid networks, and enterprise software systems.',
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
    about: {
      title: 'About CITS – Cloud Infratech Solutions',
      subtitle: 'Delivering measurable reliability, security, and engineering clarity since inception.',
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
    contact: {
      title: 'Contact CITS',
      subtitle: 'Connect with our solutions architects and enterprise delivery team.',
      metadata: {
        address: 'Tower B, 7th Floor, Enterprise Tech Park, Outer Ring Road, Bengaluru 560103, India',
        email: 'contact@cits-infratech.com',
        phone: '+91 80 4567 8900',
        businessHours: 'Monday – Friday, 9:30 AM – 6:30 PM IST',
      },
    },
  },
  services: [
    {
      id: 1,
      title: 'Cloud Migration & Modernization',
      shortDescription: 'Zero-downtime workload migration, landing zones, and hybrid cloud optimization.',
      fullDescription:
        'End-to-end cloud readiness assessments, secure VPC/network architecture, database migration, and FinOps cost governance across public and hybrid environments.',
      iconName: 'cloud',
      technologies: ['Terraform', 'Kubernetes', 'Linux', 'AWS / Azure'],
    },
    {
      id: 2,
      title: 'Managed Infrastructure & SRE',
      shortDescription: '24/7 observability, incident response, automated patching, and SLA-backed operations.',
      fullDescription:
        'Proactive infrastructure monitoring, centralized logging, disaster recovery drills, and capacity engineering to keep mission-critical systems continuously available.',
      iconName: 'server',
      technologies: ['Prometheus', 'Grafana', 'Ansible', 'Docker'],
    },
    {
      id: 3,
      title: 'Cybersecurity & Zero-Trust IAM',
      shortDescription: 'Identity hardening, vulnerability assessments, WAF protection, and audit readiness.',
      fullDescription:
        'Comprehensive security posture reviews, role-based access enforcement, secrets management, and compliance alignment for regulated enterprise workloads.',
      iconName: 'shield',
      technologies: ['OAuth2 / JWT', 'TLS / mTLS', 'SIEM', 'Vault'],
    },
    {
      id: 4,
      title: 'Enterprise Application Engineering',
      shortDescription: 'Scalable web portals, REST APIs, and database-driven business platforms.',
      fullDescription:
        'Custom React and Node.js systems integrated with relational databases, document workflows, and role-based administration consoles.',
      iconName: 'code',
      technologies: ['React', 'Node.js', 'Express', 'MySQL / Prisma'],
    },
    {
      id: 5,
      title: 'Database Architecture & Tuning',
      shortDescription: 'High-availability relational clusters, query optimization, and automated backups.',
      fullDescription:
        'Normalized schema design, replication topology, index optimization, and point-in-time recovery pipelines for enterprise transaction workloads.',
      iconName: 'database',
      technologies: ['MySQL 8.0', 'PostgreSQL', 'Prisma ORM', 'Redis'],
    },
    {
      id: 6,
      title: 'DevSecOps & CI/CD Automation',
      shortDescription: 'Automated testing, container hardening, and reproducible release pipelines.',
      fullDescription:
        'Standardized build pipelines, artifact verification, static security analysis, and staged environment promotions.',
      iconName: 'workflow',
      technologies: ['GitHub Actions', 'Docker', 'Nginx', 'SonarQube'],
    },
  ],
  projects: [
    {
      id: 1,
      title: 'FinGrid Core Banking Cloud Migration',
      category: 'Cloud Migration',
      description: 'Migrated 42 legacy financial services into hardened multi-zone container clusters with automated failover.',
      clientName: 'FinGrid Financial Services',
      technologies: ['Kubernetes', 'Terraform', 'MySQL 8.0', 'Prometheus'],
      pipelineStatus: 'COMPLETED',
      isFeatured: true,
    },
    {
      id: 2,
      title: 'MetroHealth Unified Patient Portal',
      category: 'Enterprise Software',
      description: 'Built an RBAC-enforced clinical portal and encrypted document repository serving 18 regional clinics.',
      clientName: 'MetroHealth Diagnostics',
      technologies: ['React', 'Express.js', 'MySQL', 'JWT'],
      pipelineStatus: 'COMPLETED',
      isFeatured: true,
    },
    {
      id: 3,
      title: 'LogiChain Real-Time Fleet Telemetry',
      category: 'Infrastructure & SRE',
      description: 'Engineered high-throughput ingestion pipelines and regional edge nodes for national logistics tracking.',
      clientName: 'LogiChain Freight Corp',
      technologies: ['Node.js', 'Docker', 'Grafana', 'Redis'],
      pipelineStatus: 'IN_PROGRESS',
      isFeatured: true,
    },
    {
      id: 4,
      title: 'GovCivic Zero-Trust Identity Mesh',
      category: 'Cybersecurity',
      description: 'Implementing centralized identity federation, audit logging, and hardware-backed MFA policies.',
      clientName: 'Civic Utility Board',
      technologies: ['IAM', 'SIEM', 'TLS 1.3', 'Audit Trail'],
      pipelineStatus: 'PLANNING',
      isFeatured: false,
    },
  ],
  gallery: [
    {
      id: 1,
      title: 'Bengaluru Cloud Operations Center',
      category: 'Infrastructure',
      caption: '24/7 NOC monitoring wall supporting hybrid enterprise clusters.',
      imageUrl: '',
    },
    {
      id: 2,
      title: 'Annual Cloud Architecture Summit',
      category: 'Events',
      caption: 'CITS engineering leadership presenting zero-trust blueprints.',
      imageUrl: '',
    },
    {
      id: 3,
      title: 'Enterprise Delivery Workshop',
      category: 'Team',
      caption: 'Cross-functional sprint planning and architecture review.',
      imageUrl: '',
    },
    {
      id: 4,
      title: 'Tier-III Data Center Audit',
      category: 'Infrastructure',
      caption: 'Redundant fiber interconnect and disaster recovery validation.',
      imageUrl: '',
    },
  ],
  pressReleases: [
    {
      id: 1,
      title: 'CITS Expands Managed Cloud & Security Operations Center in Bengaluru',
      summary: 'New 24/7 engineering hub adds dedicated SRE and zero-trust compliance specialists for enterprise clients.',
      content:
        'CITS – Cloud Infratech Solutions announced the expansion of its Bengaluru Cloud Operations Center to support growing demand for 24/7 managed infrastructure, hybrid cloud governance, and continuous security monitoring. The facility brings together site reliability engineers, database architects, and cybersecurity analysts under unified SLA workflows.',
      publishedAt: '2026-11-18T10:00:00Z',
    },
    {
      id: 2,
      title: 'CITS Achieves 99.98% Uptime Benchmark Across Managed FinTech Workloads',
      summary: 'Annual operations report highlights automated failover and zero critical security incidents.',
      content:
        'Over the past twelve months, CITS maintained a 99.98% availability benchmark across 120+ production enterprise deployments. Key contributors include Infrastructure-as-Code standardization, proactive query tuning, and automated disaster recovery drills.',
      publishedAt: '2026-10-05T09:00:00Z',
    },
    {
      id: 3,
      title: 'Strategic Partnership Announced for Enterprise Database Modernization',
      summary: 'Joint reference architectures streamline migration from legacy monoliths to normalized MySQL clusters.',
      content:
        'CITS has formalized a technology alliance aimed at helping mid-market and enterprise organizations modernize aging database estates with minimal downtime, strong schema governance, and transparent performance telemetry.',
      publishedAt: '2026-09-14T11:30:00Z',
    },
  ],
  jobs: [
    {
      id: 1,
      title: 'Senior Cloud Infrastructure Engineer',
      department: 'Cloud Engineering',
      location: 'Bengaluru (Hybrid)',
      employmentType: 'FULL_TIME',
      experienceLevel: '4–7 Years',
      description: 'Design, automate, and govern resilient multi-cloud environments and Kubernetes workloads for enterprise clients.',
      requirements: ['Terraform & IaC expertise', 'Production Kubernetes & Linux operations', 'Cloud networking & security hardening'],
      responsibilities: ['Architect highly available landing zones', 'Lead migration cutovers', 'Mentor junior SRE engineers'],
      isOpen: true,
    },
    {
      id: 2,
      title: 'Full-Stack Software Engineer (React & Node.js)',
      department: 'Application Engineering',
      location: 'Bengaluru / Remote',
      employmentType: 'FULL_TIME',
      experienceLevel: '2–5 Years',
      description: 'Build secure, database-backed enterprise web applications, REST APIs, and admin dashboards.',
      requirements: ['Strong React, Express.js, and ES6+ proficiency', 'Relational modeling with MySQL & Prisma', 'JWT/RBAC security patterns'],
      responsibilities: ['Deliver modular frontend and backend features', 'Write clean API documentation', 'Collaborate with QA and DevOps'],
      isOpen: true,
    },
    {
      id: 3,
      title: 'Junior Cloud & DevOps Associate',
      department: 'Infrastructure Operations',
      location: 'Bengaluru (On-site)',
      employmentType: 'FULL_TIME',
      experienceLevel: 'Fresher / 0–2 Years',
      description: 'Join our 24/7 Cloud Operations team to assist with monitoring, CI/CD pipelines, and Linux administration.',
      requirements: ['B.E./B.Tech or equivalent CS degree', 'Strong Linux, Git, and networking fundamentals', 'Eagerness to learn cloud automation'],
      responsibilities: ['Monitor cluster health & alerts', 'Assist in automated deployments', 'Document runbooks'],
      isOpen: true,
    },
  ],
  clientsPartners: [
    {
      id: 1,
      name: 'FinGrid Financial Services',
      type: 'CLIENT',
      category: 'FinTech & Banking',
      description: 'Multi-zone cloud infrastructure modernization and 24/7 SRE governance.',
      websiteUrl: 'https://example.com',
    },
    {
      id: 2,
      name: 'MetroHealth Diagnostics',
      type: 'CLIENT',
      category: 'Healthcare Systems',
      description: 'Secure patient portal engineering and encrypted clinical record management.',
      websiteUrl: 'https://example.com',
    },
    {
      id: 3,
      name: 'LogiChain Freight Corp',
      type: 'CLIENT',
      category: 'Logistics & Supply Chain',
      description: 'High-availability fleet telemetry APIs and real-time operational dashboards.',
      websiteUrl: 'https://example.com',
    },
    {
      id: 4,
      name: 'Aegis Cloud Security Labs',
      type: 'PARTNER',
      category: 'Cybersecurity Alliance',
      description: 'Joint zero-trust auditing, penetration testing, and compliance readiness.',
      websiteUrl: 'https://example.com',
    },
    {
      id: 5,
      name: 'Stratos Compute Systems',
      type: 'PARTNER',
      category: 'Infrastructure Hardware',
      description: 'Hybrid private-cloud rack integration and enterprise virtualization.',
      websiteUrl: 'https://example.com',
    },
  ],
};
