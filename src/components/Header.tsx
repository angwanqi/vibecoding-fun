"use client";

import { Salad } from "lucide-react";

export function Header() {
  return (
    <header className="flex items-center justify-center md:justify-start px-8 py-4 border-b bg-card">
      <div className="flex items-center gap-3">
        <Salad className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold text-foreground font-headline">
          MealPrep Pal
        </h1>
      </div>
    </header>
  );
}
