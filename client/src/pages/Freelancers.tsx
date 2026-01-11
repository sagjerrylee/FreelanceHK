import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import { Search, User, MapPin, DollarSign, ArrowRight, Users, Filter, X, Tags } from "lucide-react";
import { useState, useMemo } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { skillCategories, getSkillSubCategories } from "@shared/skillCategories";

export default function Freelancers() {
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState<string>("");
  const [selectedSkillIds, setSelectedSkillIds] = useState<number[]>([]);
  const [skillFilterOpen, setSkillFilterOpen] = useState(false);
  const { language } = useLanguage();

  // Get all skills for the filter
  const { data: allSkills } = trpc.skills.list.useQuery();

  const { data: freelancers, isLoading } = trpc.freelancer.list.useQuery({
    search,
    availability: availability || undefined,
    skillIds: selectedSkillIds.length > 0 ? selectedSkillIds : undefined,
  });

  // Group skills by category for better organization
  const skillsByCategory = useMemo(() => {
    if (!allSkills) return {};
    const grouped: Record<string, typeof allSkills> = {};
    allSkills.forEach((skill) => {
      const category = skill.category || "Other";
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(skill);
    });
    return grouped;
  }, [allSkills]);

  const handleSkillToggle = (skillId: number) => {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId)
        ? prev.filter((id) => id !== skillId)
        : [...prev, skillId]
    );
  };

  const clearSkillFilters = () => {
    setSelectedSkillIds([]);
  };

  const getSelectedSkillNames = () => {
    if (!allSkills) return [];
    return selectedSkillIds
      .map((id) => allSkills.find((s) => s.id === id)?.name)
      .filter(Boolean);
  };

  const hasActiveFilters = search || availability || selectedSkillIds.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-br from-primary/5 via-transparent to-accent/10 py-12">
        <div className="container">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {language === "zh-TW" ? "尋找優秀自由工作者" : language === "zh-CN" ? "寻找优秀自由工作者" : "Find Talented Freelancers"}
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              {language === "zh-TW" ? "發掘專業人才，為您的項目注入活力。" : language === "zh-CN" ? "发掘专业人才，为您的项目注入活力。" : "Discover skilled professionals ready to bring your projects to life."}
            </p>
            
            {/* Search and Filters */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder={language === "zh-TW" ? "搜尋姓名、技能、地點、簡介..." : language === "zh-CN" ? "搜索姓名、技能、地点、简介..." : "Search name, skills, location, bio..."}
                    className="pl-10 h-12 bg-white"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Select value={availability} onValueChange={setAvailability}>
                  <SelectTrigger className="w-full sm:w-48 h-12 bg-white">
                    <SelectValue placeholder={language === "zh-TW" ? "可用狀態" : language === "zh-CN" ? "可用状态" : "Availability"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{language === "zh-TW" ? "全部" : language === "zh-CN" ? "全部" : "All"}</SelectItem>
                    <SelectItem value="available">{language === "zh-TW" ? "可接案" : language === "zh-CN" ? "可接案" : "Available"}</SelectItem>
                    <SelectItem value="busy">{language === "zh-TW" ? "忙碌中" : language === "zh-CN" ? "忙碌中" : "Busy"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Skills Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <Popover open={skillFilterOpen} onOpenChange={setSkillFilterOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-10 bg-white gap-2">
                      <Tags className="w-4 h-4" />
                      {language === "zh-TW" ? "技能篩選" : language === "zh-CN" ? "技能筛选" : "Filter by Skills"}
                      {selectedSkillIds.length > 0 && (
                        <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                          {selectedSkillIds.length}
                        </Badge>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-0" align="start">
                    <div className="p-3 border-b">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">
                          {language === "zh-TW" ? "選擇技能" : language === "zh-CN" ? "选择技能" : "Select Skills"}
                        </h4>
                        {selectedSkillIds.length > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearSkillFilters}
                            className="h-auto py-1 px-2 text-xs"
                          >
                            {language === "zh-TW" ? "清除全部" : language === "zh-CN" ? "清除全部" : "Clear All"}
                          </Button>
                        )}
                      </div>
                    </div>
                    <ScrollArea className="h-[300px]">
                      <div className="p-3 space-y-4">
                        {Object.entries(skillsByCategory).map(([category, skills]) => (
                          <div key={category}>
                            <h5 className="text-sm font-medium text-muted-foreground mb-2">
                              {category}
                            </h5>
                            <div className="space-y-2">
                              {skills.map((skill) => (
                                <div key={skill.id} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`skill-${skill.id}`}
                                    checked={selectedSkillIds.includes(skill.id)}
                                    onCheckedChange={() => handleSkillToggle(skill.id)}
                                  />
                                  <label
                                    htmlFor={`skill-${skill.id}`}
                                    className="text-sm cursor-pointer flex-1"
                                  >
                                    {skill.name}
                                  </label>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                        {Object.keys(skillsByCategory).length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            {language === "zh-TW" ? "暫無技能可選" : language === "zh-CN" ? "暂无技能可选" : "No skills available"}
                          </p>
                        )}
                      </div>
                    </ScrollArea>
                  </PopoverContent>
                </Popover>

                {/* Selected Skills Tags */}
                {selectedSkillIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {getSelectedSkillNames().map((name, index) => (
                      <Badge
                        key={selectedSkillIds[index]}
                        variant="secondary"
                        className="gap-1 pr-1"
                      >
                        {name}
                        <button
                          onClick={() => handleSkillToggle(selectedSkillIds[index])}
                          className="ml-1 hover:bg-muted rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="border-b bg-muted/30">
          <div className="container py-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">
                {language === "zh-TW" ? "篩選條件：" : language === "zh-CN" ? "筛选条件：" : "Active filters:"}
              </span>
              {search && (
                <Badge variant="outline" className="gap-1">
                  {language === "zh-TW" ? "搜尋" : language === "zh-CN" ? "搜索" : "Search"}: {search}
                  <button onClick={() => setSearch("")} className="ml-1">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {availability && availability !== "all" && (
                <Badge variant="outline" className="gap-1">
                  {language === "zh-TW" ? "狀態" : language === "zh-CN" ? "状态" : "Status"}: {availability}
                  <button onClick={() => setAvailability("")} className="ml-1">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {selectedSkillIds.length > 0 && (
                <Badge variant="outline" className="gap-1">
                  {language === "zh-TW" ? "技能" : language === "zh-CN" ? "技能" : "Skills"}: {selectedSkillIds.length} {language === "zh-TW" ? "項" : language === "zh-CN" ? "项" : "selected"}
                  <button onClick={clearSkillFilters} className="ml-1">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setAvailability("");
                  setSelectedSkillIds([]);
                }}
                className="text-xs h-7"
              >
                {language === "zh-TW" ? "清除全部" : language === "zh-CN" ? "清除全部" : "Clear All"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Freelancers List */}
      <section className="py-12">
        <div className="container">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="border shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <Skeleton className="w-16 h-16 rounded-full" />
                      <div className="flex-1">
                        <Skeleton className="h-5 w-32 mb-2" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3 mb-4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : freelancers && freelancers.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                {freelancers.length} {language === "zh-TW" ? "位自由工作者" : language === "zh-CN" ? "位自由工作者" : `freelancer${freelancers.length !== 1 ? "s" : ""}`} {language === "zh-TW" ? "符合條件" : language === "zh-CN" ? "符合条件" : "found"}
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {freelancers.map(({ profile, user, skills }) => (
                  <Link key={profile.id} href={`/freelancers/${profile.id}`}>
                    <Card className="border shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full group">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {profile.profilePicture ? (
                              <img
                                src={profile.profilePicture}
                                alt={user.name || "Freelancer"}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <User className="w-7 h-7 text-primary" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                              {user.name || "Freelancer"}
                            </h3>
                            <p className="text-sm text-muted-foreground truncate">
                              {profile.title || "Freelancer"}
                            </p>
                            <Badge
                              variant={profile.availability === "available" ? "default" : "secondary"}
                              className="mt-1 text-xs"
                            >
                              {profile.availability === "available" 
                                ? (language === "zh-TW" ? "可接案" : language === "zh-CN" ? "可接案" : "available")
                                : profile.availability === "busy"
                                ? (language === "zh-TW" ? "忙碌中" : language === "zh-CN" ? "忙碌中" : "busy")
                                : (language === "zh-TW" ? "不可用" : language === "zh-CN" ? "不可用" : "unavailable")}
                            </Badge>
                          </div>
                        </div>

                        {profile.introduction && (
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {profile.introduction}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4">
                          {profile.hourlyRate && (
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              ${profile.hourlyRate}/hr
                            </span>
                          )}
                          {profile.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {profile.location}
                            </span>
                          )}
                        </div>

                        {skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {skills.slice(0, 4).map(({ skill }) => (
                              <Badge 
                                key={skill.id} 
                                variant={selectedSkillIds.includes(skill.id) ? "default" : "outline"} 
                                className="text-xs"
                              >
                                {skill.name}
                              </Badge>
                            ))}
                            {skills.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{skills.length - 4} more
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="mt-4 pt-4 border-t border-border">
                          <Button variant="ghost" size="sm" className="w-full gap-1 group-hover:text-primary">
                            {language === "zh-TW" ? "查看檔案" : language === "zh-CN" ? "查看档案" : "View Profile"}
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-16 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {language === "zh-TW" ? "找不到自由工作者" : language === "zh-CN" ? "找不到自由工作者" : "No freelancers found"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {hasActiveFilters
                    ? (language === "zh-TW" ? "嘗試調整篩選條件" : language === "zh-CN" ? "尝试调整筛选条件" : "Try adjusting your filters")
                    : (language === "zh-TW" ? "目前還沒有自由工作者註冊" : language === "zh-CN" ? "目前还没有自由工作者注册" : "There are no freelancers registered yet.")}
                </p>
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setAvailability("");
                      setSelectedSkillIds([]);
                    }}
                  >
                    {language === "zh-TW" ? "清除篩選" : language === "zh-CN" ? "清除筛选" : "Clear Filters"}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
