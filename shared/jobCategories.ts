export interface JobCategory {
  id: string;
  name: string;
  nameZhTW: string;
  nameZhCN: string;
  subCategories: SubCategory[];
}

export interface SubCategory {
  id: string;
  name: string;
  nameZhTW: string;
  nameZhCN: string;
}

export const jobCategories: JobCategory[] = [
  {
    id: "technology-it",
    name: "Technology & IT",
    nameZhTW: "科技與資訊科技",
    nameZhCN: "科技与信息技术",
    subCategories: [
      { id: "software-development", name: "Software Development", nameZhTW: "軟體開發", nameZhCN: "软件开发" },
      { id: "web-development", name: "Web Development (Frontend / Backend / Full Stack)", nameZhTW: "網頁開發（前端/後端/全端）", nameZhCN: "网页开发（前端/后端/全栈）" },
      { id: "mobile-app-development", name: "Mobile App Development", nameZhTW: "手機應用程式開發", nameZhCN: "手机应用程序开发" },
      { id: "data-science-analytics", name: "Data Science & Analytics", nameZhTW: "數據科學與分析", nameZhCN: "数据科学与分析" },
      { id: "ai-machine-learning", name: "Artificial Intelligence / Machine Learning", nameZhTW: "人工智能/機器學習", nameZhCN: "人工智能/机器学习" },
      { id: "cybersecurity", name: "Cybersecurity", nameZhTW: "網絡安全", nameZhCN: "网络安全" },
      { id: "cloud-computing-devops", name: "Cloud Computing & DevOps", nameZhTW: "雲端運算與DevOps", nameZhCN: "云计算与DevOps" },
      { id: "blockchain-development", name: "Blockchain Development", nameZhTW: "區塊鏈開發", nameZhCN: "区块链开发" },
      { id: "qa-software-testing", name: "QA & Software Testing", nameZhTW: "品質保證與軟體測試", nameZhCN: "质量保证与软件测试" },
      { id: "it-support-sysadmin", name: "IT Support & Systems Administration", nameZhTW: "IT支援與系統管理", nameZhCN: "IT支持与系统管理" },
      { id: "database-administration", name: "Database Administration", nameZhTW: "資料庫管理", nameZhCN: "数据库管理" },
    ],
  },
  {
    id: "design-creative",
    name: "Design & Creative",
    nameZhTW: "設計與創意",
    nameZhCN: "设计与创意",
    subCategories: [
      { id: "graphic-design", name: "Graphic Design", nameZhTW: "平面設計", nameZhCN: "平面设计" },
      { id: "ui-ux-design", name: "UI / UX Design", nameZhTW: "UI/UX設計", nameZhCN: "UI/UX设计" },
      { id: "product-design", name: "Product Design", nameZhTW: "產品設計", nameZhCN: "产品设计" },
      { id: "branding-identity-design", name: "Branding & Identity Design", nameZhTW: "品牌與識別設計", nameZhCN: "品牌与识别设计" },
      { id: "illustration", name: "Illustration", nameZhTW: "插畫", nameZhCN: "插画" },
      { id: "motion-graphics", name: "Motion Graphics", nameZhTW: "動態圖像", nameZhCN: "动态图像" },
      { id: "video-editing", name: "Video Editing", nameZhTW: "影片剪輯", nameZhCN: "视频剪辑" },
      { id: "animation-2d-3d", name: "Animation (2D / 3D)", nameZhTW: "動畫（2D/3D）", nameZhCN: "动画（2D/3D）" },
      { id: "photography", name: "Photography", nameZhTW: "攝影", nameZhCN: "摄影" },
      { id: "audio-editing-sound-design", name: "Audio Editing & Sound Design", nameZhTW: "音訊編輯與聲音設計", nameZhCN: "音频编辑与声音设计" },
    ],
  },
  {
    id: "writing-translation",
    name: "Writing & Translation",
    nameZhTW: "寫作與翻譯",
    nameZhCN: "写作与翻译",
    subCategories: [
      { id: "content-writing", name: "Content Writing", nameZhTW: "內容寫作", nameZhCN: "内容写作" },
      { id: "copywriting", name: "Copywriting", nameZhTW: "文案撰寫", nameZhCN: "文案撰写" },
      { id: "technical-writing", name: "Technical Writing", nameZhTW: "技術寫作", nameZhCN: "技术写作" },
      { id: "ux-writing", name: "UX Writing", nameZhTW: "UX寫作", nameZhCN: "UX写作" },
      { id: "editing-proofreading", name: "Editing & Proofreading", nameZhTW: "編輯與校對", nameZhCN: "编辑与校对" },
      { id: "translation", name: "Translation", nameZhTW: "翻譯", nameZhCN: "翻译" },
      { id: "localization", name: "Localization", nameZhTW: "本地化", nameZhCN: "本地化" },
      { id: "transcription", name: "Transcription", nameZhTW: "轉錄", nameZhCN: "转录" },
      { id: "grant-writing", name: "Grant Writing", nameZhTW: "撥款申請撰寫", nameZhCN: "拨款申请撰写" },
      { id: "ghostwriting", name: "Ghostwriting", nameZhTW: "代筆", nameZhCN: "代笔" },
    ],
  },
  {
    id: "marketing-sales",
    name: "Marketing & Sales",
    nameZhTW: "市場營銷與銷售",
    nameZhCN: "市场营销与销售",
    subCategories: [
      { id: "digital-marketing", name: "Digital Marketing", nameZhTW: "數位行銷", nameZhCN: "数字营销" },
      { id: "social-media-management", name: "Social Media Management", nameZhTW: "社交媒體管理", nameZhCN: "社交媒体管理" },
      { id: "seo-sem", name: "SEO / SEM", nameZhTW: "SEO/SEM", nameZhCN: "SEO/SEM" },
      { id: "performance-marketing", name: "Performance Marketing (Ads)", nameZhTW: "效果行銷（廣告）", nameZhCN: "效果营销（广告）" },
      { id: "email-marketing", name: "Email Marketing", nameZhTW: "電郵行銷", nameZhCN: "电子邮件营销" },
      { id: "content-marketing", name: "Content Marketing", nameZhTW: "內容行銷", nameZhCN: "内容营销" },
      { id: "influencer-marketing", name: "Influencer Marketing", nameZhTW: "網紅行銷", nameZhCN: "网红营销" },
      { id: "affiliate-marketing", name: "Affiliate Marketing", nameZhTW: "聯盟行銷", nameZhCN: "联盟营销" },
      { id: "sales-strategy-lead-generation", name: "Sales Strategy & Lead Generation", nameZhTW: "銷售策略與潛在客戶開發", nameZhCN: "销售策略与潜在客户开发" },
      { id: "crm-management", name: "CRM Management", nameZhTW: "CRM管理", nameZhCN: "CRM管理" },
    ],
  },
  {
    id: "business-finance-consulting",
    name: "Business, Finance & Consulting",
    nameZhTW: "商業、金融與諮詢",
    nameZhCN: "商业、金融与咨询",
    subCategories: [
      { id: "business-consulting", name: "Business Consulting", nameZhTW: "商業諮詢", nameZhCN: "商业咨询" },
      { id: "management-consulting", name: "Management Consulting", nameZhTW: "管理諮詢", nameZhCN: "管理咨询" },
      { id: "financial-analysis", name: "Financial Analysis", nameZhTW: "財務分析", nameZhCN: "财务分析" },
      { id: "accounting-bookkeeping", name: "Accounting & Bookkeeping", nameZhTW: "會計與簿記", nameZhCN: "会计与簿记" },
      { id: "auditing-compliance", name: "Auditing & Compliance", nameZhTW: "審計與合規", nameZhCN: "审计与合规" },
      { id: "risk-management", name: "Risk Management", nameZhTW: "風險管理", nameZhCN: "风险管理" },
      { id: "investment-research", name: "Investment Research", nameZhTW: "投資研究", nameZhCN: "投资研究" },
      { id: "market-research", name: "Market Research", nameZhTW: "市場研究", nameZhCN: "市场研究" },
      { id: "business-intelligence", name: "Business Intelligence", nameZhTW: "商業智能", nameZhCN: "商业智能" },
      { id: "operations-consulting", name: "Operations Consulting", nameZhTW: "營運諮詢", nameZhCN: "运营咨询" },
    ],
  },
  {
    id: "legal-compliance",
    name: "Legal & Compliance",
    nameZhTW: "法律與合規",
    nameZhCN: "法律与合规",
    subCategories: [
      { id: "legal-consulting", name: "Legal Consulting", nameZhTW: "法律諮詢", nameZhCN: "法律咨询" },
      { id: "contract-drafting-review", name: "Contract Drafting & Review", nameZhTW: "合約起草與審閱", nameZhCN: "合同起草与审阅" },
      { id: "corporate-secretarial-services", name: "Corporate Secretarial Services", nameZhTW: "公司秘書服務", nameZhCN: "公司秘书服务" },
      { id: "compliance-advisory", name: "Compliance Advisory", nameZhTW: "合規諮詢", nameZhCN: "合规咨询" },
      { id: "regulatory-reporting", name: "Regulatory Reporting", nameZhTW: "監管報告", nameZhCN: "监管报告" },
      { id: "intellectual-property-consulting", name: "Intellectual Property Consulting", nameZhTW: "知識產權諮詢", nameZhCN: "知识产权咨询" },
      { id: "data-privacy-protection", name: "Data Privacy & Protection", nameZhTW: "數據隱私與保護", nameZhCN: "数据隐私与保护" },
    ],
  },
  {
    id: "data-ai-automation",
    name: "Data, AI & Automation",
    nameZhTW: "數據、人工智能與自動化",
    nameZhCN: "数据、人工智能与自动化",
    subCategories: [
      { id: "data-engineering", name: "Data Engineering", nameZhTW: "數據工程", nameZhCN: "数据工程" },
      { id: "data-visualization", name: "Data Visualization", nameZhTW: "數據可視化", nameZhCN: "数据可视化" },
      { id: "ai-model-development", name: "AI Model Development", nameZhTW: "AI模型開發", nameZhCN: "AI模型开发" },
      { id: "prompt-engineering", name: "Prompt Engineering", nameZhTW: "提示工程", nameZhCN: "提示工程" },
      { id: "robotic-process-automation", name: "Robotic Process Automation (RPA)", nameZhTW: "機器人流程自動化（RPA）", nameZhCN: "机器人流程自动化（RPA）" },
      { id: "no-code-low-code-development", name: "No-Code / Low-Code Development", nameZhTW: "無代碼/低代碼開發", nameZhCN: "无代码/低代码开发" },
      { id: "mlops", name: "MLOps", nameZhTW: "MLOps", nameZhCN: "MLOps" },
    ],
  },
  {
    id: "ecommerce-product",
    name: "E-commerce & Product",
    nameZhTW: "電子商務與產品",
    nameZhCN: "电子商务与产品",
    subCategories: [
      { id: "ecommerce-store-setup", name: "E-commerce Store Setup", nameZhTW: "電商店鋪設置", nameZhCN: "电商店铺设置" },
      { id: "shopify-woocommerce-development", name: "Shopify / WooCommerce Development", nameZhTW: "Shopify/WooCommerce開發", nameZhCN: "Shopify/WooCommerce开发" },
      { id: "product-management", name: "Product Management", nameZhTW: "產品管理", nameZhCN: "产品管理" },
      { id: "product-research", name: "Product Research", nameZhTW: "產品研究", nameZhCN: "产品研究" },
      { id: "pricing-strategy", name: "Pricing Strategy", nameZhTW: "定價策略", nameZhCN: "定价策略" },
      { id: "supply-chain-consulting", name: "Supply Chain Consulting", nameZhTW: "供應鏈諮詢", nameZhCN: "供应链咨询" },
      { id: "marketplace-management", name: "Marketplace Management", nameZhTW: "市場平台管理", nameZhCN: "市场平台管理" },
    ],
  },
  {
    id: "administrative-support",
    name: "Administrative & Support",
    nameZhTW: "行政與支援",
    nameZhCN: "行政与支持",
    subCategories: [
      { id: "virtual-assistance", name: "Virtual Assistance", nameZhTW: "虛擬助理", nameZhCN: "虚拟助理" },
      { id: "data-entry", name: "Data Entry", nameZhTW: "數據輸入", nameZhCN: "数据输入" },
      { id: "document-preparation", name: "Document Preparation", nameZhTW: "文件準備", nameZhCN: "文件准备" },
      { id: "scheduling-calendar-management", name: "Scheduling & Calendar Management", nameZhTW: "日程與日曆管理", nameZhCN: "日程与日历管理" },
      { id: "customer-support", name: "Customer Support", nameZhTW: "客戶支援", nameZhCN: "客户支持" },
      { id: "email-handling", name: "Email Handling", nameZhTW: "電郵處理", nameZhCN: "电子邮件处理" },
      { id: "research-assistance", name: "Research Assistance", nameZhTW: "研究協助", nameZhCN: "研究协助" },
    ],
  },
  {
    id: "education-training",
    name: "Education & Training",
    nameZhTW: "教育與培訓",
    nameZhCN: "教育与培训",
    subCategories: [
      { id: "online-tutoring", name: "Online Tutoring", nameZhTW: "線上輔導", nameZhCN: "在线辅导" },
      { id: "corporate-training", name: "Corporate Training", nameZhTW: "企業培訓", nameZhCN: "企业培训" },
      { id: "instructional-design", name: "Instructional Design", nameZhTW: "教學設計", nameZhCN: "教学设计" },
      { id: "curriculum-development", name: "Curriculum Development", nameZhTW: "課程開發", nameZhCN: "课程开发" },
      { id: "exam-preparation", name: "Exam Preparation", nameZhTW: "考試準備", nameZhCN: "考试准备" },
      { id: "coaching-mentoring", name: "Coaching & Mentoring", nameZhTW: "教練與指導", nameZhCN: "教练与指导" },
      { id: "workshop-facilitation", name: "Workshop Facilitation", nameZhTW: "工作坊主持", nameZhCN: "工作坊主持" },
    ],
  },
  {
    id: "media-communications",
    name: "Media, Communications & PR",
    nameZhTW: "媒體、傳播與公關",
    nameZhCN: "媒体、传播与公关",
    subCategories: [
      { id: "public-relations", name: "Public Relations", nameZhTW: "公共關係", nameZhCN: "公共关系" },
      { id: "corporate-communications", name: "Corporate Communications", nameZhTW: "企業傳播", nameZhCN: "企业传播" },
      { id: "speech-writing", name: "Speech Writing", nameZhTW: "演講稿撰寫", nameZhCN: "演讲稿撰写" },
      { id: "media-planning", name: "Media Planning", nameZhTW: "媒體策劃", nameZhCN: "媒体策划" },
      { id: "podcast-production", name: "Podcast Production", nameZhTW: "播客製作", nameZhCN: "播客制作" },
      { id: "community-management", name: "Community Management", nameZhTW: "社群管理", nameZhCN: "社群管理" },
    ],
  },
  {
    id: "engineering-architecture",
    name: "Engineering & Architecture",
    nameZhTW: "工程與建築",
    nameZhCN: "工程与建筑",
    subCategories: [
      { id: "civil-engineering", name: "Civil Engineering", nameZhTW: "土木工程", nameZhCN: "土木工程" },
      { id: "structural-engineering", name: "Structural Engineering", nameZhTW: "結構工程", nameZhCN: "结构工程" },
      { id: "mechanical-engineering", name: "Mechanical Engineering", nameZhTW: "機械工程", nameZhCN: "机械工程" },
      { id: "electrical-engineering", name: "Electrical Engineering", nameZhTW: "電氣工程", nameZhCN: "电气工程" },
      { id: "architectural-design", name: "Architectural Design", nameZhTW: "建築設計", nameZhCN: "建筑设计" },
      { id: "interior-design", name: "Interior Design", nameZhTW: "室內設計", nameZhCN: "室内设计" },
      { id: "cad-bim-modeling", name: "CAD / BIM Modeling", nameZhTW: "CAD/BIM建模", nameZhCN: "CAD/BIM建模" },
    ],
  },
  {
    id: "lifestyle-wellness",
    name: "Lifestyle, Wellness & Personal Services",
    nameZhTW: "生活方式、健康與個人服務",
    nameZhCN: "生活方式、健康与个人服务",
    subCategories: [
      { id: "fitness-training", name: "Fitness Training", nameZhTW: "健身訓練", nameZhCN: "健身训练" },
      { id: "nutrition-consulting", name: "Nutrition Consulting", nameZhTW: "營養諮詢", nameZhCN: "营养咨询" },
      { id: "life-coaching", name: "Life Coaching", nameZhTW: "人生教練", nameZhCN: "人生教练" },
      { id: "career-coaching", name: "Career Coaching", nameZhTW: "職業教練", nameZhCN: "职业教练" },
      { id: "mental-wellness-coaching", name: "Mental Wellness Coaching", nameZhTW: "心理健康教練", nameZhCN: "心理健康教练" },
      { id: "personal-styling", name: "Personal Styling", nameZhTW: "個人造型", nameZhCN: "个人造型" },
    ],
  },
  {
    id: "gaming-interactive",
    name: "Gaming & Interactive",
    nameZhTW: "遊戲與互動",
    nameZhCN: "游戏与互动",
    subCategories: [
      { id: "game-development", name: "Game Development", nameZhTW: "遊戲開發", nameZhCN: "游戏开发" },
      { id: "game-design", name: "Game Design", nameZhTW: "遊戲設計", nameZhCN: "游戏设计" },
      { id: "level-design", name: "Level Design", nameZhTW: "關卡設計", nameZhCN: "关卡设计" },
      { id: "game-art-assets", name: "Game Art & Assets", nameZhTW: "遊戲美術與素材", nameZhCN: "游戏美术与素材" },
      { id: "qa-testing-games", name: "QA Testing (Games)", nameZhTW: "品質測試（遊戲）", nameZhCN: "质量测试（游戏）" },
      { id: "esports-consulting", name: "Esports Consulting", nameZhTW: "電競諮詢", nameZhCN: "电竞咨询" },
    ],
  },
  {
    id: "driving-transport",
    name: "Driving & Transport Services",
    nameZhTW: "駕駛與運輸服務",
    nameZhCN: "驾驶与运输服务",
    subCategories: [
      { id: "private-driver", name: "Private Driver", nameZhTW: "私人司機", nameZhCN: "私人司机" },
      { id: "personal-chauffeur", name: "Personal Chauffeur", nameZhTW: "私人專屬司機", nameZhCN: "私人专属司机" },
      { id: "executive-driver", name: "Executive Driver", nameZhTW: "行政司機", nameZhCN: "行政司机" },
      { id: "family-driver", name: "Family Driver", nameZhTW: "家庭司機", nameZhCN: "家庭司机" },
      { id: "delivery-driver", name: "Delivery Driver", nameZhTW: "送貨司機", nameZhCN: "送货司机" },
      { id: "long-haul-driver", name: "Long-Haul Driver", nameZhTW: "長途司機", nameZhCN: "长途司机" },
      { id: "courier-driver", name: "Courier Driver", nameZhTW: "快遞司機", nameZhCN: "快递司机" },
      { id: "ride-hailing-driver", name: "Ride-Hailing Driver", nameZhTW: "網約車司機", nameZhCN: "网约车司机" },
      { id: "school-bus-driver", name: "School Bus Driver", nameZhTW: "校車司機", nameZhCN: "校车司机" },
      { id: "shuttle-driver", name: "Shuttle / Airport Transfer Driver", nameZhTW: "接駁車/機場接送司機", nameZhCN: "接驳车/机场接送司机" },
      { id: "motorcycle-rider", name: "Motorcycle Rider / Courier", nameZhTW: "摩託車騎士/快遞員", nameZhCN: "摩托车骑手/快递员" },
    ],
  },
  {
    id: "miscellaneous-emerging",
    name: "Miscellaneous / Emerging",
    nameZhTW: "其他/新興領域",
    nameZhCN: "其他/新兴领域",
    subCategories: [
      { id: "sustainability-consulting", name: "Sustainability Consulting", nameZhTW: "可持續發展諮詢", nameZhCN: "可持续发展咨询" },
      { id: "esg-reporting", name: "ESG Reporting", nameZhTW: "ESG報告", nameZhCN: "ESG报告" },
      { id: "climate-carbon-accounting", name: "Climate & Carbon Accounting", nameZhTW: "氣候與碳核算", nameZhCN: "气候与碳核算" },
      { id: "metaverse-development", name: "Metaverse Development", nameZhTW: "元宇宙開發", nameZhCN: "元宇宙开发" },
      { id: "web3-consulting", name: "Web3 Consulting", nameZhTW: "Web3諮詢", nameZhCN: "Web3咨询" },
      { id: "xr-ar-vr-design", name: "XR / AR / VR Design", nameZhTW: "XR/AR/VR設計", nameZhCN: "XR/AR/VR设计" },
    ],
  },
  {
    id: "cleaning-services",
    name: "Cleaning Services",
    nameZhTW: "清潔服務",
    nameZhCN: "清洁服务",
    subCategories: [
      { id: "general-cleaner-home", name: "General Cleaner (Home)", nameZhTW: "家居清潔員", nameZhCN: "家居清洁员" },
      { id: "deep-cleaning-specialist", name: "Deep Cleaning Specialist", nameZhTW: "深度清潔專員", nameZhCN: "深度清洁专员" },
      { id: "part-time-cleaner", name: "Part-time Cleaner", nameZhTW: "兼職清潔員", nameZhCN: "兼职清洁员" },
      { id: "office-commercial-cleaner", name: "Office / Commercial Cleaner", nameZhTW: "辦公室/商業清潔員", nameZhCN: "办公室/商业清洁员" },
      { id: "move-in-move-out-cleaner", name: "Move-in / Move-out Cleaner", nameZhTW: "入伙/遷出清潔員", nameZhCN: "入伙/迁出清洁员" },
      { id: "post-renovation-cleaner", name: "Post-renovation Cleaner", nameZhTW: "裝修後清潔員", nameZhCN: "装修后清洁员" },
      { id: "window-cleaner", name: "Window Cleaner", nameZhTW: "窗戶清潔員", nameZhCN: "窗户清洁员" },
      { id: "laundry-ironing-assistant", name: "Laundry & Ironing Assistant", nameZhTW: "洗衣熨燙助理", nameZhCN: "洗衣熨烫助理" },
    ],
  },
  {
    id: "domestic-helper",
    name: "Domestic Helper",
    nameZhTW: "家傭服務",
    nameZhCN: "家佣服务",
    subCategories: [
      { id: "full-time-domestic-helper", name: "Full-time Domestic Helper", nameZhTW: "全職家傭", nameZhCN: "全职家佣" },
      { id: "part-time-domestic-helper", name: "Part-time Domestic Helper", nameZhTW: "兼職家傭", nameZhCN: "兼职家佣" },
      { id: "live-in-domestic-helper", name: "Live-in Domestic Helper", nameZhTW: "住家家傭", nameZhCN: "住家家佣" },
      { id: "live-out-domestic-helper", name: "Live-out Domestic Helper", nameZhTW: "非住家家傭", nameZhCN: "非住家家佣" },
      { id: "household-assistant", name: "Household Assistant", nameZhTW: "家務助理", nameZhCN: "家务助理" },
      { id: "family-helper", name: "Family Helper", nameZhTW: "家庭助理", nameZhCN: "家庭助理" },
    ],
  },
  {
    id: "childcare-services",
    name: "Childcare Services",
    nameZhTW: "育兒服務",
    nameZhCN: "育儿服务",
    subCategories: [
      { id: "nanny", name: "Nanny", nameZhTW: "保姆", nameZhCN: "保姆" },
      { id: "babysitter", name: "Babysitter", nameZhTW: "臨時保姆", nameZhCN: "临时保姆" },
      { id: "full-time-nanny", name: "Full-time Nanny", nameZhTW: "全職保姆", nameZhCN: "全职保姆" },
      { id: "part-time-nanny", name: "Part-time Nanny", nameZhTW: "兼職保姆", nameZhCN: "兼职保姆" },
      { id: "live-in-nanny", name: "Live-in Nanny", nameZhTW: "住家保姆", nameZhCN: "住家保姆" },
      { id: "live-out-nanny", name: "Live-out Nanny", nameZhTW: "非住家保姆", nameZhCN: "非住家保姆" },
      { id: "newborn-care-specialist", name: "Newborn Care Specialist", nameZhTW: "新生兒護理專員", nameZhCN: "新生儿护理专员" },
      { id: "infant-caregiver", name: "Infant Caregiver", nameZhTW: "嬰兒照顧者", nameZhCN: "婴儿照顾者" },
      { id: "toddler-caregiver", name: "Toddler Caregiver", nameZhTW: "幼兒照顧者", nameZhCN: "幼儿照顾者" },
      { id: "after-school-caregiver", name: "After-school Caregiver", nameZhTW: "課後照顧者", nameZhCN: "课后照顾者" },
    ],
  },
  {
    id: "elderly-family-care",
    name: "Elderly & Family Care",
    nameZhTW: "長者及家庭護理",
    nameZhCN: "长者及家庭护理",
    subCategories: [
      { id: "elderly-caregiver", name: "Elderly Caregiver", nameZhTW: "長者照顧者", nameZhCN: "长者照顾者" },
      { id: "home-care-assistant", name: "Home Care Assistant", nameZhTW: "家居護理助理", nameZhCN: "家居护理助理" },
      { id: "companion-caregiver", name: "Companion Caregiver", nameZhTW: "陪伴照顧者", nameZhCN: "陪伴照顾者" },
      { id: "personal-care-assistant", name: "Personal Care Assistant", nameZhTW: "個人護理助理", nameZhCN: "个人护理助理" },
      { id: "dementia-care-assistant", name: "Dementia Care Assistant", nameZhTW: "認知障礙護理助理", nameZhCN: "认知障碍护理助理" },
      { id: "night-shift-caregiver", name: "Night-shift Caregiver", nameZhTW: "夜班照顧者", nameZhCN: "夜班照顾者" },
    ],
  },
  {
    id: "household-support-services",
    name: "Household Support Services",
    nameZhTW: "家居支援服務",
    nameZhCN: "家居支援服务",
    subCategories: [
      { id: "home-cook", name: "Home Cook", nameZhTW: "家庭廚師", nameZhCN: "家庭厨师" },
      { id: "meal-preparation-assistant", name: "Meal Preparation Assistant", nameZhTW: "膳食準備助理", nameZhCN: "膳食准备助理" },
      { id: "grocery-shopping-assistant", name: "Grocery Shopping Assistant", nameZhTW: "購物助理", nameZhCN: "购物助理" },
      { id: "household-organizer", name: "Household Organizer", nameZhTW: "家居整理師", nameZhCN: "家居整理师" },
      { id: "family-driver-household", name: "Family Driver", nameZhTW: "家庭司機", nameZhCN: "家庭司机" },
    ],
  },
  {
    id: "pet-home-care",
    name: "Pet & Home Care",
    nameZhTW: "寵物及家居護理",
    nameZhCN: "宠物及家居护理",
    subCategories: [
      { id: "pet-sitter", name: "Pet Sitter", nameZhTW: "寵物保姆", nameZhCN: "宠物保姆" },
      { id: "dog-walker", name: "Dog Walker", nameZhTW: "遛狗員", nameZhCN: "遛狗员" },
      { id: "house-sitter", name: "House Sitter", nameZhTW: "看家員", nameZhCN: "看家员" },
      { id: "plant-care-assistant", name: "Plant Care Assistant", nameZhTW: "植物護理助理", nameZhCN: "植物护理助理" },
    ],
  },
  {
    id: "medical-healthcare",
    name: "Medical & Healthcare",
    nameZhTW: "醫療與健康護理",
    nameZhCN: "医疗与健康护理",
    subCategories: [
      { id: "doctors-physicians", name: "Doctors & Physicians", nameZhTW: "醫生與内科醫師", nameZhCN: "医生与内科医师" },
      { id: "nursing-midwifery", name: "Nursing & Midwifery", nameZhTW: "護理與助產", nameZhCN: "护理与助产" },
      { id: "allied-health-professionals", name: "Allied Health Professionals", nameZhTW: "聯合健康專業人員", nameZhCN: "联合健康专业人员" },
      { id: "clinical-support-care", name: "Clinical Support & Care", nameZhTW: "臨床支援與護理", nameZhCN: "临床支援与护理" },
      { id: "mental-health-services", name: "Mental Health Services", nameZhTW: "心理健康服務", nameZhCN: "心理健康服务" },
      { id: "dental-services", name: "Dental Services", nameZhTW: "牙科服務", nameZhCN: "牙科服务" },
      { id: "pharmacy-services", name: "Pharmacy Services", nameZhTW: "藥劑服務", nameZhCN: "药剂服务" },
      { id: "medical-research-science", name: "Medical Research & Science", nameZhTW: "醫學研究與科學", nameZhCN: "医学研究与科学" },
      { id: "health-informatics-medical-technology", name: "Health Informatics & Medical Technology", nameZhTW: "健康資訊與醫療科技", nameZhCN: "健康信息与医疗科技" },
      { id: "medical-administration-operations", name: "Medical Administration & Operations", nameZhTW: "醫療行政與運營", nameZhCN: "医疗行政与运营" },
      { id: "emergency-pre-hospital-care", name: "Emergency & Pre-hospital Care", nameZhTW: "緊急與院前護理", nameZhCN: "紧急与院前护理" },
      { id: "home-care-community-health", name: "Home Care & Community Health", nameZhTW: "居家護理與社區健康", nameZhCN: "居家护理与社区健康" },
      { id: "medical-compliance-quality", name: "Medical Compliance & Quality", nameZhTW: "醫療合規與品質", nameZhCN: "医疗合规与品质" },
    ],
  },
];

export function getCategoryName(categoryId: string, language: string): string {
  const category = jobCategories.find((c) => c.id === categoryId);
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

export function getSubCategoryName(categoryId: string, subCategoryId: string, language: string): string {
  const category = jobCategories.find((c) => c.id === categoryId);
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

export function getSubCategories(categoryId: string): SubCategory[] {
  const category = jobCategories.find((c) => c.id === categoryId);
  return category?.subCategories || [];
}
