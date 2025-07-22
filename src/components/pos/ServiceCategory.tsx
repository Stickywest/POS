import { Button } from "@/components/ui/button";

interface ServiceCategoryProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export function ServiceCategory({ categories, activeCategory, onCategoryChange }: ServiceCategoryProps) {
  return (
    <div className="flex gap-2 p-4 border-b bg-background overflow-x-auto">
      {categories.map((category) => (
        <Button
          key={category}
          variant={activeCategory === category ? "default" : "outline"}
          onClick={() => onCategoryChange(category)}
          className="whitespace-nowrap min-w-fit"
        >
          {category}
        </Button>
      ))}
    </div>
  );
}