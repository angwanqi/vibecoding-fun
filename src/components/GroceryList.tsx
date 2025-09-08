"use client";

import * as React from "react";
import { ShoppingCart, Plus, Trash2, CheckCircle, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { GroceryItem } from "@/types";

interface GroceryListProps {
  items: GroceryItem[];
  onAddItem: (name: string) => void;
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onOpenClearDialog: () => void;
}

export function GroceryList({ items, onAddItem, onToggleItem, onRemoveItem, onOpenClearDialog }: GroceryListProps) {
  const [newItemName, setNewItemName] = React.useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onAddItem(newItemName);
    setNewItemName("");
  };

  const pendingItems = items.filter(item => !item.completed);
  const completedItems = items.filter(item => item.completed);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="w-6 h-6" />
          <span>Grocery List</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <Input
            type="text"
            placeholder="Add an item..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
          />
          <Button type="submit" size="icon" aria-label="Add item">
            <Plus className="w-4 h-4" />
          </Button>
        </form>

        <ScrollArea className="h-[40vh] pr-4">
          {pendingItems.length > 0 && (
            <div className="space-y-2">
              {pendingItems.map((item) => (
                <GroceryListItem key={item.id} item={item} onToggleItem={onToggleItem} onRemoveItem={onRemoveItem} />
              ))}
            </div>
          )}

          {completedItems.length > 0 && pendingItems.length > 0 && (
            <div className="flex items-center my-4">
                <Separator className="flex-1" />
                <span className="mx-2 text-xs text-muted-foreground">Completed</span>
                <Separator className="flex-1" />
            </div>
          )}

          {completedItems.length > 0 && (
            <div className="space-y-2">
              {completedItems.map((item) => (
                <GroceryListItem key={item.id} item={item} onToggleItem={onToggleItem} onRemoveItem={onRemoveItem} />
              ))}
            </div>
          )}

           {items.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">Your grocery list is empty. Add some items to get started!</p>
          )}

        </ScrollArea>
      </CardContent>
      {completedItems.length > 0 && (
        <CardFooter>
            <Button variant="outline" size="sm" className="w-full" onClick={onOpenClearDialog}>
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Completed Items
            </Button>
        </CardFooter>
      )}
    </Card>
  );
}

function GroceryListItem({ item, onToggleItem, onRemoveItem }: { item: GroceryItem; onToggleItem: (id: string) => void; onRemoveItem: (id: string) => void;}) {
    return (
        <div className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors group">
            <Checkbox id={`item-${item.id}`} checked={item.completed} onCheckedChange={() => onToggleItem(item.id)} />
            <label htmlFor={`item-${item.id}`} className={cn("flex-grow text-sm cursor-pointer", item.completed && "line-through text-muted-foreground")}>
                {item.name}
            </label>
            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => onRemoveItem(item.id)}>
                <Trash2 className="w-4 h-4" />
            </Button>
        </div>
    )
}
