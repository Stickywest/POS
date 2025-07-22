import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface MenuItemType {
  id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  image_url?: string;
  available?: boolean;
  service_type?: 'per_night' | 'per_hour' | 'per_item';
}

export const useMenuItems = () => {
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .eq("available", true)
        .order("category", { ascending: true })
        .order("name", { ascending: true });

      if (error) throw error;

      setMenuItems(data || []);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data?.map(item => item.category) || [])];
      setCategories(uniqueCategories);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    menuItems,
    categories,
    loading,
    error,
    refetch: fetchMenuItems,
  };
};