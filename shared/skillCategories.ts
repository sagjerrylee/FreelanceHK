export interface SkillCategory {
  id: string;
  name: string;
  nameZhTW: string;
  nameZhCN: string;
  subCategories: SkillSubCategory[];
}

export interface SkillSubCategory {
  id: string;
  name: string;
  nameZhTW: string;
  nameZhCN: string;
}

export const skillCategories: SkillCategory[] = [
  // Soft Skills Categories
  {
    id: "core-cognitive",
    name: "Core Cognitive Skills",
    nameZhTW: "核心認知技能",
    nameZhCN: "核心认知技能",
    subCategories: [
      { id: "critical-thinking", name: "Critical Thinking", nameZhTW: "批判性思維", nameZhCN: "批判性思维" },
      { id: "problem-solving", name: "Problem Solving", nameZhTW: "問題解決", nameZhCN: "问题解决" },
      { id: "analytical-reasoning", name: "Analytical Reasoning", nameZhTW: "分析推理", nameZhCN: "分析推理" },
      { id: "decision-making", name: "Decision Making", nameZhTW: "決策能力", nameZhCN: "决策能力" },
      { id: "attention-to-detail", name: "Attention to Detail", nameZhTW: "注重細節", nameZhCN: "注重细节" },
      { id: "creativity-innovation", name: "Creativity & Innovation", nameZhTW: "創意與創新", nameZhCN: "创意与创新" },
      { id: "logical-thinking", name: "Logical Thinking", nameZhTW: "邏輯思維", nameZhCN: "逻辑思维" },
      { id: "research-skills", name: "Research Skills", nameZhTW: "研究技能", nameZhCN: "研究技能" },
    ],
  },
  {
    id: "communication",
    name: "Communication Skills",
    nameZhTW: "溝通技能",
    nameZhCN: "沟通技能",
    subCategories: [
      { id: "verbal-communication", name: "Verbal Communication", nameZhTW: "口頭溝通", nameZhCN: "口头沟通" },
      { id: "written-communication", name: "Written Communication", nameZhTW: "書面溝通", nameZhCN: "书面沟通" },
      { id: "active-listening", name: "Active Listening", nameZhTW: "積極傾聽", nameZhCN: "积极倾听" },
      { id: "presentation-skills", name: "Presentation Skills", nameZhTW: "演講技巧", nameZhCN: "演讲技巧" },
      { id: "negotiation", name: "Negotiation", nameZhTW: "談判能力", nameZhCN: "谈判能力" },
      { id: "persuasion", name: "Persuasion", nameZhTW: "說服力", nameZhCN: "说服力" },
      { id: "storytelling", name: "Storytelling", nameZhTW: "故事講述", nameZhCN: "故事讲述" },
      { id: "public-speaking", name: "Public Speaking", nameZhTW: "公開演講", nameZhCN: "公开演讲" },
      { id: "cross-cultural-communication", name: "Cross-cultural Communication", nameZhTW: "跨文化溝通", nameZhCN: "跨文化沟通" },
    ],
  },
  {
    id: "interpersonal",
    name: "Interpersonal Skills",
    nameZhTW: "人際技能",
    nameZhCN: "人际技能",
    subCategories: [
      { id: "teamwork-collaboration", name: "Teamwork & Collaboration", nameZhTW: "團隊合作", nameZhCN: "团队合作" },
      { id: "conflict-resolution", name: "Conflict Resolution", nameZhTW: "衝突解決", nameZhCN: "冲突解决" },
      { id: "empathy", name: "Empathy", nameZhTW: "同理心", nameZhCN: "同理心" },
      { id: "networking", name: "Networking", nameZhTW: "人脈建立", nameZhCN: "人脉建立" },
      { id: "relationship-management", name: "Relationship Management", nameZhTW: "關係管理", nameZhCN: "关系管理" },
      { id: "customer-service", name: "Customer Service Orientation", nameZhTW: "客戶服務導向", nameZhCN: "客户服务导向" },
    ],
  },
  {
    id: "leadership",
    name: "Leadership & Management",
    nameZhTW: "領導與管理",
    nameZhCN: "领导与管理",
    subCategories: [
      { id: "team-leadership", name: "Team Leadership", nameZhTW: "團隊領導", nameZhCN: "团队领导" },
      { id: "delegation", name: "Delegation", nameZhTW: "授權", nameZhCN: "授权" },
      { id: "mentoring-coaching", name: "Mentoring & Coaching", nameZhTW: "指導與教練", nameZhCN: "指导与教练" },
      { id: "motivating-others", name: "Motivating Others", nameZhTW: "激勵他人", nameZhCN: "激励他人" },
      { id: "strategic-thinking", name: "Strategic Thinking", nameZhTW: "策略思維", nameZhCN: "战略思维" },
      { id: "change-management", name: "Change Management", nameZhTW: "變革管理", nameZhCN: "变革管理" },
      { id: "people-management", name: "People Management", nameZhTW: "人員管理", nameZhCN: "人员管理" },
    ],
  },
  {
    id: "organizational",
    name: "Organizational Skills",
    nameZhTW: "組織技能",
    nameZhCN: "组织技能",
    subCategories: [
      { id: "time-management", name: "Time Management", nameZhTW: "時間管理", nameZhCN: "时间管理" },
      { id: "task-prioritization", name: "Task Prioritization", nameZhTW: "任務優先排序", nameZhCN: "任务优先排序" },
      { id: "multitasking", name: "Multitasking", nameZhTW: "多任務處理", nameZhCN: "多任务处理" },
      { id: "goal-setting", name: "Goal Setting", nameZhTW: "目標設定", nameZhCN: "目标设定" },
      { id: "planning-scheduling", name: "Planning & Scheduling", nameZhTW: "計劃與排程", nameZhCN: "计划与排程" },
      { id: "resource-management", name: "Resource Management", nameZhTW: "資源管理", nameZhCN: "资源管理" },
    ],
  },
  {
    id: "business-acumen",
    name: "Business & Domain Knowledge",
    nameZhTW: "商業與領域知識",
    nameZhCN: "商业与领域知识",
    subCategories: [
      { id: "industry-knowledge", name: "Industry Knowledge", nameZhTW: "行業知識", nameZhCN: "行业知识" },
      { id: "market-awareness", name: "Market Awareness", nameZhTW: "市場意識", nameZhCN: "市场意识" },
      { id: "financial-literacy", name: "Financial Literacy", nameZhTW: "財務素養", nameZhCN: "财务素养" },
      { id: "business-development", name: "Business Development", nameZhTW: "業務發展", nameZhCN: "业务发展" },
      { id: "entrepreneurial-mindset", name: "Entrepreneurial Mindset", nameZhTW: "創業思維", nameZhCN: "创业思维" },
    ],
  },
  {
    id: "project-delivery",
    name: "Project & Delivery Skills",
    nameZhTW: "專案與交付技能",
    nameZhCN: "项目与交付技能",
    subCategories: [
      { id: "project-management", name: "Project Management", nameZhTW: "專案管理", nameZhCN: "项目管理" },
      { id: "agile-scrum", name: "Agile / Scrum", nameZhTW: "敏捷/Scrum", nameZhCN: "敏捷/Scrum" },
      { id: "waterfall", name: "Waterfall", nameZhTW: "瀑布式", nameZhCN: "瀑布式" },
      { id: "risk-management", name: "Risk Management", nameZhTW: "風險管理", nameZhCN: "风险管理" },
      { id: "stakeholder-management", name: "Stakeholder Management", nameZhTW: "利益相關者管理", nameZhCN: "利益相关者管理" },
      { id: "quality-assurance", name: "Quality Assurance", nameZhTW: "品質保證", nameZhCN: "质量保证" },
    ],
  },
  {
    id: "digital-tech",
    name: "Digital & Tech Fluency",
    nameZhTW: "數位與科技素養",
    nameZhCN: "数字与科技素养",
    subCategories: [
      { id: "digital-literacy", name: "Digital Literacy", nameZhTW: "數位素養", nameZhCN: "数字素养" },
      { id: "data-literacy", name: "Data Literacy", nameZhTW: "數據素養", nameZhCN: "数据素养" },
      { id: "tech-savviness", name: "Tech Savviness", nameZhTW: "科技敏銳度", nameZhCN: "科技敏锐度" },
      { id: "ai-tools-adoption", name: "AI Tools Adoption", nameZhTW: "AI工具應用", nameZhCN: "AI工具应用" },
      { id: "automation-mindset", name: "Automation Mindset", nameZhTW: "自動化思維", nameZhCN: "自动化思维" },
    ],
  },
  // Technical Skills Categories
  {
    id: "technology-skills",
    name: "Technology Skills",
    nameZhTW: "技術技能",
    nameZhCN: "技术技能",
    subCategories: [
      { id: "software-development", name: "Software Development", nameZhTW: "軟體開發", nameZhCN: "软件开发" },
      { id: "web-development", name: "Web Development", nameZhTW: "網頁開發", nameZhCN: "网页开发" },
      { id: "mobile-development", name: "Mobile Development", nameZhTW: "行動開發", nameZhCN: "移动开发" },
      { id: "database-management", name: "Database Management", nameZhTW: "資料庫管理", nameZhCN: "数据库管理" },
      { id: "cloud-computing", name: "Cloud Computing", nameZhTW: "雲端運算", nameZhCN: "云计算" },
      { id: "devops", name: "DevOps", nameZhTW: "DevOps", nameZhCN: "DevOps" },
      { id: "cybersecurity", name: "Cybersecurity", nameZhTW: "網絡安全", nameZhCN: "网络安全" },
    ],
  },
  {
    id: "writing-content",
    name: "Writing, Content & Creative",
    nameZhTW: "寫作、內容與創意",
    nameZhCN: "写作、内容与创意",
    subCategories: [
      { id: "content-writing", name: "Content Writing", nameZhTW: "內容寫作", nameZhCN: "内容写作" },
      { id: "copywriting", name: "Copywriting", nameZhTW: "文案撰寫", nameZhCN: "文案撰写" },
      { id: "technical-writing", name: "Technical Writing", nameZhTW: "技術寫作", nameZhCN: "技术写作" },
      { id: "editing-proofreading", name: "Editing & Proofreading", nameZhTW: "編輯與校對", nameZhCN: "编辑与校对" },
      { id: "seo-writing", name: "SEO Writing", nameZhTW: "SEO寫作", nameZhCN: "SEO写作" },
      { id: "graphic-design", name: "Graphic Design", nameZhTW: "平面設計", nameZhCN: "平面设计" },
      { id: "video-production", name: "Video Production", nameZhTW: "影片製作", nameZhCN: "视频制作" },
      { id: "photography", name: "Photography", nameZhTW: "攝影", nameZhCN: "摄影" },
    ],
  },
  {
    id: "marketing-growth",
    name: "Marketing & Growth",
    nameZhTW: "行銷與成長",
    nameZhCN: "营销与增长",
    subCategories: [
      { id: "digital-marketing", name: "Digital Marketing", nameZhTW: "數位行銷", nameZhCN: "数字营销" },
      { id: "social-media-marketing", name: "Social Media Marketing", nameZhTW: "社交媒體行銷", nameZhCN: "社交媒体营销" },
      { id: "seo-sem", name: "SEO / SEM", nameZhTW: "SEO/SEM", nameZhCN: "SEO/SEM" },
      { id: "email-marketing", name: "Email Marketing", nameZhTW: "電郵行銷", nameZhCN: "电子邮件营销" },
      { id: "content-marketing", name: "Content Marketing", nameZhTW: "內容行銷", nameZhCN: "内容营销" },
      { id: "brand-management", name: "Brand Management", nameZhTW: "品牌管理", nameZhCN: "品牌管理" },
      { id: "market-research", name: "Market Research", nameZhTW: "市場研究", nameZhCN: "市场研究" },
    ],
  },
  {
    id: "compliance-legal",
    name: "Compliance & Legal",
    nameZhTW: "合規與法律",
    nameZhCN: "合规与法律",
    subCategories: [
      { id: "regulatory-compliance", name: "Regulatory Compliance", nameZhTW: "監管合規", nameZhCN: "监管合规" },
      { id: "contract-management", name: "Contract Management", nameZhTW: "合約管理", nameZhCN: "合同管理" },
      { id: "data-privacy", name: "Data Privacy (GDPR, PDPA)", nameZhTW: "數據隱私（GDPR、PDPA）", nameZhCN: "数据隐私（GDPR、PDPA）" },
      { id: "intellectual-property", name: "Intellectual Property", nameZhTW: "知識產權", nameZhCN: "知识产权" },
      { id: "risk-compliance", name: "Risk & Compliance", nameZhTW: "風險與合規", nameZhCN: "风险与合规" },
    ],
  },
  {
    id: "adaptability",
    name: "Adaptability & Self-Management",
    nameZhTW: "適應力與自我管理",
    nameZhCN: "适应力与自我管理",
    subCategories: [
      { id: "flexibility", name: "Flexibility", nameZhTW: "靈活性", nameZhCN: "灵活性" },
      { id: "resilience", name: "Resilience", nameZhTW: "韌性", nameZhCN: "韧性" },
      { id: "stress-management", name: "Stress Management", nameZhTW: "壓力管理", nameZhCN: "压力管理" },
      { id: "self-motivation", name: "Self-Motivation", nameZhTW: "自我激勵", nameZhCN: "自我激励" },
      { id: "continuous-learning", name: "Continuous Learning", nameZhTW: "持續學習", nameZhCN: "持续学习" },
      { id: "work-life-balance", name: "Work-Life Balance", nameZhTW: "工作生活平衡", nameZhCN: "工作生活平衡" },
    ],
  },
  {
    id: "strategic-innovation",
    name: "Strategic & Innovation Skills",
    nameZhTW: "策略與創新技能",
    nameZhCN: "战略与创新技能",
    subCategories: [
      { id: "design-thinking", name: "Design Thinking", nameZhTW: "設計思維", nameZhCN: "设计思维" },
      { id: "systems-thinking", name: "Systems Thinking", nameZhTW: "系統思維", nameZhCN: "系统思维" },
      { id: "innovation-management", name: "Innovation Management", nameZhTW: "創新管理", nameZhCN: "创新管理" },
      { id: "trend-analysis", name: "Trend Analysis", nameZhTW: "趨勢分析", nameZhCN: "趋势分析" },
      { id: "competitive-analysis", name: "Competitive Analysis", nameZhTW: "競爭分析", nameZhCN: "竞争分析" },
    ],
  },
  // Technical Hard Skills
  {
    id: "operating-systems",
    name: "Operating Systems & Platforms",
    nameZhTW: "作業系統與平台",
    nameZhCN: "操作系统与平台",
    subCategories: [
      { id: "windows", name: "Windows", nameZhTW: "Windows", nameZhCN: "Windows" },
      { id: "macos", name: "macOS", nameZhTW: "macOS", nameZhCN: "macOS" },
      { id: "linux", name: "Linux (Ubuntu, CentOS, Debian)", nameZhTW: "Linux（Ubuntu、CentOS、Debian）", nameZhCN: "Linux（Ubuntu、CentOS、Debian）" },
      { id: "unix", name: "Unix", nameZhTW: "Unix", nameZhCN: "Unix" },
      { id: "ios", name: "iOS", nameZhTW: "iOS", nameZhCN: "iOS" },
      { id: "android-os", name: "Android", nameZhTW: "Android", nameZhCN: "Android" },
    ],
  },
  {
    id: "cloud-services",
    name: "Cloud Services & Infrastructure",
    nameZhTW: "雲端服務與基礎設施",
    nameZhCN: "云服务与基础设施",
    subCategories: [
      { id: "aws", name: "AWS (EC2, S3, Lambda, RDS)", nameZhTW: "AWS（EC2、S3、Lambda、RDS）", nameZhCN: "AWS（EC2、S3、Lambda、RDS）" },
      { id: "azure", name: "Microsoft Azure", nameZhTW: "Microsoft Azure", nameZhCN: "Microsoft Azure" },
      { id: "gcp", name: "Google Cloud Platform (GCP)", nameZhTW: "Google Cloud Platform（GCP）", nameZhCN: "Google Cloud Platform（GCP）" },
      { id: "alibaba-cloud", name: "Alibaba Cloud", nameZhTW: "阿里雲", nameZhCN: "阿里云" },
      { id: "tencent-cloud", name: "Tencent Cloud", nameZhTW: "騰訊雲", nameZhCN: "腾讯云" },
      { id: "digitalocean", name: "DigitalOcean", nameZhTW: "DigitalOcean", nameZhCN: "DigitalOcean" },
      { id: "heroku", name: "Heroku", nameZhTW: "Heroku", nameZhCN: "Heroku" },
    ],
  },
  {
    id: "devops-cicd",
    name: "DevOps, CI/CD & Infrastructure",
    nameZhTW: "DevOps、CI/CD與基礎設施",
    nameZhCN: "DevOps、CI/CD与基础设施",
    subCategories: [
      { id: "docker", name: "Docker", nameZhTW: "Docker", nameZhCN: "Docker" },
      { id: "kubernetes", name: "Kubernetes", nameZhTW: "Kubernetes", nameZhCN: "Kubernetes" },
      { id: "jenkins", name: "Jenkins", nameZhTW: "Jenkins", nameZhCN: "Jenkins" },
      { id: "github-actions", name: "GitHub Actions", nameZhTW: "GitHub Actions", nameZhCN: "GitHub Actions" },
      { id: "gitlab-ci", name: "GitLab CI", nameZhTW: "GitLab CI", nameZhCN: "GitLab CI" },
      { id: "terraform", name: "Terraform", nameZhTW: "Terraform", nameZhCN: "Terraform" },
      { id: "ansible", name: "Ansible", nameZhTW: "Ansible", nameZhCN: "Ansible" },
      { id: "nginx", name: "Nginx", nameZhTW: "Nginx", nameZhCN: "Nginx" },
    ],
  },
  {
    id: "version-control",
    name: "Version Control & Collaboration",
    nameZhTW: "版本控制與協作",
    nameZhCN: "版本控制与协作",
    subCategories: [
      { id: "git", name: "Git", nameZhTW: "Git", nameZhCN: "Git" },
      { id: "github", name: "GitHub", nameZhTW: "GitHub", nameZhCN: "GitHub" },
      { id: "gitlab", name: "GitLab", nameZhTW: "GitLab", nameZhCN: "GitLab" },
      { id: "bitbucket", name: "Bitbucket", nameZhTW: "Bitbucket", nameZhCN: "Bitbucket" },
      { id: "svn", name: "SVN", nameZhTW: "SVN", nameZhCN: "SVN" },
    ],
  },
  {
    id: "databases",
    name: "Databases & Data Management",
    nameZhTW: "資料庫與數據管理",
    nameZhCN: "数据库与数据管理",
    subCategories: [
      { id: "mysql", name: "MySQL", nameZhTW: "MySQL", nameZhCN: "MySQL" },
      { id: "postgresql", name: "PostgreSQL", nameZhTW: "PostgreSQL", nameZhCN: "PostgreSQL" },
      { id: "mongodb", name: "MongoDB", nameZhTW: "MongoDB", nameZhCN: "MongoDB" },
      { id: "redis", name: "Redis", nameZhTW: "Redis", nameZhCN: "Redis" },
      { id: "elasticsearch", name: "Elasticsearch", nameZhTW: "Elasticsearch", nameZhCN: "Elasticsearch" },
      { id: "oracle", name: "Oracle Database", nameZhTW: "Oracle資料庫", nameZhCN: "Oracle数据库" },
      { id: "sql-server", name: "Microsoft SQL Server", nameZhTW: "Microsoft SQL Server", nameZhCN: "Microsoft SQL Server" },
      { id: "firebase", name: "Firebase", nameZhTW: "Firebase", nameZhCN: "Firebase" },
    ],
  },
  {
    id: "data-analytics",
    name: "Data, Analytics & BI Tools",
    nameZhTW: "數據、分析與BI工具",
    nameZhCN: "数据、分析与BI工具",
    subCategories: [
      { id: "excel-advanced", name: "Excel (Advanced)", nameZhTW: "Excel（進階）", nameZhCN: "Excel（高级）" },
      { id: "google-sheets", name: "Google Sheets", nameZhTW: "Google Sheets", nameZhCN: "Google Sheets" },
      { id: "tableau", name: "Tableau", nameZhTW: "Tableau", nameZhCN: "Tableau" },
      { id: "power-bi", name: "Power BI", nameZhTW: "Power BI", nameZhCN: "Power BI" },
      { id: "looker", name: "Looker", nameZhTW: "Looker", nameZhCN: "Looker" },
      { id: "google-analytics", name: "Google Analytics", nameZhTW: "Google Analytics", nameZhCN: "Google Analytics" },
      { id: "mixpanel", name: "Mixpanel", nameZhTW: "Mixpanel", nameZhCN: "Mixpanel" },
    ],
  },
  {
    id: "ai-ml-data-science",
    name: "AI, ML & Data Science",
    nameZhTW: "AI、機器學習與數據科學",
    nameZhCN: "AI、机器学习与数据科学",
    subCategories: [
      { id: "python-data", name: "Python (Pandas, NumPy, Scikit-learn)", nameZhTW: "Python（Pandas、NumPy、Scikit-learn）", nameZhCN: "Python（Pandas、NumPy、Scikit-learn）" },
      { id: "r-programming", name: "R Programming", nameZhTW: "R程式設計", nameZhCN: "R编程" },
      { id: "tensorflow", name: "TensorFlow", nameZhTW: "TensorFlow", nameZhCN: "TensorFlow" },
      { id: "pytorch", name: "PyTorch", nameZhTW: "PyTorch", nameZhCN: "PyTorch" },
      { id: "nlp", name: "Natural Language Processing (NLP)", nameZhTW: "自然語言處理（NLP）", nameZhCN: "自然语言处理（NLP）" },
      { id: "computer-vision", name: "Computer Vision", nameZhTW: "電腦視覺", nameZhCN: "计算机视觉" },
      { id: "llm-prompt-engineering", name: "LLM / Prompt Engineering", nameZhTW: "LLM/提示工程", nameZhCN: "LLM/提示工程" },
      { id: "mlops", name: "MLOps", nameZhTW: "MLOps", nameZhCN: "MLOps" },
    ],
  },
  {
    id: "no-low-code",
    name: "No-Code / Low-Code Platforms",
    nameZhTW: "無代碼/低代碼平台",
    nameZhCN: "无代码/低代码平台",
    subCategories: [
      { id: "zapier", name: "Zapier", nameZhTW: "Zapier", nameZhCN: "Zapier" },
      { id: "make", name: "Make (Integromat)", nameZhTW: "Make（Integromat）", nameZhCN: "Make（Integromat）" },
      { id: "airtable", name: "Airtable", nameZhTW: "Airtable", nameZhCN: "Airtable" },
      { id: "notion", name: "Notion", nameZhTW: "Notion", nameZhCN: "Notion" },
      { id: "bubble", name: "Bubble", nameZhTW: "Bubble", nameZhCN: "Bubble" },
      { id: "webflow", name: "Webflow", nameZhTW: "Webflow", nameZhCN: "Webflow" },
      { id: "retool", name: "Retool", nameZhTW: "Retool", nameZhCN: "Retool" },
    ],
  },
  {
    id: "qa-testing",
    name: "QA & Quality Assurance",
    nameZhTW: "品質保證與測試",
    nameZhCN: "质量保证与测试",
    subCategories: [
      { id: "manual-testing", name: "Manual Testing", nameZhTW: "手動測試", nameZhCN: "手动测试" },
      { id: "automated-testing", name: "Automated Testing", nameZhTW: "自動化測試", nameZhCN: "自动化测试" },
      { id: "selenium", name: "Selenium", nameZhTW: "Selenium", nameZhCN: "Selenium" },
      { id: "cypress", name: "Cypress", nameZhTW: "Cypress", nameZhCN: "Cypress" },
      { id: "jest", name: "Jest", nameZhTW: "Jest", nameZhCN: "Jest" },
      { id: "postman", name: "Postman", nameZhTW: "Postman", nameZhCN: "Postman" },
      { id: "jira", name: "JIRA", nameZhTW: "JIRA", nameZhCN: "JIRA" },
    ],
  },
  {
    id: "hosting-deployment",
    name: "Hosting & Deployment",
    nameZhTW: "託管與部署",
    nameZhCN: "托管与部署",
    subCategories: [
      { id: "vercel", name: "Vercel", nameZhTW: "Vercel", nameZhCN: "Vercel" },
      { id: "netlify", name: "Netlify", nameZhTW: "Netlify", nameZhCN: "Netlify" },
      { id: "cloudflare", name: "Cloudflare", nameZhTW: "Cloudflare", nameZhCN: "Cloudflare" },
      { id: "cpanel", name: "cPanel / WHM", nameZhTW: "cPanel/WHM", nameZhCN: "cPanel/WHM" },
      { id: "plesk", name: "Plesk", nameZhTW: "Plesk", nameZhCN: "Plesk" },
    ],
  },
  {
    id: "security-compliance",
    name: "Security & Compliance",
    nameZhTW: "安全與合規",
    nameZhCN: "安全与合规",
    subCategories: [
      { id: "owasp", name: "OWASP", nameZhTW: "OWASP", nameZhCN: "OWASP" },
      { id: "penetration-testing", name: "Penetration Testing", nameZhTW: "滲透測試", nameZhCN: "渗透测试" },
      { id: "ssl-tls", name: "SSL / TLS", nameZhTW: "SSL/TLS", nameZhCN: "SSL/TLS" },
      { id: "oauth-jwt", name: "OAuth / JWT", nameZhTW: "OAuth/JWT", nameZhCN: "OAuth/JWT" },
      { id: "gdpr-compliance", name: "GDPR Compliance", nameZhTW: "GDPR合規", nameZhCN: "GDPR合规" },
      { id: "soc2", name: "SOC 2", nameZhTW: "SOC 2", nameZhCN: "SOC 2" },
    ],
  },
  {
    id: "design-prototyping",
    name: "Design & Prototyping",
    nameZhTW: "設計與原型",
    nameZhCN: "设计与原型",
    subCategories: [
      { id: "figma", name: "Figma", nameZhTW: "Figma", nameZhCN: "Figma" },
      { id: "sketch", name: "Sketch", nameZhTW: "Sketch", nameZhCN: "Sketch" },
      { id: "adobe-xd", name: "Adobe XD", nameZhTW: "Adobe XD", nameZhCN: "Adobe XD" },
      { id: "invision", name: "InVision", nameZhTW: "InVision", nameZhCN: "InVision" },
      { id: "adobe-photoshop", name: "Adobe Photoshop", nameZhTW: "Adobe Photoshop", nameZhCN: "Adobe Photoshop" },
      { id: "adobe-illustrator", name: "Adobe Illustrator", nameZhTW: "Adobe Illustrator", nameZhCN: "Adobe Illustrator" },
      { id: "canva", name: "Canva", nameZhTW: "Canva", nameZhCN: "Canva" },
    ],
  },
  {
    id: "core-programming",
    name: "Core Programming Languages",
    nameZhTW: "核心程式語言",
    nameZhCN: "核心编程语言",
    subCategories: [
      { id: "javascript", name: "JavaScript", nameZhTW: "JavaScript", nameZhCN: "JavaScript" },
      { id: "typescript", name: "TypeScript", nameZhTW: "TypeScript", nameZhCN: "TypeScript" },
      { id: "python", name: "Python", nameZhTW: "Python", nameZhCN: "Python" },
      { id: "java", name: "Java", nameZhTW: "Java", nameZhCN: "Java" },
      { id: "csharp", name: "C#", nameZhTW: "C#", nameZhCN: "C#" },
      { id: "cpp", name: "C++", nameZhTW: "C++", nameZhCN: "C++" },
      { id: "go", name: "Go (Golang)", nameZhTW: "Go（Golang）", nameZhCN: "Go（Golang）" },
      { id: "rust", name: "Rust", nameZhTW: "Rust", nameZhCN: "Rust" },
      { id: "php", name: "PHP", nameZhTW: "PHP", nameZhCN: "PHP" },
      { id: "ruby", name: "Ruby", nameZhTW: "Ruby", nameZhCN: "Ruby" },
      { id: "swift", name: "Swift", nameZhTW: "Swift", nameZhCN: "Swift" },
      { id: "kotlin", name: "Kotlin", nameZhTW: "Kotlin", nameZhCN: "Kotlin" },
    ],
  },
  {
    id: "backend-server",
    name: "Backend & Server-Side",
    nameZhTW: "後端與伺服器端",
    nameZhCN: "后端与服务器端",
    subCategories: [
      { id: "nodejs", name: "Node.js", nameZhTW: "Node.js", nameZhCN: "Node.js" },
      { id: "expressjs", name: "Express.js", nameZhTW: "Express.js", nameZhCN: "Express.js" },
      { id: "nestjs", name: "NestJS", nameZhTW: "NestJS", nameZhCN: "NestJS" },
      { id: "django", name: "Django", nameZhTW: "Django", nameZhCN: "Django" },
      { id: "flask", name: "Flask", nameZhTW: "Flask", nameZhCN: "Flask" },
      { id: "fastapi", name: "FastAPI", nameZhTW: "FastAPI", nameZhCN: "FastAPI" },
      { id: "spring-boot", name: "Spring Boot", nameZhTW: "Spring Boot", nameZhCN: "Spring Boot" },
      { id: "laravel", name: "Laravel", nameZhTW: "Laravel", nameZhCN: "Laravel" },
      { id: "rails", name: "Ruby on Rails", nameZhTW: "Ruby on Rails", nameZhCN: "Ruby on Rails" },
      { id: "aspnet", name: "ASP.NET", nameZhTW: "ASP.NET", nameZhCN: "ASP.NET" },
      { id: "graphql", name: "GraphQL", nameZhTW: "GraphQL", nameZhCN: "GraphQL" },
      { id: "rest-api", name: "REST API Design", nameZhTW: "REST API設計", nameZhCN: "REST API设计" },
    ],
  },
  {
    id: "web-frontend",
    name: "Web & Frontend Tools",
    nameZhTW: "網頁與前端工具",
    nameZhCN: "网页与前端工具",
    subCategories: [
      { id: "html-css", name: "HTML / CSS", nameZhTW: "HTML/CSS", nameZhCN: "HTML/CSS" },
      { id: "react", name: "React", nameZhTW: "React", nameZhCN: "React" },
      { id: "vue", name: "Vue.js", nameZhTW: "Vue.js", nameZhCN: "Vue.js" },
      { id: "angular", name: "Angular", nameZhTW: "Angular", nameZhCN: "Angular" },
      { id: "nextjs", name: "Next.js", nameZhTW: "Next.js", nameZhCN: "Next.js" },
      { id: "nuxt", name: "Nuxt.js", nameZhTW: "Nuxt.js", nameZhCN: "Nuxt.js" },
      { id: "svelte", name: "Svelte", nameZhTW: "Svelte", nameZhCN: "Svelte" },
      { id: "tailwindcss", name: "Tailwind CSS", nameZhTW: "Tailwind CSS", nameZhCN: "Tailwind CSS" },
      { id: "bootstrap", name: "Bootstrap", nameZhTW: "Bootstrap", nameZhCN: "Bootstrap" },
      { id: "sass-less", name: "SASS / LESS", nameZhTW: "SASS/LESS", nameZhCN: "SASS/LESS" },
    ],
  },
  {
    id: "mobile-development",
    name: "Mobile Development",
    nameZhTW: "行動開發",
    nameZhCN: "移动开发",
    subCategories: [
      { id: "react-native", name: "React Native", nameZhTW: "React Native", nameZhCN: "React Native" },
      { id: "flutter", name: "Flutter", nameZhTW: "Flutter", nameZhCN: "Flutter" },
      { id: "swift-ios", name: "Swift (iOS)", nameZhTW: "Swift（iOS）", nameZhCN: "Swift（iOS）" },
      { id: "kotlin-android", name: "Kotlin (Android)", nameZhTW: "Kotlin（Android）", nameZhCN: "Kotlin（Android）" },
      { id: "ionic", name: "Ionic", nameZhTW: "Ionic", nameZhCN: "Ionic" },
      { id: "xamarin", name: "Xamarin", nameZhTW: "Xamarin", nameZhCN: "Xamarin" },
    ],
  },
  {
    id: "data-analytics-skills",
    name: "Data & Analytics Skills",
    nameZhTW: "數據與分析技能",
    nameZhCN: "数据与分析技能",
    subCategories: [
      { id: "sql", name: "SQL", nameZhTW: "SQL", nameZhCN: "SQL" },
      { id: "data-modeling", name: "Data Modeling", nameZhTW: "數據建模", nameZhCN: "数据建模" },
      { id: "etl", name: "ETL Processes", nameZhTW: "ETL流程", nameZhCN: "ETL流程" },
      { id: "data-warehousing", name: "Data Warehousing", nameZhTW: "數據倉儲", nameZhCN: "数据仓库" },
      { id: "big-data", name: "Big Data (Hadoop, Spark)", nameZhTW: "大數據（Hadoop、Spark）", nameZhCN: "大数据（Hadoop、Spark）" },
      { id: "data-visualization", name: "Data Visualization", nameZhTW: "數據可視化", nameZhCN: "数据可视化" },
    ],
  },
  {
    id: "cloud-infrastructure",
    name: "Cloud & Infrastructure Skills",
    nameZhTW: "雲端與基礎設施技能",
    nameZhCN: "云与基础设施技能",
    subCategories: [
      { id: "serverless", name: "Serverless Architecture", nameZhTW: "無伺服器架構", nameZhCN: "无服务器架构" },
      { id: "microservices", name: "Microservices", nameZhTW: "微服務", nameZhCN: "微服务" },
      { id: "load-balancing", name: "Load Balancing", nameZhTW: "負載均衡", nameZhCN: "负载均衡" },
      { id: "cdn", name: "CDN Management", nameZhTW: "CDN管理", nameZhCN: "CDN管理" },
      { id: "infrastructure-as-code", name: "Infrastructure as Code", nameZhTW: "基礎設施即代碼", nameZhCN: "基础设施即代码" },
    ],
  },
  {
    id: "api-integration",
    name: "API & Integration Skills",
    nameZhTW: "API與整合技能",
    nameZhCN: "API与集成技能",
    subCategories: [
      { id: "rest-apis", name: "REST APIs", nameZhTW: "REST APIs", nameZhCN: "REST APIs" },
      { id: "graphql-api", name: "GraphQL", nameZhTW: "GraphQL", nameZhCN: "GraphQL" },
      { id: "webhooks", name: "Webhooks", nameZhTW: "Webhooks", nameZhCN: "Webhooks" },
      { id: "api-gateway", name: "API Gateway", nameZhTW: "API閘道", nameZhCN: "API网关" },
      { id: "third-party-integration", name: "Third-party Integration", nameZhTW: "第三方整合", nameZhCN: "第三方集成" },
    ],
  },
  {
    id: "security-governance",
    name: "Security & Governance",
    nameZhTW: "安全與治理",
    nameZhCN: "安全与治理",
    subCategories: [
      { id: "identity-management", name: "Identity & Access Management", nameZhTW: "身份與存取管理", nameZhCN: "身份与访问管理" },
      { id: "encryption", name: "Encryption", nameZhTW: "加密", nameZhCN: "加密" },
      { id: "security-auditing", name: "Security Auditing", nameZhTW: "安全審計", nameZhCN: "安全审计" },
      { id: "incident-response", name: "Incident Response", nameZhTW: "事件響應", nameZhCN: "事件响应" },
      { id: "compliance-frameworks", name: "Compliance Frameworks", nameZhTW: "合規框架", nameZhCN: "合规框架" },
    ],
  },
  {
    id: "driving-transport",
    name: "Driving & Transport Services",
    nameZhTW: "駕駛與運輸服務",
    nameZhCN: "驾驶与运输服务",
    subCategories: [
      { id: "private-driving", name: "Private Driver", nameZhTW: "私人司機", nameZhCN: "私人司机" },
      { id: "personal-chauffeur", name: "Personal Chauffeur", nameZhTW: "私人專屬司機", nameZhCN: "私人专属司机" },
      { id: "executive-driving", name: "Executive Driver", nameZhTW: "行政司機", nameZhCN: "行政司机" },
      { id: "family-driving", name: "Family Driver", nameZhTW: "家庭司機", nameZhCN: "家庭司机" },
      { id: "delivery-driving", name: "Delivery Driver", nameZhTW: "送貨司機", nameZhCN: "送货司机" },
      { id: "long-haul-driving", name: "Long-Haul Driver", nameZhTW: "長途司機", nameZhCN: "长途司机" },
      { id: "courier-driving", name: "Courier Driver", nameZhTW: "快遞司機", nameZhCN: "快递司机" },
      { id: "ride-hailing", name: "Ride-Hailing Driver", nameZhTW: "網約車司機", nameZhCN: "网约车司机" },
      { id: "school-bus-driving", name: "School Bus Driver", nameZhTW: "校車司機", nameZhCN: "校车司机" },
      { id: "shuttle-driving", name: "Shuttle / Airport Transfer Driver", nameZhTW: "接駁車/機場接送司機", nameZhCN: "接驳车/机场接送司机" },
      { id: "motorcycle-courier", name: "Motorcycle Rider / Courier", nameZhTW: "摩託車騎士/快遞員", nameZhCN: "摩托车骑手/快递员" },
    ],
  },
];

