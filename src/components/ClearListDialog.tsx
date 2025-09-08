"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Archive } from "lucide-react";
import type { SupermarketInfo } from "@/types";

const formSchema = z.object({
  title: z.string().optional(),
  supermarketName: z.string().min(1, "Please enter the supermarket name."),
});

type FormValues = z.infer<typeof formSchema>;

interface ClearListDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supermarket: SupermarketInfo, title?: string) => void;
  itemCount: number;
}

export function ClearListDialog({
  isOpen,
  onClose,
  onSave,
  itemCount,
}: ClearListDialogProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      supermarketName: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    const supermarket: SupermarketInfo = {
      name: data.supermarketName,
      url: `https://maps.google.com/?q=${encodeURIComponent(data.supermarketName)}`,
    }
    onSave(supermarket, data.title);
    form.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            form.reset();
            onClose();
        }
    }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Archive className="w-6 h-6 text-primary" />
            Archive Completed Items
          </DialogTitle>
          <DialogDescription>
            You are about to archive {itemCount} completed item(s). Give this list a title and enter the supermarket where you shopped.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>List Title (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Weekly Groceries" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="supermarketName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supermarket</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Fresh Foods Market" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => { form.reset(); onClose();}}>
                    Cancel
                </Button>
                <Button type="submit">
                    Save and Clear
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
