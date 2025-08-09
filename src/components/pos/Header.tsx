import { Button } from "@/components/ui/button";
import { Clock, User, Settings, LogOut } from "lucide-react";

interface HeaderProps {
  currentTime: string;
  cashierName: string;
}

export function Header({ currentTime, cashierName }: HeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <img 
            src="/lovable-uploads/33ce00c3-d0ae-4973-a949-4ff0641ea756.png" 
            alt="Watamu Breeze Limited" 
            className="h-10 w-10"
          />
          <div>
            <h1 className="text-xl font-bold">Watamu Breeze Limited</h1>
            <p className="text-sm opacity-90">Point of Sale System</p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4" />
          <span>{currentTime}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <User className="h-4 w-4" />
          <span>{cashierName}</span>
        </div>
        
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
          
          <Button variant="secondary" size="sm">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}