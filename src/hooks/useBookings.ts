import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface RoomBooking {
  room_id: string;
  guest_name: string;
  guest_email?: string;
  guest_phone?: string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  special_requests?: string;
}

export interface FacilityBooking {
  facility_id: string;
  guest_name: string;
  guest_email?: string;
  guest_phone?: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  special_requests?: string;
}

export function useBookings() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createRoomBooking = async (booking: RoomBooking) => {
    setLoading(true);
    try {
      // Calculate total nights and amount
      const checkIn = new Date(booking.check_in_date);
      const checkOut = new Date(booking.check_out_date);
      const totalNights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      
      // Get room rate
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('price_per_night')
        .eq('id', booking.room_id)
        .single();

      if (roomError) throw roomError;

      const totalAmount = room.price_per_night * totalNights;

      const { data, error } = await supabase
        .from('room_bookings')
        .insert({
          ...booking,
          total_nights: totalNights,
          rate_per_night: room.price_per_night,
          total_amount: totalAmount,
          created_by: (await supabase.auth.getUser()).data.user?.id
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Room booking created successfully",
      });

      return data;
    } catch (error) {
      console.error('Error creating room booking:', error);
      toast({
        title: "Error",
        description: "Failed to create room booking",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createFacilityBooking = async (booking: FacilityBooking) => {
    setLoading(true);
    try {
      // Get facility rate
      const { data: facility, error: facilityError } = await supabase
        .from('facilities')
        .select('price_per_hour')
        .eq('id', booking.facility_id)
        .single();

      if (facilityError) throw facilityError;

      const totalAmount = facility.price_per_hour * booking.duration_hours;

      const { data, error } = await supabase
        .from('facility_bookings')
        .insert({
          ...booking,
          rate_per_hour: facility.price_per_hour,
          total_amount: totalAmount,
          created_by: (await supabase.auth.getUser()).data.user?.id
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Facility booking created successfully",
      });

      return data;
    } catch (error) {
      console.error('Error creating facility booking:', error);
      toast({
        title: "Error",
        description: "Failed to create facility booking",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    createRoomBooking,
    createFacilityBooking,
    loading
  };
}