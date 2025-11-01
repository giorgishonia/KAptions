import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useUserReview, useUpsertReview, useDeleteReview } from "@/hooks/useReviews";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReviewFormProps {
  movieId: number;
}

export const ReviewForm = ({ movieId }: ReviewFormProps) => {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: existingReview } = useUserReview(movieId);
  const upsertReview = useUpsertReview();
  const deleteReview = useDeleteReview();

  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isEditing, setIsEditing] = useState(!existingReview);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast({
        title: "Error",
        description: "Please select a rating",
        variant: "destructive",
      });
      return;
    }

    try {
      await upsertReview.mutateAsync({ movieId, rating, comment });
      toast({
        title: "Success",
        description: existingReview ? t("update_review") : t("submit_review"),
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteReview.mutateAsync(movieId);
      toast({
        title: "Success",
        description: "Review deleted",
      });
      setRating(0);
      setComment("");
      setIsEditing(true);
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
      <Card className="animate-fade-in">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">{t("login_to_review")}</p>
        </CardContent>
      </Card>
    );
  }

  if (existingReview && !isEditing) {
    return (
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle className="text-lg">{t("your_rating")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-6 h-6 ${
                  star <= existingReview.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground"
                }`}
              />
            ))}
          </div>
          {existingReview.comment && (
            <p className="text-foreground/90">{existingReview.comment}</p>
          )}
          <div className="flex gap-2">
            <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
              {t("edit")}
            </Button>
            <Button onClick={handleDelete} variant="destructive" size="sm">
              {t("delete")}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-lg">
          {existingReview ? t("update_review") : t("add_review")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("your_rating")}</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-125"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground hover:text-amber-400/50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="comment" className="text-sm font-medium">
              {t("your_comment")}
            </label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this movie..."
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={upsertReview.isPending}>
              {upsertReview.isPending
                ? "Submitting..."
                : existingReview
                ? t("update_review")
                : t("submit_review")}
            </Button>
            {existingReview && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setRating(existingReview.rating);
                  setComment(existingReview.comment || "");
                }}
              >
                {t("cancel")}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
