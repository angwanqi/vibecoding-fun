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
import { Archive, MapPin } from "lucide-react";
import type { SupermarketInfo } from "@/types";
import { Autocomplete, useJsApiLoader } from "@react-google-maps/api";
import { useRef, useState, useEffect } from "react";
import { Skeleton } from "./ui/skeleton";
import { Label } from "./ui/label";


const formSchema = z.object({
  title: z.string().optional(),
  supermarketName: z.string().min(1, "Please enter the supermarket name."),
  supermarketUrl: z.string().url("Invalid Google Maps URL").optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ClearListDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supermarket: SupermarketInfo, title?: string) => void;
  itemCount: number;
}

const libraries: ("places" | "maps")[] = ["places", "maps"];

export function ClearListDialog({
  isOpen,
  onClose,
  onSave,
  itemCount,
}: ClearListDialogProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });

  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        const pacContainer = document.querySelector('.pac-container');
        if (pacContainer && formRef.current) {
          formRef.current.appendChild(pacContainer);
          // This is to ensure the pac-container has the right z-index
          pacContainer.setAttribute('style', 'z-index: 9999;');
        }
      }, 100); // A small delay to ensure the pac-container is rendered by Google Maps script
  
      return () => {
        clearTimeout(timer);
        const pacContainer = document.querySelector('.pac-container');
        if (pacContainer) {
          // Reset styles and move it back to body on cleanup to avoid issues
          pacContainer.setAttribute('style', ''); 
          document.body.appendChild(pacContainer);
        }
      };
    }
  }, [isOpen]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      supermarketName: "",
      supermarketUrl: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    const supermarket: SupermarketInfo = {
      name: data.supermarketName,
      url: data.supermarketUrl || `https://maps.google.com/?q=${encodeURIComponent(data.supermarketName)}`,
    }
    onSave(supermarket, data.title);
    form.reset();
  };
  
  const handlePlaceChanged = () => {
    if (autocompleteRef.current) {
        const place = autocompleteRef.current.getPlace();
        if (place && place.name) {
            form.setValue("supermarketName", place.name);
            if (place.url) {
                form.setValue("supermarketUrl", place.url);
            }
        }
    }
  }

  const renderSupermarketInput = () => {
    if (loadError) {
      return (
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
      )
    }
    if (!isLoaded) {
      return (
        <div className="space-y-2">
            <Label>Supermarket</Label>
            <Skeleton className="h-10 w-full" />
        </div>
      )
    }
    return (
        <Autocomplete
            onLoad={(ref) => autocompleteRef.current = ref}
            onPlaceChanged={handlePlaceChanged}
            options={{
                types: ['supermarket', 'grocery_or_supermarket']
            }}
        >
            <FormField
              control={form.control}
              name="supermarketName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supermarket</FormLabel>
                  <FormControl>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search for a supermarket..." {...field} className="pl-9" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </Autocomplete>
    )
  }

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
          <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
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
             {renderSupermarketInput()}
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
