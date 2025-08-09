import { useState, useEffect } from "react";
import { useMenuItems } from "./useMenuItems";
import { useRoomsAndFacilities } from "./useRoomsAndFacilities";
import { ServiceItemType } from "@/components/pos/ServiceItem";

export function useAllServices() {
  const { menuItems, categories: menuCategories, loading: menuLoading } = useMenuItems();
  const { rooms, facilities, loading: servicesLoading } = useRoomsAndFacilities();
  
  const [allServices, setAllServices] = useState<ServiceItemType[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [foodCategories, setFoodCategories] = useState<string[]>([]);
  useEffect(() => {
    const services: ServiceItemType[] = [];
    const allCategories = new Set<string>();

    // Add menu items - group under "Foods"
    menuItems.forEach(item => {
      services.push({
        ...item,
        category: 'Foods',
        food_category: item.category,
        service_type: 'per_item'
      });
      allCategories.add('Foods');
    });

    // Add rooms
    rooms.forEach(room => {
      services.push({
        id: room.id,
        name: `Room ${room.room_number}`,
        price: room.price_per_night,
        category: 'Rooms',
        type: room.room_type,
        description: room.description,
        available: room.status === 'available',
        service_type: 'per_night'
      });
      allCategories.add('Rooms');
    });

    // Add facilities
    facilities.forEach(facility => {
      services.push({
        id: facility.id,
        name: facility.name,
        price: facility.price_per_hour,
        category: 'Facilities',
        type: facility.facility_type,
        description: facility.description,
        available: facility.available,
        service_type: 'per_hour'
      });
      allCategories.add('Facilities');
    });

    setAllServices(services);
    setCategories(['Foods', 'Rooms', 'Facilities']);
    setFoodCategories(menuCategories);
  }, [menuItems, rooms, facilities]);

  return {
    services: allServices,
    categories,
    foodCategories,
    loading: menuLoading || servicesLoading
  };
}