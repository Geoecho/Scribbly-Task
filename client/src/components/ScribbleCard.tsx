import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScribbleDialog } from "./ScribbleDialog";
import { useDeleteScribble, useGenerateSummary } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  MoreVerticalIcon, 
  Edit2Icon, 
  TrashIcon, 
  SparklesIcon,
} from "lucide-react";
import type { Scribble } from "@shared/schema";

interface ScribbleCardProps {
  scribble: Scribble;
}

export function ScribbleCard({ scribble }: ScribbleCardProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const { toast } = useToast();
  const deleteMutation = useDeleteScribble();
  const generateSummaryMutation = useGenerateSummary();

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(scribble.id);
      toast({
        title: "Success",
        description: "Scribble deleted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete scribble",
        variant: "destructive",
      });
    }
  };

  const handleGenerateSummary = async () => {
    try {
      await generateSummaryMutation.mutateAsync(scribble.id);
      toast({
        title: "Success",
        description: "AI summary generated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to generate summary",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Card className="glass-card hover:shadow-lg transition-all border border-border dark:border-border">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-medium">
                  {scribble.title}
                </h3>
                {scribble.aiSummary && (
                  <Badge variant="outline" className="flex items-center gap-1 border-blue-500 text-blue-500">
                    <SparklesIcon className="h-3 w-3" />
                    AI
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {scribble.aiSummary || scribble.content}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-scribble-menu-${scribble.id}`}>
                  <MoreVerticalIcon className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowEditDialog(true)} data-testid={`button-edit-scribble-${scribble.id}`}>
                  <Edit2Icon className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleGenerateSummary} disabled={generateSummaryMutation.isPending}>
                  <SparklesIcon className="mr-2 h-4 w-4" />
                  {generateSummaryMutation.isPending ? "Generating..." : "Generate AI Summary"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="text-primary" data-testid={`button-delete-scribble-${scribble.id}`}>
                  <TrashIcon className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      <ScribbleDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        scribble={scribble}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Scribble</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this scribble? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-primary text-white hover:bg-primary/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
