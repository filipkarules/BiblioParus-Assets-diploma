import { useState } from "react";
import { Link } from "wouter";
import { useListSubjects } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, BookOpen, Layers, ChevronRight, Anchor } from "lucide-react";
import { motion } from "framer-motion";

const SUBJECT_ICONS = ["⚓", "🧭", "🗺️", "⛵", "🔭", "🌊", "📡", "🧿", "🌐", "🪸"];

export default function SubjectsPage() {
  const [search, setSearch] = useState("");
  const { data: subjects, isLoading } = useListSubjects(search ? { search } : {});

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="border-b border-border/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Layers className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
          </div>
          <p className="text-muted-foreground ml-14">
            Navigate the sea of knowledge — {subjects?.length ?? 0} subjects available
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white dark:bg-slate-900"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-xl" />
            ))}
          </div>
        ) : subjects?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Anchor className="w-12 h-12 mb-4 opacity-30" />
            <p className="font-medium">No subjects found</p>
            <p className="text-sm mt-1">Try a different search term</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects?.map((subject, idx) => (
              <motion.div
                key={subject.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
              >
                <Link href={`/materials?subjectId=${subject.id}`}>
                  <div className="group relative h-full rounded-xl border border-border/60 bg-white dark:bg-slate-900 p-6 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-primary/5 -mr-10 -mt-10 group-hover:bg-primary/10 transition-colors" />

                    <div className="flex items-start justify-between mb-4">
                      <div className="text-3xl select-none">
                        {SUBJECT_ICONS[idx % SUBJECT_ICONS.length]}
                      </div>
                      <span className="text-xs font-mono text-muted-foreground bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                        {subject.code}
                      </span>
                    </div>

                    <h3 className="font-semibold text-base mb-1.5 group-hover:text-primary transition-colors leading-snug">
                      {subject.name}
                    </h3>

                    {subject.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                        {subject.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/40">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{subject.materialsCount ?? 0} question{subject.materialsCount !== 1 ? "s" : ""}</span>
                      </div>
                      <div className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium">
                        Browse
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
