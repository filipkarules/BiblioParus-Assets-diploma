import { useState } from "react";
import { Link, useSearch } from "wouter";
import { useListMaterials, useListSubjects } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Star, Eye, MessageSquare, BookOpen, ChevronRight, Filter, Compass } from "lucide-react";
import { motion } from "framer-motion";

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  easy: { label: "Easy", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  medium: { label: "Medium", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  hard: { label: "Hard", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

export default function MaterialsPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const initialSubject = params.get("subjectId") ?? "";

  const [search, setSearch] = useState("");
  const [subjectId, setSubjectId] = useState(initialSubject);
  const [difficulty, setDifficulty] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useListMaterials({
    page,
    limit: 20,
    ...(search ? { search } : {}),
    ...(subjectId ? { subjectId: parseInt(subjectId) } : {}),
    ...(difficulty !== "all" ? { difficulty: difficulty as "easy" | "medium" | "hard" } : {}),
    ...(sortBy !== "newest" ? { sortBy } : {}),
  });

  const { data: subjects } = useListSubjects();

  const materials = data?.data ?? [];
  const total = data?.total ?? 0;

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    setPage(1);
  }

  function handleSubjectChange(val: string) {
    setSubjectId(val === "all" ? "" : val);
    setPage(1);
  }

  function handleDifficultyChange(val: string) {
    setDifficulty(val);
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="border-b border-border/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Compass className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Library</h1>
          </div>
          <p className="text-muted-foreground ml-14">
            {total} questions across all subjects — find, study, and discuss
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search questions..."
              value={search}
              onChange={handleSearchChange}
              className="pl-9 bg-white dark:bg-slate-900"
            />
          </div>
          <Select value={subjectId || "all"} onValueChange={handleSubjectChange}>
            <SelectTrigger className="w-full sm:w-48 bg-white dark:bg-slate-900">
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects?.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={difficulty} onValueChange={handleDifficultyChange}>
            <SelectTrigger className="w-full sm:w-40 bg-white dark:bg-slate-900">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-40 bg-white dark:bg-slate-900">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="popular">Most Viewed</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-xl border border-border/60 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="hidden sm:grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border/40 bg-slate-50/80 dark:bg-slate-800/50">
            <span>#</span>
            <span>Question</span>
            <span className="text-center">Subject</span>
            <span className="text-center">Difficulty</span>
            <span className="text-center flex items-center gap-1 justify-center"><Eye className="w-3 h-3" /></span>
            <span className="text-center flex items-center gap-1 justify-center"><Star className="w-3 h-3" /></span>
          </div>

          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="px-4 py-4 border-b border-border/30 flex gap-4 items-center">
                <Skeleton className="w-8 h-4" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="w-16 h-5 rounded-full" />
                <Skeleton className="w-16 h-5 rounded-full" />
              </div>
            ))
          ) : materials.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <BookOpen className="w-12 h-12 mb-4 opacity-30" />
              <p className="font-medium">No questions found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            materials.map((m, idx) => {
              const diff = DIFFICULTY_LABELS[m.difficulty ?? "medium"];
              const rating = m.averageRating != null ? Number(m.averageRating).toFixed(1) : "—";
              const rowNum = (page - 1) * 20 + idx + 1;
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <Link href={`/materials/${m.id}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto_auto_auto] gap-2 sm:gap-4 px-4 py-4 border-b border-border/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer group transition-colors">
                      <span className="hidden sm:block text-sm font-mono text-muted-foreground w-8 self-center">{rowNum}</span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">
                            {m.title}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                        </div>
                        {m.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{m.description}</p>
                        )}
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {(m.tags ?? []).slice(0, 4).map((tag) => (
                            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-muted-foreground">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex sm:justify-center items-center gap-2">
                        <span className="text-[11px] text-muted-foreground sm:hidden">Subject:</span>
                        <span className="text-xs text-muted-foreground line-clamp-1 max-w-[120px] sm:max-w-[100px] text-center">
                          {(m as any).subject?.name ?? "—"}
                        </span>
                      </div>

                      <div className="flex sm:justify-center items-center gap-2">
                        <span className="text-[11px] text-muted-foreground sm:hidden">Difficulty:</span>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${diff.color}`}>
                          {diff.label}
                        </span>
                      </div>

                      <div className="hidden sm:flex justify-center items-center gap-1 text-xs text-muted-foreground">
                        <Eye className="w-3 h-3" />
                        <span>{m.viewCount ?? 0}</span>
                      </div>

                      <div className="hidden sm:flex justify-center items-center gap-1 text-xs text-amber-500">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{rating}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>

        {total > 20 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page * 20 >= total}>
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
