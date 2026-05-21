import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Clock, User, BookOpen } from "lucide-react";
import { format } from "date-fns";
import type { Material } from "@workspace/api-client-react/generated";

interface MaterialCardProps {
  material: Material;
}

export function MaterialCard({ material }: MaterialCardProps) {
  const difficultyColor = {
    easy: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
    medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    hard: "bg-coral-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  }[material.difficulty] || "bg-primary/10 text-primary border-primary/20";

  return (
    <Link href={`/materials/${material.id}`}>
      <Card className="h-full flex flex-col hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group">
        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-3 gap-2">
            <Badge variant="outline" className={`${difficultyColor} font-medium`}>
              {material.difficulty}
            </Badge>
            <div className="flex items-center gap-1 text-sm font-medium text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
              <Star className="w-3.5 h-3.5 fill-current" />
              {material.averageRating?.toFixed(1) || "New"}
            </div>
          </div>
          
          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {material.title}
          </h3>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {material.description || "No description provided."}
          </p>
          
          {material.tags && material.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-auto">
              {material.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs font-normal bg-secondary/10 text-secondary hover:bg-secondary/20">
                  {tag}
                </Badge>
              ))}
              {material.tags.length > 3 && (
                <Badge variant="secondary" className="text-xs font-normal">
                  +{material.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="p-4 bg-muted/20 border-t border-border flex justify-between items-center text-xs text-muted-foreground mt-auto">
          <div className="flex items-center gap-1.5 truncate max-w-[60%]">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{material.subject?.code}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>{format(new Date(material.createdAt), 'MMM d, yy')}</span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
