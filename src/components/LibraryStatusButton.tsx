import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLibraryEntry, useUpsertLibraryEntry, useRemoveFromLibrary, WatchStatus } from "@/hooks/useLibrary";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bookmark, BookmarkCheck, ListTodo, Play, CheckCircle, Pause, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LibraryStatusButtonProps {
  movieId: number;
}

const statusIcons: Record<WatchStatus, React.ReactNode> = {
  plan_to_watch: <ListTodo className="w-4 h-4" />,
  watching: <Play className="w-4 h-4" />,
  watched: <CheckCircle className="w-4 h-4" />,
  paused: <Pause className="w-4 h-4" />,
  dropped: <Trash2 className="w-4 h-4" />,
};

export const LibraryStatusButton = ({ movieId }: LibraryStatusButtonProps) => {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: entry } = useLibraryEntry(movieId);
  const upsertEntry = useUpsertLibraryEntry();
  const removeEntry = useRemoveFromLibrary();

  const handleStatusChange = async (status: WatchStatus) => {
    if (!user) {
      toast({
        title: "Error",
        description: t("login_to_track"),
        variant: "destructive",
      });
      return;
    }

    try {
      await upsertEntry.mutateAsync({ movieId, status });
      toast({
        title: "Success",
        description: `Status updated to ${t(status)}`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleRemove = async () => {
    try {
      await removeEntry.mutateAsync(movieId);
      toast({
        title: "Success",
        description: t("remove_from_library"),
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <Button variant="outline" disabled className="gap-2">
        <Bookmark className="w-4 h-4" />
        {t("add_to_library")}
      </Button>
    );
  }

  const statuses: WatchStatus[] = ["plan_to_watch", "watching", "watched", "paused", "dropped"];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={entry ? "secondary" : "outline"}
          className="gap-2 group hover:scale-105 transition-transform duration-200"
        >
          {entry ? (
            <>
              <BookmarkCheck className="w-4 h-4 animate-pulse-glow" />
              <span>{statusIcons[entry.status as WatchStatus]} {t(entry.status)}</span>
            </>
          ) : (
            <>
              <Bookmark className="w-4 h-4 group-hover:fill-current transition-all" />
              {t("add_to_library")}
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 animate-slide-in-right">
        {statuses.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => handleStatusChange(status)}
            className="cursor-pointer gap-2"
          >
            <span className="text-lg">{statusIcons[status]}</span>
            <span className="flex-1">{t(status)}</span>
            {entry?.status === status && <CheckCircle className="w-4 h-4 text-primary" />}
          </DropdownMenuItem>
        ))}
        {entry && (
          <>
            <DropdownMenuItem className="h-px bg-border" disabled />
            <DropdownMenuItem
              onClick={handleRemove}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              {t("remove_from_library")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
