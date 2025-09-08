export interface GroceryItem {
  id: string;
  name: string;
  completed: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: {
    id: string;
    name: string;
  }[];
  instructions: string;
}

export interface PreviousGroceryList {
    id: string;
    date: Date;
    items: GroceryItem[];
}
