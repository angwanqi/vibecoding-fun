"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Recipe } from "@/types";

interface RecipeCardProps {
  recipe: Recipe;
  onClick: () => void;
}

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md hover:-translate-y-1 transition-transform duration-200"
      onClick={onClick}
    >
      <CardHeader>
        <CardTitle className="truncate">{recipe.name}</CardTitle>
        <CardDescription>{recipe.ingredients.length} ingredients</CardDescription>
      </CardHeader>
    </Card>
  );
}
