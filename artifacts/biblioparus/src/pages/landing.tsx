import { useGetDashboardStats, useGetTrendingMaterials, useGetRecentMaterials, useGetSubjectStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Users, Compass, Anchor, ChevronRight, Star, TrendingUp, Clock, BookMarked } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";
import { format } from "date-fns";

const FADE_IN = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const STAGGER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Landing() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: trending, isLoading: trendingLoading } = useGetTrendingMaterials({ limit: 4 });
  const { data: recent, isLoading: recentLoading } = useGetRecentMaterials({ limit: 4 });
  const { data: subjectStats, isLoading: subjectsLoading } = useGetSubjectStats();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background pt-24 pb-32">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgODAwIDIwMCI+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjM2I4MmY2MiIgc3Ryb2tlLXdpZHRoPSIyIiBkPSJNMCAxMDBDMjAwIDEwMCAyMDAgMCA0MDAgMEM2MDAgMCA2MDAgMTAwIDgwMCAxMDAiLz48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMzYjgyZjYyIiBzdHJva2Utd2lkdGg9IjIiIGQ9Ik0wIDE1MEMyMDAgMTUwIDIwMCA1MCA0MDAgNTBDNjAwIDUwIDYwMCAxNTAgODAwIDE1MCIvPjwvc3ZnPg==')] bg-repeat opacity-[0.03] dark:opacity-[0.05]" />
        
        <div className="absolute top-0 w-full h-[500px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
        
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={FADE_IN}
            className="max-w-3xl mx-auto"
          >
            <Badge variant="outline" className="mb-6 border-primary/20 bg-primary/5 text-primary hover:bg-primary/10">
              <Compass className="w-4 h-4 mr-2" />
              Navigate your academic journey
            </Badge>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-foreground">
              Your Digital <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Sea Library</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
              Drop anchor at BiblioParus, where university students and professors share, discuss, and discover the best exam preparation materials. Chart your course to academic success.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-primary/25 transition-all">
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/materials">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 py-6 rounded-full bg-background/50 backdrop-blur-sm border-border hover:bg-muted">
                  Explore Materials
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          {statsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
            </div>
          ) : stats ? (
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={STAGGER}
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
            >
              <motion.div variants={FADE_IN} className="flex flex-col items-center justify-center p-6 bg-card rounded-2xl border border-border shadow-sm">
                <BookOpen className="w-8 h-8 text-primary mb-3" />
                <span className="text-3xl font-bold">{stats.totalMaterials}</span>
                <span className="text-sm text-muted-foreground">Materials</span>
              </motion.div>
              <motion.div variants={FADE_IN} className="flex flex-col items-center justify-center p-6 bg-card rounded-2xl border border-border shadow-sm">
                <Users className="w-8 h-8 text-secondary mb-3" />
                <span className="text-3xl font-bold">{stats.totalUsers}</span>
                <span className="text-sm text-muted-foreground">Active Users</span>
              </motion.div>
              <motion.div variants={FADE_IN} className="flex flex-col items-center justify-center p-6 bg-card rounded-2xl border border-border shadow-sm">
                <Anchor className="w-8 h-8 text-primary mb-3" />
                <span className="text-3xl font-bold">{stats.totalSubjects}</span>
                <span className="text-sm text-muted-foreground">Subjects</span>
              </motion.div>
              <motion.div variants={FADE_IN} className="flex flex-col items-center justify-center p-6 bg-card rounded-2xl border border-border shadow-sm">
                <Star className="w-8 h-8 text-secondary mb-3" />
                <span className="text-3xl font-bold">{stats.avgRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">Avg. Rating</span>
              </motion.div>
            </motion.div>
          ) : null}
        </div>
      </section>

      {/* Trending & Recent Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            
            {/* Trending Materials */}
            <div>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  Trending Charts
                </h2>
                <Link href="/materials?sortBy=popular">
                  <Button variant="ghost" size="sm" className="text-primary">
                    View all <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              <div className="space-y-4">
                {trendingLoading ? (
                  [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)
                ) : trending?.data?.map((material, idx) => (
                  <motion.div 
                    key={material.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Link href={`/materials/${material.id}`}>
                      <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group">
                        <CardContent className="p-4 flex gap-4">
                          <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                            <BookOpen className="w-8 h-8 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">{material.title}</h3>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                              <span className="truncate">{material.subject?.name}</span>
                              <span className="flex items-center gap-1">
                                <Star className="w-3 h-3 fill-secondary text-secondary" />
                                {material.averageRating?.toFixed(1) || "New"}
                              </span>
                            </div>
                            <div className="mt-2 flex gap-2">
                              <Badge variant="secondary" className="text-xs font-normal">{material.difficulty}</Badge>
                              {material.tags?.slice(0, 2).map(tag => (
                                <Badge key={tag} variant="outline" className="text-xs font-normal">{tag}</Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Recent Uploads */}
            <div>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Clock className="w-6 h-6 text-secondary" />
                  Freshly Docked
                </h2>
                <Link href="/materials?sortBy=newest">
                  <Button variant="ghost" size="sm" className="text-primary">
                    View all <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              <div className="space-y-4">
                {recentLoading ? (
                  [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)
                ) : recent?.data?.map((material, idx) => (
                  <motion.div 
                    key={material.id}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Link href={`/materials/${material.id}`}>
                      <Card className="hover:border-secondary/50 hover:shadow-md transition-all cursor-pointer group">
                        <CardContent className="p-4 flex gap-4">
                          <div className="h-16 w-16 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0 group-hover:bg-secondary/20 transition-colors">
                            <BookMarked className="w-8 h-8 text-secondary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg truncate group-hover:text-secondary transition-colors">{material.title}</h3>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                              <span>By {material.author?.name}</span>
                              <span>•</span>
                              <span>{format(new Date(material.createdAt), 'MMM d, yyyy')}</span>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground line-clamp-1">
                              {material.description || "No description provided."}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Chart Section */}
      {!subjectsLoading && subjectStats && subjectStats.length > 0 && (
        <section className="py-20 bg-card border-t border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold mb-4">Navigating by Subject</h2>
                <p className="text-muted-foreground">Discover where our knowledge waters run deepest.</p>
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectStats.slice(0, 8)} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="subjectName" 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }} 
                      axisLine={false} 
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }} 
                      axisLine={false} 
                      tickLine={false}
                    />
                    <RechartsTooltip 
                      cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {subjectStats.slice(0, 8).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
