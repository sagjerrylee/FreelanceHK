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
import { ArrowLeft, User, Plus, X, Camera, Loader2 } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { skillCategories, getSkillSubCategories } from "@shared/skillCategories";
import { jobCategories } from "@shared/jobCategories";
import ImageCropper from "@/components/ImageCropper";

interface SelectedSkill {
  id: string;
  categoryId: string;
  categoryName: string;
  skillId: string;
  skillName: string;
  proficiencyLevel: "beginner" | "intermediate" | "advanced" | "expert";
}

const MAX_SKILLS = 10;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

export default function CreateProfile() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const { language } = useLanguage();

  const { data: existingProfile, isLoading: profileLoading } =
    trpc.freelancer.getMyProfile.useQuery(undefined, { enabled: isAuthenticated });

  const [title, setTitle] = useState("");
  const [introduction, setIntroduction] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setProfileLocation] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  
  // Skill category selection state
  const [selectedSkillCategory, setSelectedSkillCategory] = useState("");
  const [selectedSkillSubCategory, setSelectedSkillSubCategory] = useState("");
  const [skillProficiency, setSkillProficiency] = useState<"beginner" | "intermediate" | "advanced" | "expert">("intermediate");
  const [selectedSkills, setSelectedSkills] = useState<SelectedSkill[]>([]);

  // Legacy skill input for custom skills
  const [skillInput, setSkillInput] = useState("");
  const [legacySelectedSkills, setLegacySelectedSkills] = useState<
    { id: number; name: string; proficiencyLevel: string }[]
  >([]);

  // Preferred job categories
  const [selectedJobCategories, setSelectedJobCategories] = useState<string[]>([]);

  // Profile picture state
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Image cropping state
  const [cropperOpen, setCropperOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  const { data: allSkills } = trpc.skills.list.useQuery();

  // Get skill sub-categories based on selected skill category
  const availableSkillSubCategories = useMemo(() => {
    if (!selectedSkillCategory) return [];
    return getSkillSubCategories(selectedSkillCategory);
  }, [selectedSkillCategory]);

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

  // Get localized job category name
  const getJobCategoryDisplayName = (cat: typeof jobCategories[0]) => {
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
      label: getJobCategoryDisplayName(cat),
      searchTerms: [cat.name, cat.nameZhTW, cat.nameZhCN],
    }));
  }, [language]);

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

  // Proficiency level labels
  const getProficiencyLabel = (level: string) => {
    switch (level) {
      case "beginner":
        return language === "zh-TW" ? "初學者" : language === "zh-CN" ? "初学者" : "Beginner";
      case "intermediate":
        return language === "zh-TW" ? "中級" : language === "zh-CN" ? "中级" : "Intermediate";
      case "advanced":
        return language === "zh-TW" ? "進階" : language === "zh-CN" ? "进阶" : "Advanced";
      case "expert":
        return language === "zh-TW" ? "專家" : language === "zh-CN" ? "专家" : "Expert";
      default:
        return level;
    }
  };

  const getProficiencyBadgeVariant = (level: string) => {
    switch (level) {
      case "expert":
        return "destructive";
      case "advanced":
        return "default";
      case "intermediate":
        return "secondary";
      case "beginner":
        return "outline";
      default:
        return "outline";
    }
  };

  const getSearchPlaceholder = () => {
    return language === "zh-TW" ? "搜尋..." : language === "zh-CN" ? "搜索..." : "Search...";
  };

  const getEmptyText = () => {
    return language === "zh-TW" ? "找不到結果" : language === "zh-CN" ? "找不到结果" : "No results found.";
  };

  // Pre-fill form if editing existing profile
  useEffect(() => {
    if (existingProfile) {
      setTitle(existingProfile.title || "");
      setIntroduction(existingProfile.introduction || "");
      setExperience(existingProfile.experience || "");
      setProfileLocation(existingProfile.location || "");
      setPortfolioUrl(existingProfile.portfolioUrl || "");
      if (existingProfile.profilePicture) {
        setProfilePicturePreview(existingProfile.profilePicture);
      }
      if (existingProfile.skills) {
        setLegacySelectedSkills(
          existingProfile.skills.map((s) => ({
            id: s.skill.id,
            name: s.skill.name,
            proficiencyLevel: s.proficiencyLevel || "intermediate",
          }))
        );
      }
      if (existingProfile.preferredJobCategories) {
        setSelectedJobCategories(existingProfile.preferredJobCategories);
      }
    }
  }, [existingProfile]);

  const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error(language === "zh-TW" ? "請上傳 JPEG、PNG、WebP 或 GIF 格式的圖片" : language === "zh-CN" ? "请上传 JPEG、PNG、WebP 或 GIF 格式的图片" : "Please upload a JPEG, PNG, WebP, or GIF image");
      return;
    }

    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error(language === "zh-TW" ? "圖片大小不能超過 5MB" : language === "zh-CN" ? "图片大小不能超过 5MB" : "Image size must be less than 5MB");
      return;
    }

    // Read file and open cropper
    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setCropperOpen(true);
    };
    reader.onerror = () => {
      toast.error(language === "zh-TW" ? "讀取圖片失敗" : language === "zh-CN" ? "读取图片失败" : "Failed to read image");
    };
    reader.readAsDataURL(file);
    
    // Reset file input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCropComplete = (croppedImageData: string, mimeType: string) => {
    setIsUploadingPicture(true);
    uploadProfilePictureMutation.mutate({
      imageData: croppedImageData,
      mimeType,
    });
    setImageToCrop(null);
  };

  const handleCropperClose = () => {
    setCropperOpen(false);
    setImageToCrop(null);
  };

  const handleRemoveProfilePicture = () => {
    removeProfilePictureMutation.mutate();
  };

  const createSkillMutation = trpc.skills.create.useMutation({
    onSuccess: (skill) => {
      if (!legacySelectedSkills.find((s) => s.id === skill.id)) {
        setLegacySelectedSkills([
          ...legacySelectedSkills,
          { id: skill.id, name: skill.name, proficiencyLevel: "intermediate" },
        ]);
      }
      setSkillInput("");
      utils.skills.list.invalidate();
    },
  });

  const createProfileMutation = trpc.freelancer.createProfile.useMutation({
    onSuccess: () => {
      toast.success(language === "zh-TW" ? "個人檔案建立成功！" : language === "zh-CN" ? "个人档案创建成功！" : "Profile created successfully!");
      utils.freelancer.getMyProfile.invalidate();
      setLocation("/freelancer/dashboard");
    },
    onError: (error) => {
      if (error.message.includes("already exists")) {
        // Update instead
        updateProfileMutation.mutate({
          title,
          introduction,
          experience,
          location: location || undefined,
          portfolioUrl: portfolioUrl || undefined,
          skills: legacySelectedSkills.map((s) => ({
            skillId: s.id,
            proficiencyLevel: s.proficiencyLevel as any,
          })),
        });
      } else {
        toast.error(error.message);
      }
    },
  });

  const updateProfileMutation = trpc.freelancer.updateProfile.useMutation({
    onSuccess: () => {
      toast.success(language === "zh-TW" ? "個人檔案更新成功！" : language === "zh-CN" ? "个人档案更新成功！" : "Profile updated successfully!");
      utils.freelancer.getMyProfile.invalidate();
      setLocation("/freelancer/dashboard");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const uploadProfilePictureMutation = trpc.freelancer.uploadProfilePicture.useMutation({
    onSuccess: (data) => {
      setProfilePicturePreview(data.url);
      toast.success(language === "zh-TW" ? "頭像上傳成功！" : language === "zh-CN" ? "头像上传成功！" : "Profile picture uploaded successfully!");
      utils.freelancer.getMyProfile.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
    onSettled: () => {
      setIsUploadingPicture(false);
    },
  });

  const removeProfilePictureMutation = trpc.freelancer.removeProfilePicture.useMutation({
    onSuccess: () => {
      setProfilePicturePreview(null);
      toast.success(language === "zh-TW" ? "頭像已移除" : language === "zh-CN" ? "头像已移除" : "Profile picture removed");
      utils.freelancer.getMyProfile.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSkillCategoryChange = (value: string) => {
    setSelectedSkillCategory(value);
    setSelectedSkillSubCategory("");
  };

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
      proficiencyLevel: skillProficiency,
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
        setLegacySelectedSkills([
          ...legacySelectedSkills,
          { id: existingSkill.id, name: existingSkill.name, proficiencyLevel: "intermediate" },
        ]);
      }
      setSkillInput("");
    } else {
      createSkillMutation.mutate({ name: skillInput });
    }
  };

  const handleRemoveLegacySkill = (skillId: number) => {
    setLegacySelectedSkills(legacySelectedSkills.filter((s) => s.id !== skillId));
  };

  const handleUpdateProficiency = (skillId: number, level: string) => {
    setLegacySelectedSkills(
      legacySelectedSkills.map((s) => (s.id === skillId ? { ...s, proficiencyLevel: level } : s))
    );
  };

  const handleToggleJobCategory = (categoryId: string) => {
    if (selectedJobCategories.includes(categoryId)) {
      setSelectedJobCategories(selectedJobCategories.filter((id) => id !== categoryId));
    } else {
      setSelectedJobCategories([...selectedJobCategories, categoryId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const profileData = {
      title,
      introduction,
      experience,
      location: location || undefined,
      portfolioUrl: portfolioUrl || undefined,
      skills: legacySelectedSkills.map((s) => ({
        skillId: s.id,
        proficiencyLevel: s.proficiencyLevel as any,
      })),
      preferredJobCategories: selectedJobCategories.length > 0 ? selectedJobCategories : undefined,
    };

    if (existingProfile) {
      updateProfileMutation.mutate(profileData);
    } else {
      createProfileMutation.mutate(profileData);
    }
  };

  if (loading || profileLoading) {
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
          <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {language === "zh-TW" ? "需要登入" : language === "zh-CN" ? "需要登录" : "Sign In Required"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "zh-TW" ? "請登入以建立您的個人檔案。" : language === "zh-CN" ? "请登录以创建您的个人档案。" : "Please sign in to create your profile."}
          </p>
          <a href={getLoginUrl()}>
            <Button>{language === "zh-TW" ? "登入" : language === "zh-CN" ? "登录" : "Sign In"}</Button>
          </a>
        </div>
      </div>
    );
  }

  const isEditing = !!existingProfile;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          <Link href={isEditing ? "/freelancer/dashboard" : "/select-role"}>
            <Button variant="ghost" className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              {language === "zh-TW" ? "返回" : language === "zh-CN" ? "返回" : "Back"}
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {isEditing 
                  ? (language === "zh-TW" ? "編輯個人檔案" : language === "zh-CN" ? "编辑个人档案" : "Edit Your Profile")
                  : (language === "zh-TW" ? "建立您的自由工作者檔案" : language === "zh-CN" ? "创建您的自由职业者档案" : "Create Your Freelancer Profile")}
              </CardTitle>
              <CardDescription>
                {language === "zh-TW" 
                  ? "填寫您的詳細資料以開始接案" 
                  : language === "zh-CN" 
                  ? "填写您的详细资料以开始接案" 
                  : "Fill in your details to start finding work"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Profile Picture */}
                <div className="space-y-2">
                  <Label>
                    {language === "zh-TW" ? "個人頭像" : language === "zh-CN" ? "个人头像" : "Profile Picture"}
                  </Label>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-dashed border-muted-foreground/30">
                        {profilePicturePreview ? (
                          <img
                            src={profilePicturePreview}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-10 h-10 text-muted-foreground" />
                        )}
                        {isUploadingPicture && (
                          <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-full">
                            <Loader2 className="w-6 h-6 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleProfilePictureChange}
                        className="hidden"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingPicture}
                        className="gap-2"
                      >
                        <Camera className="w-4 h-4" />
                        {profilePicturePreview
                          ? (language === "zh-TW" ? "更換圖片" : language === "zh-CN" ? "更换图片" : "Change Photo")
                          : (language === "zh-TW" ? "上傳圖片" : language === "zh-CN" ? "上传图片" : "Upload Photo")}
                      </Button>
                      {profilePicturePreview && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleRemoveProfilePicture}
                          disabled={removeProfilePictureMutation.isPending}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="w-4 h-4 mr-1" />
                          {language === "zh-TW" ? "移除" : language === "zh-CN" ? "移除" : "Remove"}
                        </Button>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {language === "zh-TW" ? "JPEG, PNG, WebP 或 GIF，最大 5MB" : language === "zh-CN" ? "JPEG, PNG, WebP 或 GIF，最大 5MB" : "JPEG, PNG, WebP or GIF, max 5MB"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">
                    {language === "zh-TW" ? "專業頭銜 *" : language === "zh-CN" ? "专业头衔 *" : "Professional Title *"}
                  </Label>
                  <Input
                    id="title"
                    placeholder={language === "zh-TW" ? "例如：資深網頁開發者" : language === "zh-CN" ? "例如：资深网页开发者" : "e.g., Senior Web Developer"}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Introduction */}
                <div className="space-y-2">
                  <Label htmlFor="introduction">
                    {language === "zh-TW" ? "自我介紹 *" : language === "zh-CN" ? "自我介绍 *" : "Introduction *"}
                  </Label>
                  <Textarea
                    id="introduction"
                    placeholder={language === "zh-TW" 
                      ? "介紹您自己、您的背景和專業領域..." 
                      : language === "zh-CN" 
                      ? "介绍您自己、您的背景和专业领域..." 
                      : "Tell us about yourself, your background, and areas of expertise..."}
                    value={introduction}
                    onChange={(e) => setIntroduction(e.target.value)}
                    rows={4}
                    required
                  />
                </div>

                {/* Experience */}
                <div className="space-y-2">
                  <Label htmlFor="experience">
                    {language === "zh-TW" ? "工作經驗" : language === "zh-CN" ? "工作经验" : "Experience"}
                  </Label>
                  <Textarea
                    id="experience"
                    placeholder={language === "zh-TW" 
                      ? "描述您的相關工作經驗..." 
                      : language === "zh-CN" 
                      ? "描述您的相关工作经验..." 
                      : "Describe your relevant work experience..."}
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Location & Portfolio */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">
                      {language === "zh-TW" ? "地點" : language === "zh-CN" ? "地点" : "Location"}
                    </Label>
                    <Input
                      id="location"
                      placeholder={language === "zh-TW" ? "例如：香港" : language === "zh-CN" ? "例如：香港" : "e.g., Hong Kong"}
                      value={location}
                      onChange={(e) => setProfileLocation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="portfolioUrl">
                      {language === "zh-TW" ? "作品集網址" : language === "zh-CN" ? "作品集网址" : "Portfolio URL"}
                    </Label>
                    <Input
                      id="portfolioUrl"
                      type="url"
                      placeholder="https://..."
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                    />
                  </div>
                </div>

                {/* Skills from Categories */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>
                      {language === "zh-TW" ? "您的技能（從類別選擇）" : language === "zh-CN" ? "您的技能（从类别选择）" : "Your Skills (Select from Categories)"}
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
                      <Select value={skillProficiency} onValueChange={(v) => setSkillProficiency(v as any)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">{getProficiencyLabel("beginner")}</SelectItem>
                          <SelectItem value="intermediate">{getProficiencyLabel("intermediate")}</SelectItem>
                          <SelectItem value="advanced">{getProficiencyLabel("advanced")}</SelectItem>
                          <SelectItem value="expert">{getProficiencyLabel("expert")}</SelectItem>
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
                            <Badge variant={getProficiencyBadgeVariant(skill.proficiencyLevel) as any} className="text-xs px-1.5 py-0">
                              {getProficiencyLabel(skill.proficiencyLevel)}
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

                {/* Preferred Job Categories */}
                <div className="space-y-4">
                  <Label>
                    {language === "zh-TW" ? "偏好的工作類別" : language === "zh-CN" ? "偏好的工作类别" : "Preferred Job Categories"}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {language === "zh-TW" 
                      ? "選擇您有興趣接案的工作類別（可多選）" 
                      : language === "zh-CN" 
                      ? "选择您有兴趣接案的工作类别（可多选）" 
                      : "Select the job categories you're interested in (multiple selection allowed)"}
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {jobCategories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handleToggleJobCategory(category.id)}
                        className={`p-3 rounded-lg border text-left transition-colors ${
                          selectedJobCategories.includes(category.id)
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:border-primary/50 hover:bg-muted"
                        }`}
                      >
                        <span className="text-sm font-medium">{getJobCategoryDisplayName(category)}</span>
                      </button>
                    ))}
                  </div>
                  {selectedJobCategories.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      {language === "zh-TW" 
                        ? `已選擇 ${selectedJobCategories.length} 個類別` 
                        : language === "zh-CN" 
                        ? `已选择 ${selectedJobCategories.length} 个类别` 
                        : `${selectedJobCategories.length} categories selected`}
                    </p>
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
                    <div className="space-y-2 mt-3">
                      {legacySelectedSkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center justify-between p-2 rounded-lg border bg-muted/50"
                        >
                          <span className="font-medium">{skill.name}</span>
                          <div className="flex items-center gap-2">
                            <Select
                              value={skill.proficiencyLevel}
                              onValueChange={(v) => handleUpdateProficiency(skill.id, v)}
                            >
                              <SelectTrigger className="w-32 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="beginner">{getProficiencyLabel("beginner")}</SelectItem>
                                <SelectItem value="intermediate">{getProficiencyLabel("intermediate")}</SelectItem>
                                <SelectItem value="advanced">{getProficiencyLabel("advanced")}</SelectItem>
                                <SelectItem value="expert">{getProficiencyLabel("expert")}</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveLegacySkill(skill.id)}
                              className="h-8 w-8 p-0 hover:text-destructive"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>

                {/* Submit */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createProfileMutation.isPending || updateProfileMutation.isPending}
                  >
                    {createProfileMutation.isPending || updateProfileMutation.isPending
                      ? (language === "zh-TW" ? "儲存中..." : language === "zh-CN" ? "保存中..." : "Saving...")
                      : isEditing
                      ? (language === "zh-TW" ? "更新檔案" : language === "zh-CN" ? "更新档案" : "Update Profile")
                      : (language === "zh-TW" ? "建立檔案" : language === "zh-CN" ? "创建档案" : "Create Profile")}
                  </Button>
                  <Link href={isEditing ? "/freelancer/dashboard" : "/select-role"}>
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

      {/* Image Cropper Dialog */}
      {imageToCrop && (
        <ImageCropper
          imageSrc={imageToCrop}
          open={cropperOpen}
          onClose={handleCropperClose}
          onCropComplete={handleCropComplete}
          aspectRatio={1}
          circularCrop={true}
          title={language === "zh-TW" ? "裁剪圖片" : language === "zh-CN" ? "裁剪图片" : "Crop Image"}
          cropButtonText={language === "zh-TW" ? "套用" : language === "zh-CN" ? "应用" : "Apply"}
          cancelButtonText={language === "zh-TW" ? "取消" : language === "zh-CN" ? "取消" : "Cancel"}
        />
      )}
    </div>
  );
}
