import { useTranslation } from "react-i18next";
import { useMovieReviews } from "@/hooks/useReviews";
import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import { format } from "date-fns";

interface ReviewsListProps {
  movieId: number;
}

export const ReviewsList = ({ movieId }: ReviewsListProps) => {
  const { t } = useTranslation("common");
  const { data: reviews, isLoading } = useMovieReviews(movieId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="pt-6">
              <div className="h-4 bg-muted rounded w-1/4 mb-4" />
              <div className="h-16 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <Card className="animate-fade-in">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground py-8">{t("no_reviews_yet")}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review, index) => (
        <Card
          key={review.id}
          className="animate-fade-in hover:shadow-lg transition-shadow duration-300"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <CardContent className="pt-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= review.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <time className="text-xs text-muted-foreground">
                {format(new Date(review.created_at), "MMM d, yyyy")}
              </time>
            </div>
            {review.comment && (
              <p className="text-foreground/90 leading-relaxed">{review.comment}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
