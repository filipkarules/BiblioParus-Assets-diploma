import { useAuth } from "@/hooks/use-auth";
import { useGetDashboardStats, useGetRecentMaterials, useListBookmarks } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Bookmark, Clock, Compass, Plus, Settings } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { MaterialCard } from "@/components/material-card";
import { Skeleton } from "@/components/ui/skeleton";

export function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: bookmarksData, isLoading: bookmarksLoading } = useListBookmarks();
  const { data: recent, isLoading: recentLoading } = useGetRecentMaterials({ limit: 4 });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome aboard, {user?.name}</h1>
          <p className="text-muted-foreground mt-1">Here's your personal academic navigation center.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/materials/new">
            <Button className="gap-2 shadow-sm">
              <Plus className="w-4 h-4" />
              New Material
            </Button>
          </Link>
          <Link href="/profile/settings">
            <Button variant="outline" size="icon">
              <Settings className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="bg-primary/5 border-primary/20 shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-primary/10 p-4 rounded-full text-primary">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">Your Materials</p>
              <h3 className="text-2xl font-bold">{user?.materialsCount || 0}</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-secondary/10 p-4 rounded-full text-secondary">
              <Bookmark className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">Saved Items</p>
              <h3 className="text-2xl font-bold">{bookmarksData?.length || 0}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-accent/10 p-4 rounded-full text-accent">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">Platform Materials</p>
              <h3 className="text-2xl font-bold">{statsLoading ? "..." : stats?.totalMaterials || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Platform Activity */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Recent Platform Uploads
              </h2>
              <Link href="/materials">
                <Button variant="ghost" size="sm">View all</Button>
              </Link>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {recentLoading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)
              ) : recent?.data?.length ? (
                recent.data.map(material => (
                  <MaterialCard key={material.id} material={material} />
                ))
              ) : (
                <div className="col-span-2 p-8 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
                  No recent materials found.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          {/* Bookmarks */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-secondary" />
                Your Bookmarks
              </h2>
              <Link href="/bookmarks">
                <Button variant="ghost" size="sm">View all</Button>
              </Link>
            </div>
            
            <div className="space-y-4">
              {bookmarksLoading ? (
                [1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
              ) : bookmarksData?.length ? (
                bookmarksData.slice(0, 4).map(material => (
                  <Link key={material.id} href={`/materials/${material.id}`}>
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-sm">
                      <CardContent className="p-4">
                        <h4 className="font-medium line-clamp-1">{material.title}</h4>
                        <div className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                          <span className="truncate">{material.subject?.name}</span>
                          <span>•</span>
                          <span>{material.difficulty}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              ) : (
                <div className="p-6 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed text-sm">
                  No bookmarks yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
