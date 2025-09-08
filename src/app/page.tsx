"use client";

import * as React from "react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Recipe, GroceryItem } from "@/types";

import { Header } from "@/components/Header";
import { GroceryList } from "@/components/GroceryList";
import { RecipeList } from "@/components/RecipeList";
import { RecipeView } from "@/components/RecipeView";
import { CreateRecipeForm } from "@/components/CreateRecipeForm";
import { IntelligentSuggestions } from "@/components/IntelligentSuggestions";
import { GenerateRecipeDialog } from "@/components/GenerateRecipeDialog";

const initialRecipes: Recipe[] = [
  {
    id: "1",
    name: "Spaghetti Carbonara",
    ingredients: [
      { id: "i1", name: "200g Spaghetti" },
      { id: "i2", name: "2 large eggs" },
      { id: "i3", name: "100g Pancetta" },
      { id: "i4", name: "50g Parmesan cheese" },
      { id: "i5", name: "Black pepper" },
    ],
    instructions:
      "1. Cook spaghetti according to package directions.\n2. While pasta is cooking, fry pancetta in a pan until crisp.\n3. In a bowl, whisk eggs and grated Parmesan cheese.\n4. Drain pasta, reserving some pasta water. Quickly mix in the egg and cheese mixture, adding pasta water to create a creamy sauce.\n5. Stir in pancetta and season with black pepper.",
  },
  {
    id: "2",
    name: "Chicken & Veggie Stir-fry",
    ingredients: [
      { id: "i6", name: "2 Chicken breasts, sliced" },
      { id: "i7", name: "1 Broccoli head, chopped" },
      { id: "i8", name: "1 Bell pepper, sliced" },
      { id: "i9", name: "1 Carrot, julienned" },
      { id: "i10", name: "Soy sauce" },
      { id: "i11", name: "Ginger & Garlic" },
    ],
    instructions:
      "1. Heat oil in a wok or large skillet over medium-high heat. Add chicken and cook until browned.\n2. Add broccoli, bell pepper, and carrot. Stir-fry for 5-7 minutes until tender-crisp.\n3. In a small bowl, mix soy sauce, minced ginger, and garlic. Pour over stir-fry and cook for another minute.\n4. Serve hot with rice or noodles.",
  },
];

const initialGroceryList: GroceryItem[] = [
  { id: "g1", name: "Milk", completed: false },
  { id: "g2", name: "Bread", completed: true },
  { id: "g3", name: "Apples", completed: false },
];

export default function MealPrepPalPage() {
  const { toast } = useToast();
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [groceryList, setGroceryList] = useState<GroceryItem[]>(initialGroceryList);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isCreateRecipeOpen, setCreateRecipeOpen] = useState(false);
  const [isGenerateRecipeOpen, setGenerateRecipeOpen] = useState(false);
  const [generatedRecipeData, setGeneratedRecipeData] = useState<Omit<Recipe, "id"> | undefined>(undefined);

  const handleAddGroceryItem = (name: string) => {
    if (name.trim() === "") return;
    setGroceryList((prev) => [
      { id: `g${Date.now()}`, name: name.trim(), completed: false },
      ...prev,
    ]);
  };

  const handleToggleGroceryItem = (id: string) => {
    setGroceryList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleRemoveGroceryItem = (id: string) => {
    setGroceryList((prev) => prev.filter((item) => item.id !== id));
  };
  
  const handleClearCompleted = () => {
    setGroceryList(prev => prev.filter(item => !item.completed));
  }

  const handleAddIngredientsToGrocery = (ingredients: { name: string }[]) => {
    const newItems = ingredients
      .filter(
        (ing) =>
          !groceryList.some(
            (item) => item.name.toLowerCase() === ing.name.toLowerCase()
          )
      )
      .map((ing) => ({
        id: `g${Date.now()}-${ing.name}`,
        name: ing.name,
        completed: false,
      }));

    if (newItems.length > 0) {
      setGroceryList((prev) => [...newItems, ...prev]);
      toast({
        title: "Ingredients Added",
        description: `${newItems.length} new item(s) added to your grocery list.`,
      });
    } else {
      toast({
        title: "No New Ingredients",
        description: "All ingredients are already on your grocery list.",
      });
    }
    setSelectedRecipe(null);
  };

  const handleCreateRecipe = (data: Omit<Recipe, "id">) => {
    const newRecipe: Recipe = {
      ...data,
      id: `r${Date.now()}`,
      ingredients: data.ingredients.map((ing, index) => ({
        ...ing,
        id: `i${Date.now()}-${index}`,
      })),
    };
    setRecipes((prev) => [newRecipe, ...prev]);
    setCreateRecipeOpen(false);
    setGeneratedRecipeData(undefined);
    toast({
      title: "Recipe Created!",
      description: `"${newRecipe.name}" has been added to your collection.`,
    });
  };
  
  const handleRecipeGenerated = (recipe: Omit<Recipe, "id">) => {
    setGeneratedRecipeData(recipe);
    setGenerateRecipeOpen(false);
    setCreateRecipeOpen(true);
  }

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow p-4 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <div className="lg:col-span-2 flex flex-col space-y-8">
              <RecipeList
                recipes={recipes}
                onSelectRecipe={setSelectedRecipe}
                onOpenCreateRecipe={() => { setGeneratedRecipeData(undefined); setCreateRecipeOpen(true); }}
                onOpenGenerateRecipe={() => setGenerateRecipeOpen(true)}
              />
              <IntelligentSuggestions
                recipes={recipes}
                groceryList={groceryList}
                onAddSuggestion={handleAddGroceryItem}
              />
            </div>

            <div className="lg:col-span-1 lg:sticky lg:top-8 self-start">
              <GroceryList
                items={groceryList}
                onAddItem={handleAddGroceryItem}
                onToggleItem={handleToggleGroceryItem}
                onRemoveItem={handleRemoveGroceryItem}
                onClearCompleted={handleClearCompleted}
              />
            </div>
          </div>
        </main>
      </div>

      <RecipeView
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onAddIngredients={handleAddIngredientsToGrocery}
      />

      <CreateRecipeForm
        isOpen={isCreateRecipeOpen}
        onClose={() => { setCreateRecipeOpen(false); setGeneratedRecipeData(undefined); }}
        onCreateRecipe={handleCreateRecipe}
        initialData={generatedRecipeData}
      />

      <GenerateRecipeDialog
        isOpen={isGenerateRecipeOpen}
        onClose={() => setGenerateRecipeOpen(false)}
        onRecipeGenerated={handleRecipeGenerated}
      />
    </>
  );
}
