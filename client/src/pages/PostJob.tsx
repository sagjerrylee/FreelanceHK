import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect, type SearchableSelectOption } from "@/components/ui/searchable-select";
import Navbar from "@/components/Navbar";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Briefcase, Plus, X } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { jobCategories, getSubCategories } from "@shared/jobCategories";
import { skillCategories, getSkillSubCategories } from "@shared/skillCategories";
import { currencies, DEFAULT_CURRENCY, type Currency } from "@shared/currencies";
import { AIJobAssistant } from "@/components/AIJobAssistant";

interface SelectedSkill {
  id: string;
  categoryId: string;
  categoryName: string;
  skillId: string;
  skillName: string;
  importance: "required" | "preferred" | "nice-to-have";
}

export default function PostJob() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const { language } = useLanguage();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [requirements, setRequirements] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [budgetType, setBudgetType] = useState<"hourly" | "fixed">("fixed");
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
  const [location, setJobLocation] = useState("");
  const [locationType, setLocationType] = useState<"remote" | "onsite" | "hybrid">("remote");
  const [duration, setDuration] = useState("");
  const [deadline, setDeadline] = useState("");
  
  // Skill selection state
  const [selectedSkillCategory, setSelectedSkillCategory] = useState("");
  const [selectedSkillSubCategory, setSelectedSkillSubCategory] = useState("");
  const [skillImportance, setSkillImportance] = useState<"required" | "preferred" | "nice-to-have">("required");
  const [selectedSkills, setSelectedSkills] = useState<SelectedSkill[]>([]);

  // Legacy skill input for custom skills
  const [skillInput, setSkillInput] = useState("");
  const [legacySelectedSkills, setLegacySelectedSkills] = useState<{ id: number; name: string }[]>([]);

  const { data: allSkills } = trpc.skills.list.useQuery();

  // Get sub-categories based on selected main category
  const availableSubCategories = useMemo(() => {
    if (!category) return [];
    return getSubCategories(category);
  }, [category]);

  // Get skill sub-categories based on selected skill category
  const availableSkillSubCategories = useMemo(() => {
    if (!selectedSkillCategory) return [];
    return getSkillSubCategories(selectedSkillCategory);
  }, [selectedSkillCategory]);

  // Get localized category name
  const getCategoryDisplayName = (cat: typeof jobCategories[0]) => {
    switch (language) {
      case "zh-TW":
        return cat.nameZhTW;
      case "zh-CN":
        return cat.nameZhCN;
      default:
        return cat.name;
    }
  };

  // Get localized sub-category name
  const getSubCategoryDisplayName = (subCat: { name: string; nameZhTW: string; nameZhCN: string }) => {
    switch (language) {
      case "zh-TW":
        return subCat.nameZhTW;
      case "zh-CN":
        return subCat.nameZhCN;
      default:
        return subCat.name;
    }
  };

  // Get localized skill category name
  const getSkillCategoryDisplayName = (cat: typeof skillCategories[0]) => {
    switch (language) {
      case "zh-TW":
        return cat.nameZhTW;
      case "zh-CN":
        return cat.nameZhCN;
      default:
        return cat.name;
    }
  };

  // Convert job categories to searchable options
  const jobCategoryOptions: SearchableSelectOption[] = useMemo(() => {
    return jobCategories.map((cat) => ({
      value: cat.id,
      label: getCategoryDisplayName(cat),
      searchTerms: [cat.name, cat.nameZhTW, cat.nameZhCN],
    }));
  }, [language]);

  // Convert sub-categories to searchable options
  const subCategoryOptions: SearchableSelectOption[] = useMemo(() => {
    return availableSubCategories.map((subCat) => ({
      value: subCat.id,
      label: getSubCategoryDisplayName(subCat),
      searchTerms: [subCat.name, subCat.nameZhTW, subCat.nameZhCN],
    }));
  }, [availableSubCategories, language]);

  // Convert skill categories to searchable options
  const skillCategoryOptions: SearchableSelectOption[] = useMemo(() => {
    return skillCategories.map((cat) => ({
      value: cat.id,
      label: getSkillCategoryDisplayName(cat),
      searchTerms: [cat.name, cat.nameZhTW, cat.nameZhCN],
    }));
  }, [language]);

  // Convert skill sub-categories to searchable options
  const skillSubCategoryOptions: SearchableSelectOption[] = useMemo(() => {
    return availableSkillSubCategories.map((skill) => ({
      value: skill.id,
      label: getSubCategoryDisplayName(skill),
      searchTerms: [skill.name, skill.nameZhTW, skill.nameZhCN],
    }));
  }, [availableSkillSubCategories, language]);

  const createSkillMutation = trpc.skills.create.useMutation({
    onSuccess: (skill) => {
      if (!legacySelectedSkills.find((s) => s.id === skill.id)) {
        setLegacySelectedSkills([...legacySelectedSkills, { id: skill.id, name: skill.name }]);
      }
      setSkillInput("");
      utils.skills.list.invalidate();
    },
  });

  const createJobMutation = trpc.job.create.useMutation({
    onSuccess: (data) => {
      toast.success(language === "zh-TW" ? "職位發布成功！" : language === "zh-CN" ? "职位发布成功！" : "Job posted successfully!");
      setLocation(`/jobs/${data.jobId}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const MAX_SKILLS = 5;

  const handleAddSkillFromCategory = () => {
    if (!selectedSkillCategory || !selectedSkillSubCategory) {
      toast.error(language === "zh-TW" ? "請選擇技能類別和技能" : language === "zh-CN" ? "请选择技能类别和技能" : "Please select a skill category and skill");
      return;
    }

    // Check if maximum skills reached
    if (selectedSkills.length >= MAX_SKILLS) {
      toast.error(
        language === "zh-TW" 
          ? `最多只能選擇 ${MAX_SKILLS} 個技能` 
          : language === "zh-CN" 
          ? `最多只能选择 ${MAX_SKILLS} 个技能` 
          : `You can only select up to ${MAX_SKILLS} skills`
      );
      return;
    }

    const categoryData = skillCategories.find(c => c.id === selectedSkillCategory);
    const skillData = categoryData?.subCategories.find(s => s.id === selectedSkillSubCategory);

    if (!categoryData || !skillData) return;

    // Check if skill already added
    if (selectedSkills.find(s => s.skillId === selectedSkillSubCategory)) {
      toast.error(language === "zh-TW" ? "此技能已添加" : language === "zh-CN" ? "此技能已添加" : "This skill is already added");
      return;
    }

    const newSkill: SelectedSkill = {
      id: `${selectedSkillCategory}-${selectedSkillSubCategory}`,
      categoryId: selectedSkillCategory,
      categoryName: getSkillCategoryDisplayName(categoryData),
      skillId: selectedSkillSubCategory,
      skillName: getSubCategoryDisplayName(skillData),
      importance: skillImportance,
    };

    setSelectedSkills([...selectedSkills, newSkill]);
    setSelectedSkillSubCategory("");
  };

  const handleRemoveSkill = (skillId: string) => {
    setSelectedSkills(selectedSkills.filter((s) => s.id !== skillId));
  };

  const handleAddLegacySkill = () => {
    if (!skillInput.trim()) return;

    const existingSkill = allSkills?.find(
      (s) => s.name.toLowerCase() === skillInput.toLowerCase()
    );

    if (existingSkill) {
      if (!legacySelectedSkills.find((s) => s.id === existingSkill.id)) {
        setLegacySelectedSkills([...legacySelectedSkills, { id: existingSkill.id, name: existingSkill.name }]);
      }
      setSkillInput("");
    } else {
      createSkillMutation.mutate({ name: skillInput });
    }
  };

  const handleRemoveLegacySkill = (skillId: number) => {
    setLegacySelectedSkills(legacySelectedSkills.filter((s) => s.id !== skillId));
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setSubCategory("");
  };

  const handleSkillCategoryChange = (value: string) => {
    setSelectedSkillCategory(value);
    setSelectedSkillSubCategory("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error(language === "zh-TW" ? "請填寫必填欄位" : language === "zh-CN" ? "请填写必填字段" : "Please fill in the required fields");
      return;
    }

    if (!category) {
      toast.error(language === "zh-TW" ? "請選擇職位類別" : language === "zh-CN" ? "请选择职位类别" : "Please select a job category");
      return;
    }

    createJobMutation.mutate({
      title,
      description,
      category,
      subCategory: subCategory || undefined,
      requirements,
      budgetMin: budgetMin || undefined,
      budgetMax: budgetMax || undefined,
      budgetType,
      currency,
      location: location || undefined,
      locationType,
      duration: duration || undefined,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
      skills: legacySelectedSkills.map((s) => ({ skillId: s.id, importance: "required" as const })),
      requiredSkillCategories: selectedSkills.map((s) => ({
        categoryId: s.categoryId,
        skillId: s.skillId,
        importance: s.importance,
      })),
    });
  };

  const getImportanceLabel = (importance: string) => {
    switch (importance) {
      case "required":
        return language === "zh-TW" ? "必須" : language === "zh-CN" ? "必须" : "Required";
      case "preferred":
        return language === "zh-TW" ? "優先" : language === "zh-CN" ? "优先" : "Preferred";
      case "nice-to-have":
        return language === "zh-TW" ? "加分" : language === "zh-CN" ? "加分" : "Nice to have";
      default:
        return importance;
    }
  };

  const getImportanceBadgeVariant = (importance: string) => {
    switch (importance) {
      case "required":
        return "destructive";
      case "preferred":
        return "default";
      case "nice-to-have":
        return "secondary";
      default:
        return "outline";
    }
  };

  // Localized placeholders and labels
  const getSearchPlaceholder = () => {
    return language === "zh-TW" ? "搜尋..." : language === "zh-CN" ? "搜索..." : "Search...";
  };

  const getEmptyText = () => {
    return language === "zh-TW" ? "找不到結果" : language === "zh-CN" ? "找不到结果" : "No results found.";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardContent className="p-8">
                <div className="animate-pulse space-y-4">
                  <div className="h-8 bg-muted rounded w-1/3" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {language === "zh-TW" ? "需要登入" : language === "zh-CN" ? "需要登录" : "Sign In Required"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "zh-TW" ? "請登入以發布職位。" : language === "zh-CN" ? "请登录以发布职位。" : "Please sign in to post a job."}
          </p>
          <a href={getLoginUrl()}>
            <Button>{language === "zh-TW" ? "登入" : language === "zh-CN" ? "登录" : "Sign In"}</Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <Link href="/client/dashboard">
            <Button variant="ghost" className="mb-6 gap-2">
              <ArrowLeft className="w-4 h-4" />
              {language === "zh-TW" ? "返回控制台" : language === "zh-CN" ? "返回控制台" : "Back to Dashboard"}
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <CardTitle>
                {language === "zh-TW" ? "發布新職位" : language === "zh-CN" ? "发布新职位" : "Post a New Job"}
              </CardTitle>
              <CardDescription>
                {language === "zh-TW" 
                  ? "填寫以下詳細資訊以發布您的職位並開始接收申請。" 
                  : language === "zh-CN" 
                  ? "填写以下详细信息以发布您的职位并开始接收申请。" 
                  : "Fill in the details below to post your job and start receiving applications."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="title">
                      {language === "zh-TW" ? "職位名稱 *" : language === "zh-CN" ? "职位名称 *" : "Job Title *"}
                    </Label>
                    <AIJobAssistant
                      mode="title"
                      category={category}
                      subCategory={subCategory}
                      onSelect={setTitle}
                    />
                  </div>
                  <Input
                    id="title"
                    placeholder={language === "zh-TW" ? "例如：資深React開發工程師" : language === "zh-CN" ? "例如：资深React开发工程师" : "e.g., Senior React Developer"}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Category Selection - Now with Search */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>
                      {language === "zh-TW" ? "職位類別 *" : language === "zh-CN" ? "职位类别 *" : "Job Category *"}
                    </Label>
                    <SearchableSelect
                      options={jobCategoryOptions}
                      value={category}
                      onValueChange={handleCategoryChange}
                      placeholder={language === "zh-TW" ? "選擇類別" : language === "zh-CN" ? "选择类别" : "Select a category"}
                      searchPlaceholder={getSearchPlaceholder()}
                      emptyText={getEmptyText()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      {language === "zh-TW" ? "子類別（選填）" : language === "zh-CN" ? "子类别（选填）" : "Sub-Category (Optional)"}
                    </Label>
                    <SearchableSelect
                      options={subCategoryOptions}
                      value={subCategory}
                      onValueChange={setSubCategory}
                      placeholder={category 
                        ? (language === "zh-TW" ? "選擇子類別" : language === "zh-CN" ? "选择子类别" : "Select a sub-category")
                        : (language === "zh-TW" ? "請先選擇類別" : language === "zh-CN" ? "请先选择类别" : "Select category first")}
                      searchPlaceholder={getSearchPlaceholder()}
                      emptyText={getEmptyText()}
                      disabled={!category || availableSubCategories.length === 0}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="description">
                      {language === "zh-TW" ? "職位描述 *" : language === "zh-CN" ? "职位描述 *" : "Job Description *"}
                    </Label>
                    <AIJobAssistant
                      mode="description"
                      currentTitle={title}
                      currentDescription={description}
                      category={category}
                      subCategory={subCategory}
                      skills={selectedSkills.map(s => s.skillName)}
                      budgetRange={budgetMin && budgetMax ? `${currency} ${budgetMin} - ${budgetMax}` : undefined}
                      locationType={locationType}
                      duration={duration}
                      onSelect={setDescription}
                    />
                  </div>
                  <Textarea
                    id="description"
                    placeholder={language === "zh-TW" 
                      ? "描述工作內容、職責和您的期望..." 
                      : language === "zh-CN" 
                      ? "描述工作内容、职责和您的期望..." 
                      : "Describe the job, responsibilities, and what you're looking for..."}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={8}
                    required
                  />
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <Label htmlFor="requirements">
                    {language === "zh-TW" ? "要求" : language === "zh-CN" ? "要求" : "Requirements"}
                  </Label>
                  <Textarea
                    id="requirements"
                    placeholder={language === "zh-TW" 
                      ? "列出具體要求、資格或經驗需求..." 
                      : language === "zh-CN" 
                      ? "列出具体要求、资格或经验需求..." 
                      : "List specific requirements, qualifications, or experience needed..."}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Required Skills from Categories - Now with Search */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>
                      {language === "zh-TW" ? "所需技能（從類別選擇）" : language === "zh-CN" ? "所需技能（从类别选择）" : "Required Skills (Select from Categories)"}
                    </Label>
                    <span className={`text-sm ${selectedSkills.length >= MAX_SKILLS ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                      {selectedSkills.length}/{MAX_SKILLS} {language === "zh-TW" ? "已選擇" : language === "zh-CN" ? "已选择" : "selected"}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-1">
                      <SearchableSelect
                        options={skillCategoryOptions}
                        value={selectedSkillCategory}
                        onValueChange={handleSkillCategoryChange}
                        placeholder={language === "zh-TW" ? "技能類別" : language === "zh-CN" ? "技能类别" : "Skill Category"}
                        searchPlaceholder={getSearchPlaceholder()}
                        emptyText={getEmptyText()}
                      />
                    </div>
                    <div className="md:col-span-1">
                      <SearchableSelect
                        options={skillSubCategoryOptions}
                        value={selectedSkillSubCategory}
                        onValueChange={setSelectedSkillSubCategory}
                        placeholder={language === "zh-TW" ? "選擇技能" : language === "zh-CN" ? "选择技能" : "Select Skill"}
                        searchPlaceholder={getSearchPlaceholder()}
                        emptyText={getEmptyText()}
                        disabled={!selectedSkillCategory}
                      />
                    </div>
                    <div className="md:col-span-1">
                      <Select value={skillImportance} onValueChange={(v) => setSkillImportance(v as any)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="required">{getImportanceLabel("required")}</SelectItem>
                          <SelectItem value="preferred">{getImportanceLabel("preferred")}</SelectItem>
                          <SelectItem value="nice-to-have">{getImportanceLabel("nice-to-have")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-1">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleAddSkillFromCategory}
                        className="w-full"
                        disabled={!selectedSkillCategory || !selectedSkillSubCategory || selectedSkills.length >= MAX_SKILLS}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {language === "zh-TW" ? "添加" : language === "zh-CN" ? "添加" : "Add"}
                      </Button>
                    </div>
                  </div>

                  {/* Selected Skills Display */}
                  {selectedSkills.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {language === "zh-TW" ? "已選技能：" : language === "zh-CN" ? "已选技能：" : "Selected Skills:"}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedSkills.map((skill) => (
                          <Badge 
                            key={skill.id} 
                            variant="outline" 
                            className="gap-2 py-1.5 px-3"
                          >
                            <span className="text-xs text-muted-foreground">{skill.categoryName}:</span>
                            <span>{skill.skillName}</span>
                            <Badge variant={getImportanceBadgeVariant(skill.importance) as any} className="text-xs px-1.5 py-0">
                              {getImportanceLabel(skill.importance)}
                            </Badge>
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill.id)}
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Custom Skills (Legacy) */}
                <div className="space-y-2">
                  <Label>
                    {language === "zh-TW" ? "其他技能（自訂）" : language === "zh-CN" ? "其他技能（自定义）" : "Other Skills (Custom)"}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder={language === "zh-TW" ? "輸入技能名稱..." : language === "zh-CN" ? "输入技能名称..." : "Add a custom skill..."}
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddLegacySkill();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={handleAddLegacySkill}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {legacySelectedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {legacySelectedSkills.map((skill) => (
                        <Badge key={skill.id} variant="secondary" className="gap-1">
                          {skill.name}
                          <button
                            type="button"
                            onClick={() => handleRemoveLegacySkill(skill.id)}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Budget */}
                <div className="space-y-2">
                  <Label>
                    {language === "zh-TW" ? "預算" : language === "zh-CN" ? "预算" : "Budget"}
                  </Label>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <Select value={currency} onValueChange={setCurrency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((curr) => (
                            <SelectItem key={curr.code} value={curr.code}>
                              {curr.code} ({curr.symbol})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder={language === "zh-TW" ? "最低" : language === "zh-CN" ? "最低" : "Min"}
                        value={budgetMin}
                        onChange={(e) => setBudgetMin(e.target.value)}
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder={language === "zh-TW" ? "最高" : language === "zh-CN" ? "最高" : "Max"}
                        value={budgetMax}
                        onChange={(e) => setBudgetMax(e.target.value)}
                      />
                    </div>
                    <Select value={budgetType} onValueChange={(v) => setBudgetType(v as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">
                          {language === "zh-TW" ? "固定價格" : language === "zh-CN" ? "固定价格" : "Fixed Price"}
                        </SelectItem>
                        <SelectItem value="hourly">
                          {language === "zh-TW" ? "時薪" : language === "zh-CN" ? "时薪" : "Hourly Rate"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Location */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">
                      {language === "zh-TW" ? "地點" : language === "zh-CN" ? "地点" : "Location"}
                    </Label>
                    <Input
                      id="location"
                      placeholder={language === "zh-TW" ? "例如：香港" : language === "zh-CN" ? "例如：香港" : "e.g., Hong Kong"}
                      value={location}
                      onChange={(e) => setJobLocation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      {language === "zh-TW" ? "工作類型" : language === "zh-CN" ? "工作类型" : "Work Type"}
                    </Label>
                    <Select value={locationType} onValueChange={(v) => setLocationType(v as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="remote">
                          {language === "zh-TW" ? "遠端" : language === "zh-CN" ? "远程" : "Remote"}
                        </SelectItem>
                        <SelectItem value="onsite">
                          {language === "zh-TW" ? "現場" : language === "zh-CN" ? "现场" : "On-site"}
                        </SelectItem>
                        <SelectItem value="hybrid">
                          {language === "zh-TW" ? "混合" : language === "zh-CN" ? "混合" : "Hybrid"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Duration */}
                <div className="space-y-2">
                  <Label htmlFor="duration">
                    {language === "zh-TW" ? "預計時長" : language === "zh-CN" ? "预计时长" : "Estimated Duration"}
                  </Label>
                  <Input
                    id="duration"
                    placeholder={language === "zh-TW" ? "例如：2-3個月" : language === "zh-CN" ? "例如：2-3个月" : "e.g., 2-3 months"}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>

                {/* Application Deadline */}
                <div className="space-y-2">
                  <Label htmlFor="deadline">
                    {language === "zh-TW" ? "申請截止日期" : language === "zh-CN" ? "申请截止日期" : "Application Deadline"}
                  </Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <p className="text-xs text-muted-foreground">
                    {language === "zh-TW" 
                      ? "設定截止日期後，系統會在截止前通知已儲存此職位的自由工作者" 
                      : language === "zh-CN" 
                      ? "设定截止日期后，系统会在截止前通知已保存此职位的自由工作者" 
                      : "Freelancers who saved this job will be notified before the deadline"}
                  </p>
                </div>

                {/* Submit */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createJobMutation.isPending}
                  >
                    {createJobMutation.isPending 
                      ? (language === "zh-TW" ? "發布中..." : language === "zh-CN" ? "发布中..." : "Posting...") 
                      : (language === "zh-TW" ? "發布職位" : language === "zh-CN" ? "发布职位" : "Post Job")}
                  </Button>
                  <Link href="/client/dashboard">
                    <Button type="button" variant="outline">
                      {language === "zh-TW" ? "取消" : language === "zh-CN" ? "取消" : "Cancel"}
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
