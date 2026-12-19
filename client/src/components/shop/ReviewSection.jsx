import { useState } from "react";
import { MessageSquare, Star } from "lucide-react";
import { useDispatch } from "react-redux";
import StarRating from "@/components/common/StarRating";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { plural } from "@/lib/format";
import { useAddReviewMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { openAuthDialog } from "@/store/authDialogSlice";

const MAX_LENGTH = 500;

function ReviewForm({ productId }) {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [addReview, { isLoading }] = useAddReviewMutation();

  const submit = async (event) => {
    event.preventDefault();
    if (!user) return dispatch(openAuthDialog());
    if (!rating) return toast({ title: "Please select a star rating", variant: "destructive" });
    if (!message.trim()) return toast({ title: "Please write your review", variant: "destructive" });
    try {
      const { message: confirmation } = await addReview({ productId, reviewMessage: message.trim(), reviewValue: rating }).unwrap();
      setRating(0);
      setMessage("");
      toast({ title: confirmation });
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ht_primary"><MessageSquare size={20} className="text-white" /></div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Write Your Review</h3>
          <p className="text-xs text-gray-600">Share your experience with others</p>
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="mb-2 text-sm font-semibold text-gray-700">Your Rating</p>
          <div className="flex flex-wrap items-center gap-3">
            <StarRating rating={rating} onChange={setRating} />
            <span className="text-sm font-medium text-gray-600">{rating ? `${rating} out of 5` : "Select rating"}</span>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <label htmlFor="review" className="mb-2 block text-sm font-semibold text-gray-700">Your Review</label>
          <Textarea id="review" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={MAX_LENGTH} placeholder="Share your thoughts about this product..." className="min-h-[100px] resize-none" />
          <p className="mt-2 text-xs text-gray-500">{message.length}/{MAX_LENGTH} characters</p>
        </div>
        <Button type="submit" variant="shine" disabled={isLoading} className="h-12 w-full rounded-xl font-semibold">
          {isLoading ? "Submitting..." : user ? "Submit Review" : "Sign In to Review"}
        </Button>
      </div>
    </form>
  );
}

export default function ReviewSection({ productId, reviews }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-gray-900">Customer Reviews</h2>
        {reviews.length > 0 && <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-gray-600">{plural(reviews.length, "Review")}</span>}
      </div>
      {reviews.length ? (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li key={review._id} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md">
              <Avatar><AvatarFallback className="bg-ht_secondary text-sm font-semibold text-white">{review.userName?.[0]?.toUpperCase()}</AvatarFallback></Avatar>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">{review.userName}</h3>
                  <StarRating rating={review.reviewValue} />
                </div>
                <p className="break-words text-sm leading-relaxed text-gray-600">{review.reviewMessage}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-slate-50 px-4 py-12 text-center">
          <Star size={48} className="mx-auto mb-3 text-slate-300" />
          <h3 className="mb-1 text-lg font-bold text-gray-900">No Reviews Yet</h3>
          <p className="text-sm text-gray-600">Be the first to share your experience.</p>
        </div>
      )}
      <ReviewForm productId={productId} />
    </div>
  );
}
