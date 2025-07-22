import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface RoomType {
  id: string;
  room_number: string;
  room_type: string;
  price_per_night: number;
  max_occupancy: number;
  status: string;
  description?: string;
}

export interface FacilityType {
  id: string;
  name: string;
  facility_type: string;
  price_per_hour: number;
  capacity?: number;
  available: boolean;
  description?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  category: 'menu' | 'room' | 'facility';
  type?: string;
  description?: string;
  image_url?: string;
  available?: boolean;
  service_type?: 'per_night' | 'per_hour' | 'per_item';
}

export function useRoomsAndFacilities() {
  const [rooms, setRooms] = useState<RoomType[]>([]);
  const [facilities, setFacilities] = useState<FacilityType[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('status', 'available')
        .order('room_number');

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      toast({
        title: "Error",
        description: "Failed to load rooms",
        variant: "destructive",
      });
    }
  };

  const fetchFacilities = async () => {
    try {
      const { data, error } = await supabase
        .from('facilities')
        .select('*')
        .eq('available', true)
        .order('name');

      if (error) throw error;
      setFacilities(data || []);
    } catch (error) {
      console.error('Error fetching facilities:', error);
      toast({
        title: "Error",
        description: "Failed to load facilities",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchRooms(), fetchFacilities()]);
      setLoading(false);
    };

    loadData();
  }, []);

  return {
    rooms,
    facilities,
    loading,
    refetch: () => Promise.all([fetchRooms(), fetchFacilities()])
  };
}