import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export interface ServiceItemType {
  id: string;
  name: string;
  price: number;
  category: string;
  food_category?: string;
  type?: string;
  description?: string;
  image_url?: string;
  available?: boolean;
  service_type?: 'per_night' | 'per_hour' | 'per_item';
}

interface ServiceItemProps {
  item: ServiceItemType;
  onAddToCart: (item: ServiceItemType) => void;
}

export function ServiceItem({ item, onAddToCart }: ServiceItemProps) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover rounded-lg" />
        ) : (
          <div className="text-muted-foreground text-lg font-semibold">
            {item.name.charAt(0)}
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <h3 className="font-semibold text-sm leading-tight">{item.name}</h3>
        {item.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-bold text-primary">
              KSh {item.price.toFixed(2)}
              {item.service_type && (
                <span className="text-xs text-muted-foreground ml-1">
                  /{item.service_type.replace('per_', '')}
                </span>
              )}
            </span>
            {item.type && (
              <span className="text-xs text-muted-foreground capitalize">{item.type}</span>
            )}
          </div>
          <Button 
            size="sm" 
            onClick={() => onAddToCart(item)}
            className="h-8 w-8 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}