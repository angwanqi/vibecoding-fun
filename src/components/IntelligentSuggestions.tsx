"use client";

import * as React from "react";
import { Sparkles, Plus, Loader2 } from "lucide-react";
import { getSuggestions } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Recipe, GroceryItem } from "@/types";
import { Checkbox } from "./ui/checkbox";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";

interface IntelligentSuggestionsProps {
  recipes: Recipe[];
  groceryList: GroceryItem[];
  onAddSuggestion: (name: string) => void;
}

export function IntelligentSuggestions({
  recipes,
  groceryList,
  onAddSuggestion,
}: IntelligentSuggestionsProps) {
  const [plannedMeals, setPlannedMeals] = React.useState<string[]>([]);
  const [expiringItems, setExpiringItems] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setSuggestions([]);

    const input = {
      plannedMeals: recipes.filter(r => plannedMeals.includes(r.id)).map(r => r.name),
      expiringItems: expiringItems.split("\n").filter(i => i.trim() !== ""),
      currentGroceryList: groceryList.map(i => i.name),
    };

    const result = await getSuggestions(input);
    setIsLoading(false);

    if (result.success) {
      setSuggestions(result.suggestions || []);
       toast({
        title: "Suggestions Ready!",
        description: `We found ${result.suggestions?.length || 0} items you might need.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error,
      });
    }
  };

  const handleMealToggle = (recipeId: string, checked: boolean) => {
    setPlannedMeals(prev => 
        checked ? [...prev, recipeId] : prev.filter(id => id !== recipeId)
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-accent" />
          <span>Meal Prep Suggestions</span>
        </CardTitle>
        <CardDescription>
          Get AI-powered suggestions for your grocery list based on your plans.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label>What are you planning to cook this week?</Label>
            <ScrollArea className="h-40 rounded-md border p-4">
                {recipes.map(recipe => (
                    <div key={recipe.id} className="flex items-center space-x-2 mb-2">
                        <Checkbox
                          id={`meal-${recipe.id}`}
                          onCheckedChange={(checked) => handleMealToggle(recipe.id, !!checked)}
                          checked={plannedMeals.includes(recipe.id)}
                        />
                        <label
                          htmlFor={`meal-${recipe.id}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {recipe.name}
                        </label>
                    </div>
                ))}
            </ScrollArea>
        </div>
        <div className="space-y-2">
          <Label htmlFor="expiring-items">
            Any items expiring soon? (one per line)
          </Label>
          <Textarea
            id="expiring-items"
            placeholder="e.g., Spinach&#10;Yogurt&#10;Chicken breast"
            value={expiringItems}
            onChange={(e) => setExpiringItems(e.target.value)}
            className="min-h-[100px]"
          />
        </div>

        <Button onClick={handleGetSuggestions} disabled={isLoading} className="w-full">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Get Smart Suggestions
        </Button>

        {suggestions.length > 0 && (
          <div className="space-y-3 pt-4">
            <h4 className="font-semibold">Suggested Items:</h4>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((item, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-1 pl-2 pr-1 py-1 text-sm">
                  {item}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={() => onAddSuggestion(item)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