export function getSkillCategoryName(categoryId: string, language: string): string {
  const category = skillCategories.find((c) => c.id === categoryId);
  if (!category) return categoryId;
  
  switch (language) {
    case "zh-TW":
      return category.nameZhTW;
    case "zh-CN":
      return category.nameZhCN;
    default:
      return category.name;
  }
}

export function getSkillSubCategoryName(categoryId: string, subCategoryId: string, language: string): string {
  const category = skillCategories.find((c) => c.id === categoryId);
  if (!category) return subCategoryId;
  
  const subCategory = category.subCategories.find((s) => s.id === subCategoryId);
  if (!subCategory) return subCategoryId;
  
  switch (language) {
    case "zh-TW":
      return subCategory.nameZhTW;
    case "zh-CN":
      return subCategory.nameZhCN;
    default:
      return subCategory.name;
  }
}

export function getSkillSubCategories(categoryId: string): SkillSubCategory[] {
  const category = skillCategories.find((c) => c.id === categoryId);
  return category?.subCategories || [];
}

// Flatten all skills for easy searching
export function getAllSkillsFlat(): { categoryId: string; categoryName: string; skill: SkillSubCategory }[] {
  const result: { categoryId: string; categoryName: string; skill: SkillSubCategory }[] = [];
  
  for (const category of skillCategories) {
    for (const skill of category.subCategories) {
      result.push({
        categoryId: category.id,
        categoryName: category.name,
        skill,
      });
    }
  }
  
  return result;
}
