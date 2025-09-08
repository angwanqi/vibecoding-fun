"use client";

import { History, RotateCcw, ShoppingBasket, ExternalLink } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PreviousGroceryList, GroceryItem } from "@/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PreviousGroceryListsProps {
  lists: PreviousGroceryList[];
  onReAddAll: (items: GroceryItem[]) => void;
}

export function PreviousGroceryLists({
  lists,
  onReAddAll,
}: PreviousGroceryListsProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-6 h-6" />
          <span>Previous Grocery Lists</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {lists.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {lists.map((list) => (
                <AccordionItem value={list.id} key={list.id}>
                  <AccordionTrigger>
                    <div className="flex flex-col text-left">
                        <span className="font-semibold">{list.title}</span>
                        <span className="text-sm text-muted-foreground">
                            {format(list.date, "MMMM d, yyyy")}
                        </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <ShoppingBasket className="w-4 h-4" />
                            <a 
                                href={list.supermarket.url}
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="flex items-center gap-1 hover:underline text-primary"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <span>{list.supermarket.name}</span>
                                <ExternalLink className="w-3 h-3"/>
                            </a>
                        </div>
                        <div className="flex flex-wrap gap-2">
                        {list.items.map((item) => (
                            <Badge
                                key={item.id}
                                variant={"secondary"}
                                className={cn("font-normal")}
                            >
                                {item.name}
                            </Badge>
                        ))}
                        </div>
                        <Button size="sm" variant="outline" onClick={() => onReAddAll(list.items)}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Re-add all to current list
                        </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>Your previous grocery lists will appear here.</p>
              <p className="text-sm">
                Clear completed items from your current list to create a new entry.
              </p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
