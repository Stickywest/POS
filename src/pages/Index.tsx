import { useState, useEffect } from "react";
import { Header } from "@/components/pos/Header";
import { MenuCategory } from "@/components/pos/MenuCategory";
import { MenuItem, MenuItemType } from "@/components/pos/MenuItem";
import { Cart, CartItem } from "@/components/pos/Cart";
import { Receipt } from "@/components/pos/Receipt";
import { menuCategories, menuItems } from "@/data/menuData";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [activeCategory, setActiveCategory] = useState("Appetizers");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentTime, setCurrentTime] = useState("");
  const { toast } = useToast();

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-KE', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredItems = menuItems.filter(item => item.category === activeCategory);

  const addToCart = (item: MenuItemType) => {
    setCartItems(prev => {
      const existingItem = prev.find(cartItem => cartItem.id === item.id);
      
      if (existingItem) {
        return prev.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        return [...prev, { ...item, quantity: 1 }];
      }
    });
    
    toast({
      title: "Item added",
      description: `${item.name} added to cart`,
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity === 0) {
      removeItem(id);
      return;
    }
    
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
    toast({
      title: "Item removed",
      description: "Item removed from cart",
    });
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    
    // Simulate payment processing
    toast({
      title: "Payment Processed",
      description: "Order completed successfully!",
    });
    
    // Clear cart after successful payment
    setTimeout(() => {
      setCartItems([]);
    }, 2000);
  };

  const handlePrintReceipt = () => {
    if (cartItems.length === 0) return;
    
    const orderNumber = `ORD-${Date.now()}`;
    const timestamp = new Date().toLocaleString('en-KE');
    
    const { printReceipt } = Receipt({
      items: cartItems,
      orderNumber,
      cashierName: "John Doe",
      timestamp
    });
    
    printReceipt();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header 
        currentTime={currentTime} 
        cashierName="John Doe" 
      />
      
      <div className="flex-1 flex">
        {/* Menu Section */}
        <div className="flex-1 flex flex-col">
          <MenuCategory
            categories={menuCategories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
          
          <div className="flex-1 overflow-auto p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredItems.map((item) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </div>
        </div>
        
        {/* Cart Section */}
        <div className="w-96 border-l">
          <Cart
            items={cartItems}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeItem}
            onCheckout={handleCheckout}
            onPrintReceipt={handlePrintReceipt}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
