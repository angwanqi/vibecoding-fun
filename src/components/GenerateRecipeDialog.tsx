'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles } from 'lucide-react';
import { generateRecipeAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { Recipe } from '@/types';

const formSchema = z.object({
  title: z.string().min(3, 'Please enter a recipe title with at least 3 characters.'),
});

type FormValues = z.infer<typeof formSchema>;

interface GenerateRecipeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onRecipeGenerated: (recipe: Omit<Recipe, "id">) => void;
}

export function GenerateRecipeDialog({
  isOpen,
  onClose,
  onRecipeGenerated,
}: GenerateRecipeDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const result = await generateRecipeAction(data.title);
    setIsLoading(false);

    if (result.success && result.recipe) {
      toast({
        title: 'Recipe Generated!',
        description: 'Your recipe is ready to be saved.',
      });
      onRecipeGenerated(result.recipe);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error Generating Recipe',
        description: result.error || 'An unknown error occurred.',
      });
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          form.reset();
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accent" />
            Generate a Recipe with AI
          </DialogTitle>
          <DialogDescription>
            Enter the name of a dish, and Gemini will create a recipe for you.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipe Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., 'Classic Beef Lasagna'"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  onClose();
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
