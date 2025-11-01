import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLibrary, WatchStatus } from "@/hooks/useLibrary";
import { Header } from "@/components/Header";
import { MovieCard } from "@/components/MovieCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Library as LibraryIcon, ListTodo, Play, CheckCircle, Pause, Trash2 } from "lucide-react";

const Library = () => {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<WatchStatus | "all">("all");
  
  const { data: libraryEntries, isLoading } = useLibrary(
    activeTab === "all" ? undefined : activeTab
  );

  const statusCounts = {
    all: libraryEntries?.length || 0,
    plan_to_watch: libraryEntries?.filter(e => e.status === "plan_to_watch").length || 0,
    watching: libraryEntries?.filter(e => e.status === "watching").length || 0,
    watched: libraryEntries?.filter(e => e.status === "watched").length || 0,
    paused: libraryEntries?.filter(e => e.status === "paused").length || 0,
    dropped: libraryEntries?.filter(e => e.status === "dropped").length || 0,
  };

  if (!user) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4 animate-fade-in">
            <LibraryIcon className="w-16 h-16 mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-bold">{t("my_library")}</h1>
            <p className="text-muted-foreground max-w-md">
              {t("login_to_track")}
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 bg-gradient-hero noise-texture" />
          <div className="container mx-auto px-4 py-16 relative">
            <div className="max-w-3xl animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <LibraryIcon className="w-10 h-10 text-primary animate-float" />
                <h1 className="text-5xl font-bold text-foreground">
                  {t("my_library")}
                </h1>
              </div>
              <p className="text-xl text-muted-foreground">
                Track your movie watching journey
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 py-8">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as WatchStatus | "all")} className="space-y-8">
            <TabsList className="bg-card/50 backdrop-blur-sm p-1 h-auto flex-wrap gap-2 border border-border">
              <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                {t("all")} ({statusCounts.all})
              </TabsTrigger>
              <TabsTrigger value="plan_to_watch" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
                <ListTodo className="w-4 h-4" />
                {t("plan_to_watch")} ({statusCounts.plan_to_watch})
              </TabsTrigger>
              <TabsTrigger value="watching" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
                <Play className="w-4 h-4" />
                {t("watching")} ({statusCounts.watching})
              </TabsTrigger>
              <TabsTrigger value="watched" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
                <CheckCircle className="w-4 h-4" />
                {t("watched")} ({statusCounts.watched})
              </TabsTrigger>
              <TabsTrigger value="paused" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
                <Pause className="w-4 h-4" />
                {t("paused")} ({statusCounts.paused})
              </TabsTrigger>
              <TabsTrigger value="dropped" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
                <Trash2 className="w-4 h-4" />
                {t("dropped")} ({statusCounts.dropped})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-8">
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
                  ))}
                </div>
              ) : libraryEntries && libraryEntries.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 animate-fade-in">
                  {libraryEntries.map((entry, index) => (
                    <div key={entry.id} style={{ animationDelay: `${index * 0.05}s` }}>
                      <MovieCard movie={entry.movie} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 animate-fade-in">
                  <LibraryIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <p className="text-xl text-muted-foreground">
                    No movies in this category yet
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Start browsing and add movies to your library!
                  </p>
                  <Button asChild className="mt-6">
                    <a href="/">Browse Movies</a>
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default Library;
