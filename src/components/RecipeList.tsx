"use client";

import { BookHeart, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RecipeCard } from "@/components/RecipeCard";
import type { Recipe } from "@/types";

interface RecipeListProps {
  recipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onOpenCreateRecipe: () => void;
  onOpenGenerateRecipe: () => void;
}

export function RecipeList({
  recipes,
  onSelectRecipe,
  onOpenCreateRecipe,
  onOpenGenerateRecipe,
}: RecipeListProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <BookHeart className="w-6 h-6" />
          <span>My Recipes</span>
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button onClick={onOpenCreateRecipe} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            New Recipe
          </Button>
           <Button onClick={onOpenGenerateRecipe}>
            <Sparkles className="w-4 h-4 mr-2" />
            Generate Recipe
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recipes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onClick={() => onSelectRecipe(recipe)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground mb-4">You have no recipes yet.</p>
            <Button onClick={onOpenCreateRecipe}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Recipe
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
