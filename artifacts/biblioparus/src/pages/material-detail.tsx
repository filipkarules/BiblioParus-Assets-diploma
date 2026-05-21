import { useState } from "react";
import { useParams, Link } from "wouter";
import {
  useGetMaterial,
  useListComments,
  useCreateComment,
  useAddBookmark,
  useRemoveBookmark,
  useRateMaterial,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ArrowLeft, Bookmark, BookmarkCheck, Star, Eye, MessageSquare,
  User, Clock, ChevronRight, Send, Reply,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru as dateFnsRu } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";

function StarRating({ value, onRate }: { value: number | null; onRate: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => onRate(star)} onMouseEnter={() => setHovered(star)} onMouseLeave={() => setHovered(0)} className="transition-transform hover:scale-110">
          <Star className={`w-5 h-5 transition-colors ${star <= (hovered || value || 0) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
        </button>
      ))}
    </div>
  );
}

function CommentItem({ comment, materialId, depth = 0 }: { comment: any; materialId: number; depth?: number }) {
  const { isAuthenticated } = useAuth();
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();
  const createComment = useCreateComment();

  async function handleReply() {
    if (!replyText.trim()) return;
    try {
      await createComment.mutateAsync({ materialId, data: { content: replyText, parentId: comment.id } });
      setReplyText("");
      setShowReply(false);
      queryClient.invalidateQueries({ queryKey: ["/api/materials", materialId, "comments"] });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={depth > 0 ? "ml-6 border-l-2 border-border/40 pl-4" : ""}>
      <div className="flex gap-3 py-4">
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarFallback className="text-xs bg-primary/10 text-primary">
            {comment.author?.name?.substring(0, 2).toUpperCase() ?? "?"}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold">{comment.author?.name ?? "Unknown"}</span>
            {comment.author?.role === "teacher" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-medium">{t("common.teacher")}</span>
            )}
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: lang === "ru" ? dateFnsRu : undefined })}
            </span>
          </div>
          <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
          {isAuthenticated && depth === 0 && (
            <button onClick={() => setShowReply(!showReply)} className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
              <Reply className="w-3 h-3" />{t("detail.reply")}
            </button>
          )}
          <AnimatePresence>
            {showReply && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 space-y-2">
                <Textarea placeholder={t("detail.replyPlaceholder")} value={replyText} onChange={(e) => setReplyText(e.target.value)} className="text-sm min-h-[70px] resize-none" />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleReply} disabled={createComment.isPending || !replyText.trim()}>
                    <Send className="w-3 h-3 mr-1.5" />{t("detail.reply")}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowReply(false)}>{t("detail.cancel")}</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {comment.replies?.map((reply: any) => (
        <CommentItem key={reply.id} comment={reply} materialId={materialId} depth={depth + 1} />
      ))}
    </motion.div>
  );
}

const DIFFICULTY_LABELS: Record<string, { color: string }> = {
  easy: { color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  medium: { color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  hard: { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

export default function MaterialDetail() {
  const { id } = useParams<{ id: string }>();
  const materialId = parseInt(id ?? "", 10);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { t } = useI18n();
  const queryClient = useQueryClient();

  const { data: material, isLoading } = useGetMaterial(materialId);
  const { data: comments = [], isLoading: commentsLoading } = useListComments(materialId);

  const createComment = useCreateComment();
  const addBookmark = useAddBookmark();
  const removeBookmark = useRemoveBookmark();
  const rateMaterial = useRateMaterial();

  const [commentText, setCommentText] = useState("");
  const [userRating, setUserRating] = useState<number | null>(null);

  async function handleComment() {
    if (!commentText.trim()) return;
    try {
      await createComment.mutateAsync({ materialId, data: { content: commentText } });
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["/api/materials", materialId, "comments"] });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  }

  async function handleBookmark() {
    if (!material) return;
    try {
      if ((material as any).isBookmarked) {
        await removeBookmark.mutateAsync({ materialId });
      } else {
        await addBookmark.mutateAsync({ data: { materialId } });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/materials", materialId] });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  }

  async function handleRate(value: number) {
    try {
      await rateMaterial.mutateAsync({ materialId, data: { value } });
      setUserRating(value);
      queryClient.invalidateQueries({ queryKey: ["/api/materials", materialId] });
      toast({ title: `${t("detail.ratedWith")} ${value} ⭐` });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-8 w-1/3 mb-6" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!material) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">
        <p className="text-lg">{t("detail.notFound")}</p>
        <Link href="/materials"><Button variant="link" className="mt-4">{t("detail.backLink")}</Button></Link>
      </div>
    );
  }

  const diff = DIFFICULTY_LABELS[(material as any).difficulty ?? "medium"];
  const diffLabel = t(`library.difficulty.${(material as any).difficulty ?? "medium"}`);
  const commentCount = (comments as any[]).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/materials">
            <span className="hover:text-primary transition-colors cursor-pointer flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />{t("detail.backToLibrary")}
            </span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          {(material as any).subject?.name && (
            <>
              <Link href={`/materials?subjectId=${(material as any).subject?.id}`}>
                <span className="hover:text-primary transition-colors cursor-pointer">{(material as any).subject?.name}</span>
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          )}
          <span className="text-foreground/70 line-clamp-1">{material.title}</span>
        </div>

        <div className="rounded-xl border border-border/60 bg-white dark:bg-slate-900 shadow-sm overflow-hidden mb-6">
          <div className="p-6 border-b border-border/40">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="text-2xl font-bold leading-snug flex-1">{material.title}</h1>
              {isAuthenticated && (
                <Button variant="ghost" size="icon" onClick={handleBookmark} className="flex-shrink-0">
                  {(material as any).isBookmarked
                    ? <BookmarkCheck className="w-5 h-5 text-primary fill-primary" />
                    : <Bookmark className="w-5 h-5" />}
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-3 items-center text-sm text-muted-foreground">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${diff.color}`}>{diffLabel}</span>
              {(material as any).subject && (
                <Link href={`/materials?subjectId=${(material as any).subject?.id}`}>
                  <span className="hover:text-primary transition-colors cursor-pointer">{(material as any).subject?.name}</span>
                </Link>
              )}
              {(material as any).author && (
                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{(material as any).author?.name}</span>
              )}
              {material.semester && (
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{material.semester}</span>
              )}
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{material.viewCount} {t("detail.views")}</span>
              {material.averageRating != null && (
                <span className="flex items-center gap-1 text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {Number(material.averageRating).toFixed(1)} ({material.ratingsCount})
                </span>
              )}
            </div>
            {(material as any).tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {(material as any).tags.map((tag: string) => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-muted-foreground">{tag}</span>
                ))}
              </div>
            )}
          </div>

          {material.description && (
            <div className="px-6 py-4 border-b border-border/40 bg-slate-50/50 dark:bg-slate-800/30">
              <p className="text-sm text-muted-foreground italic">{material.description}</p>
            </div>
          )}

          <div className="p-6">
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {material.content ?? t("detail.noContent")}
            </div>
          </div>

          {isAuthenticated && (
            <div className="px-6 py-4 border-t border-border/40 bg-slate-50/50 dark:bg-slate-800/30 flex items-center gap-3">
              <span className="text-sm text-muted-foreground font-medium">{t("detail.rate")}</span>
              <StarRating value={userRating} onRate={handleRate} />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border/60 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-border/40">
            <MessageSquare className="w-4 h-4 text-primary" />
            <h2 className="font-semibold">
              {t("detail.discussion")}
              {commentCount > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({commentCount} {commentCount === 1 ? t("detail.discussion.comment") : t("detail.discussion.comments")})
                </span>
              )}
            </h2>
          </div>

          {isAuthenticated ? (
            <div className="px-6 py-4 border-b border-border/40">
              <Textarea
                placeholder={t("detail.commentPlaceholder")}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="min-h-[90px] resize-none text-sm mb-3"
              />
              <Button onClick={handleComment} disabled={createComment.isPending || !commentText.trim()} size="sm">
                <Send className="w-3.5 h-3.5 mr-2" />{t("detail.postComment")}
              </Button>
            </div>
          ) : (
            <div className="px-6 py-4 border-b border-border/40 text-sm text-muted-foreground bg-slate-50/50 dark:bg-slate-800/30">
              <Link href="/login">
                <span className="text-primary hover:underline cursor-pointer font-medium">{t("detail.signIn")}</span>
              </Link>{" "}
              {t("detail.signInPrompt")}
            </div>
          )}

          <div className="px-6 divide-y divide-border/30">
            {commentsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3 py-4">
                  <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-1/4" /><Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))
            ) : (comments as any[]).length === 0 ? (
              <div className="py-10 text-center text-muted-foreground text-sm">{t("detail.noComments")}</div>
            ) : (
              (comments as any[]).map((comment) => (
                <CommentItem key={comment.id} comment={comment} materialId={materialId} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
