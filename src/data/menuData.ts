import { MenuItemType } from "@/components/pos/MenuItem";

export const menuCategories = [
  "Appetizers", 
  "Main Courses", 
  "Seafood", 
  "Beverages", 
  "Desserts"
];

export const menuItems: MenuItemType[] = [
  // Appetizers
  {
    id: "app1",
    name: "Samosas",
    price: 250,
    category: "Appetizers",
    description: "Crispy pastries filled with spiced vegetables or meat"
  },
  {
    id: "app2",
    name: "Bhajias",
    price: 200,
    category: "Appetizers",
    description: "Deep-fried potato fritters with Swahili spices"
  },
  {
    id: "app3",
    name: "Kachumbari",
    price: 180,
    category: "Appetizers",
    description: "Fresh tomato and onion salad with lime dressing"
  },
  
  // Main Courses
  {
    id: "main1",
    name: "Pilau Rice",
    price: 650,
    category: "Main Courses",
    description: "Aromatic spiced rice with tender meat pieces"
  },
  {
    id: "main2",
    name: "Ugali & Sukuma Wiki",
    price: 350,
    category: "Main Courses",
    description: "Traditional maize meal with sautéed collard greens"
  },
  {
    id: "main3",
    name: "Nyama Choma",
    price: 850,
    category: "Main Courses",
    description: "Grilled meat served with ugali and vegetables"
  },
  {
    id: "main4",
    name: "Chicken Curry",
    price: 750,
    category: "Main Courses",
    description: "Tender chicken in coconut curry sauce"
  },
  
  // Seafood
  {
    id: "sea1",
    name: "Grilled Fish",
    price: 950,
    category: "Seafood",
    description: "Fresh catch of the day grilled with herbs"
  },
  {
    id: "sea2",
    name: "Prawns in Coconut",
    price: 1200,
    category: "Seafood",
    description: "Jumbo prawns cooked in coconut curry"
  },
  {
    id: "sea3",
    name: "Octopus Curry",
    price: 1100,
    category: "Seafood",
    description: "Tender octopus in traditional curry sauce"
  },
  {
    id: "sea4",
    name: "Fish & Chips",
    price: 850,
    category: "Seafood",
    description: "Crispy fried fish with potato chips"
  },
  
  // Beverages
  {
    id: "bev1",
    name: "Tusker Beer",
    price: 300,
    category: "Beverages",
    description: "Kenya's premium lager beer"
  },
  {
    id: "bev2",
    name: "Dawa Cocktail",
    price: 450,
    category: "Beverages",
    description: "Honey, lime, vodka - Kenya's signature cocktail"
  },
  {
    id: "bev3",
    name: "Fresh Coconut Water",
    price: 200,
    category: "Beverages",
    description: "Fresh coconut water straight from the shell"
  },
  {
    id: "bev4",
    name: "Mango Juice",
    price: 250,
    category: "Beverages",
    description: "Freshly squeezed mango juice"
  },
  {
    id: "bev5",
    name: "Masala Tea",
    price: 150,
    category: "Beverages",
    description: "Spiced tea with milk and aromatic spices"
  },
  
  // Desserts
  {
    id: "des1",
    name: "Coconut Ice Cream",
    price: 350,
    category: "Desserts",
    description: "Homemade coconut ice cream with tropical fruits"
  },
  {
    id: "des2",
    name: "Mandazi",
    price: 150,
    category: "Desserts",
    description: "Sweet fried bread served with honey"
  },
  {
    id: "des3",
    name: "Fruit Salad",
    price: 300,
    category: "Desserts",
    description: "Fresh tropical fruit mix with lime dressing"
  }
];