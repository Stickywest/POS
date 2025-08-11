import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/pos/Header";
import { ServiceCategory } from "@/components/pos/ServiceCategory";
import { ServiceItem, ServiceItemType } from "@/components/pos/ServiceItem";
import { Cart, CartItem } from "@/components/pos/Cart";
import { Receipt } from "@/components/pos/Receipt";
import { EventDialog } from "@/components/pos/EventDialog";
import { useAllServices } from "@/hooks/useAllServices";
import { useOrders } from "@/hooks/useOrders";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";

const Index = () => {
  const { user, cashier, loading: authLoading, signOut } = useAuth();
  const { services, categories, loading: servicesLoading, foodCategories } = useAllServices();
  const { createOrder, loading: orderLoading } = useOrders();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentTime, setCurrentTime] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mpesa' | 'booking.com'>("cash");
  const [mpesaRefCode, setMpesaRefCode] = useState<string>("");
  const { toast } = useToast();
  const [foodSubcategory, setFoodSubcategory] = useState<string>('All');
  const [eventDialogOpen, setEventDialogOpen] = useState(false);

  // Redirect to auth if not logged in, or redirect admin to dashboard
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    } else if (cashier && cashier.role === 'admin') {
      navigate("/admin");
    }
  }, [user, cashier, authLoading, navigate]);

  // Set initial active category when categories load
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0]);
    }
  }, [categories, activeCategory]);

  // Reset food subcategory when switching to Foods
  useEffect(() => {
    if (activeCategory === 'Foods') {
      setFoodSubcategory('All');
    }
  }, [activeCategory]);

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

  const filteredItems = services.filter(item => {
    if (item.category !== activeCategory) return false;
    if (activeCategory === 'Foods' && foodSubcategory !== 'All') {
      return item.food_category === foodSubcategory;
    }
    return true;
  });

  const addToCart = (item: ServiceItemType) => {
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

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    try {
      await createOrder(cartItems, paymentMethod, mpesaRefCode);
      setCartItems([]);
      setMpesaRefCode("");
    } catch (e) {
      // Error handling is done in useOrders hook
    }
  };

  const handlePrintReceipt = async () => {
    if (cartItems.length === 0) return;

    try {
      const order = await createOrder(cartItems, paymentMethod, mpesaRefCode);
      const orderNumber = order.order_number || `ORD-${order.id?.slice(0, 8)}`;
      const timestamp = new Date(order.created_at || Date.now()).toLocaleString('en-KE');

      const { printReceipt } = Receipt({
        items: cartItems,
        orderNumber,
        cashierName: cashier?.name || "Cashier",
        timestamp,
        paymentMethod,
      });

      printReceipt();
      setCartItems([]);
      setMpesaRefCode("");
    } catch (e) {
      // Error handling handled in hook toast
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  if (authLoading || servicesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header 
        currentTime={currentTime} 
        cashierName={cashier?.name || "Cashier"} 
      />
      <div className="px-4 py-2 border-b flex justify-between">
        <Button 
          onClick={() => setEventDialogOpen(true)}
          className="flex items-center gap-2"
        >
          New Event
        </Button>
        <Button 
          variant="outline" 
          onClick={handleSignOut}
          className="flex items-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
      <EventDialog open={eventDialogOpen} onOpenChange={setEventDialogOpen} />
      
      <div className="flex-1 flex">
        {/* Services Section */}
        <div className="flex-1 flex flex-col">
          <ServiceCategory
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
          {activeCategory === 'Foods' && (
            <ServiceCategory
              categories={['All', ...foodCategories]}
              activeCategory={foodSubcategory}
              onCategoryChange={setFoodSubcategory}
            />
          )}
          
          <div className="flex-1 overflow-auto p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredItems.map((item) => (
                <ServiceItem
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
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            mpesaRefCode={mpesaRefCode}
            onMpesaRefCodeChange={setMpesaRefCode}
            loading={orderLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
