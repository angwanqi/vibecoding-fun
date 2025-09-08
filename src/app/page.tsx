"use client";

import * as React from "react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Recipe, GroceryItem, PreviousGroceryList as PreviousGroceryListType, SupermarketInfo } from "@/types";

import { Header } from "@/components/Header";
import { GroceryList } from "@/components/GroceryList";
import { RecipeList } from "@/components/RecipeList";
import { RecipeView } from "@/components/RecipeView";
import { CreateRecipeForm } from "@/components/CreateRecipeForm";
import { GenerateRecipeDialog } from "@/components/GenerateRecipeDialog";
import { NearbySupermarket } from "@/components/NearbySupermarket";
import { PreviousGroceryLists } from "@/components/PreviousGroceryLists";
import { format } from "date-fns";
import { ClearListDialog } from "@/components/ClearListDialog";

const initialRecipes: Recipe[] = [
  {
    id: "1",
    name: "Hainanese Chicken Rice",
    ingredients: [
      { id: "i1", name: "1 whole chicken" },
      { id: "i2", name: "2 cups jasmine rice" },
      { id: "i3", name: "4 cloves garlic, minced" },
      { id: "i4", name: "1 inch ginger, grated" },
      { id: "i5", name: "Pandan leaves (optional)" },
      { id: "i6", name: "Chicken broth" },
      { id: "i7", name: "For chili sauce: Red chilies, ginger, garlic, lime juice" },
    ],
    instructions:
      "1. Poach chicken in a pot of water with ginger and pandan leaves until cooked. Let it cool.\n2. Sauté garlic and ginger, then add rice and cook for a few minutes. Transfer to rice cooker, add chicken broth and cook.\n3. For chili sauce, blend red chilies, ginger, garlic, and lime juice.\n4. Chop the cooled chicken into pieces. Serve with the fragrant rice, chili sauce, and cucumber slices.",
  },
  {
    id: "2",
    name: "Laksa",
    ingredients: [
      { id: "i8", name: "Thick rice vermicelli" },
      { id: "i9", name: "200g prawns, shelled" },
      { id: "i10", name: "100g fish cakes, sliced" },
      { id: "i11", name: "100g bean sprouts" },
      { id: "i12", name: "1 cup coconut milk" },
      { id: "i13", name: "Laksa paste" },
      { id: "i14", name: "Hard-boiled eggs, halved" },
    ],
    instructions:
      "1. Prepare laksa gravy by heating laksa paste in a pot. Add water or stock and bring to a boil.\n2. Stir in coconut milk and let it simmer. Do not boil.\n3. Cook the rice vermicelli according to package instructions. Blanch bean sprouts, prawns, and fish cakes.\n4. To assemble, place noodles in a bowl, top with prawns, fish cakes, bean sprouts, and a hard-boiled egg. Pour hot laksa gravy over everything. Garnish with laksa leaves.",
  },
];


const initialGroceryList: GroceryItem[] = [
  { id: "g1", name: "Milk", completed: false },
  { id: "g2", name: "Bread", completed: true },
  { id: "g3", name: "Apples", completed: false },
];

const initialPreviousGroceryLists: PreviousGroceryListType[] = [
    {
      id: "pl1",
      title: "Weekly Groceries",
      supermarket: { name: "Fresh Foods Market", url: "https://maps.google.com/?q=Fresh+Foods+Market" },
      date: new Date(new Date().setDate(new Date().getDate() - 2)),
      items: [
        { id: "pg1-1", name: "Chicken Thighs", completed: true },
        { id: "pg1-2", name: "Soy Sauce", completed: true },
        { id: "pg1-3", name: "Ginger", completed: true },
        { id: "pg1-4", name: "Garlic", completed: true },
      ],
    },
    {
      id: "pl2",
      title: "Laksa Night Prep",
      supermarket: { name: "SuperMart", url: "https://maps.google.com/?q=SuperMart" },
      date: new Date(new Date().setDate(new Date().getDate() - 7)),
      items: [
        { id: "pg2-1", name: "Prawns", completed: true },
        { id: "pg2-2", name: "Coconut Milk", completed: true },
        { id: "pg2-3", name: "Rice Noodles", completed: true },
        { id: "pg2-4", name: "Tofu Puffs", completed: true },
        { id: "pg2-5", name: "Bean Sprouts", completed: true },
      ],
    },
  ];

export default function MealPrepPalPage() {
  const { toast } = useToast();
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [groceryList, setGroceryList] = useState<GroceryItem[]>(initialGroceryList);
  const [previousGroceryLists, setPreviousGroceryLists] = useState<PreviousGroceryListType[]>(initialPreviousGroceryLists);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isCreateRecipeOpen, setCreateRecipeOpen] = useState(false);
  const [isGenerateRecipeOpen, setGenerateRecipeOpen] = useState(false);
  const [isClearListDialogOpen, setClearListDialogOpen] = useState(false);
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
  
  const handleSavePreviousList = (supermarket: SupermarketInfo, title?: string) => {
    const completedItems = groceryList.filter(item => item.completed);
    if (completedItems.length > 0) {
      const now = new Date();
      const newList: PreviousGroceryListType = {
        id: `pl-${Date.now()}`,
        title: title || format(now, "MMMM d, yyyy 'List'"),
        supermarket,
        date: now,
        items: groceryList.filter(item => item.completed), // only save completed
      };
      setPreviousGroceryLists(prev => [newList, ...prev]);
    }
    setGroceryList(prev => prev.filter(item => !item.completed));
    setClearListDialogOpen(false);
    toast({
        title: "List Cleared",
        description: "Completed items have been moved to your previous lists."
    })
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

  const handleReAddAllItems = (items: GroceryItem[]) => {
    const itemsToReAdd = items.map(item => ({...item, completed: false, id: `g${Date.now()}-${item.name}`}));
    setGroceryList(prev => {
        const existingNames = new Set(prev.map(i => i.name.toLowerCase()));
        const uniqueNewItems = itemsToReAdd.filter(i => !existingNames.has(i.name.toLowerCase()));
        return [...uniqueNewItems, ...prev];
    });
    toast({
        title: "Items Re-added",
        description: "Items from the previous list have been added back to your current grocery list."
    });
  }

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow p-4 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <div className="lg:col-span-2 space-y-8">
              <RecipeList
                recipes={recipes}
                onSelectRecipe={setSelectedRecipe}
                onOpenCreateRecipe={() => { setGeneratedRecipeData(undefined); setCreateRecipeOpen(true); }}
                onOpenGenerateRecipe={() => setGenerateRecipeOpen(true)}
              />
              <PreviousGroceryLists lists={previousGroceryLists} onReAddAll={handleReAddAllItems} />
            </div>

            <div className="lg:col-span-1 lg:sticky lg:top-8 self-start">
              <GroceryList
                items={groceryList}
                onAddItem={handleAddGroceryItem}
                onToggleItem={handleToggleGroceryItem}
                onRemoveItem={handleRemoveGroceryItem}
                onOpenClearDialog={() => setClearListDialogOpen(true)}
              />
              <NearbySupermarket />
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

      <ClearListDialog
        isOpen={isClearListDialogOpen}
        onClose={() => setClearListDialogOpen(false)}
        onSave={handleSavePreviousList}
        itemCount={groceryList.filter(item => item.completed).length}
      />
    </>
  );
}
