import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Bed, Plus, Pencil, Trash2, Users, Wifi, Tv, Wind, Coffee, Dumbbell, Waves } from "lucide-react";

interface Room {
  id: string;
  room_number: string;
  room_type: 'single' | 'twin' | 'triple' | 'executive';
  floor_number: number;
  price_per_night: number;
  max_occupancy: number;
  amenities: string[];
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  description: string;
}

interface Facility {
  id: string;
  name: string;
  facility_type: 'swimming_pool' | 'conference_room' | 'gym' | 'spa';
  capacity: number;
  price_per_hour: number;
  description: string;
  amenities: string[];
  available: boolean;
}

const amenityIcons: Record<string, any> = {
  wifi: Wifi,
  tv: Tv,
  ac: Wind,
  mini_fridge: Coffee,
  gym: Dumbbell,
  pool: Waves,
};

export function RoomManagement() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);
  const [facilityDialogOpen, setFacilityDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const { toast } = useToast();

  const [roomForm, setRoomForm] = useState({
    room_number: "",
    room_type: "single" as 'single' | 'twin' | 'triple' | 'executive',
    floor_number: "",
    price_per_night: "",
    max_occupancy: "",
    amenities: [] as string[],
    status: "available" as 'available' | 'occupied' | 'maintenance' | 'reserved',
    description: ""
  });

  const [facilityForm, setFacilityForm] = useState({
    name: "",
    facility_type: "conference_room" as 'swimming_pool' | 'conference_room' | 'gym' | 'spa',
    capacity: "",
    price_per_hour: "",
    description: "",
    amenities: [] as string[],
    available: true
  });

  const roomTypes = [
    { value: "single", label: "Single Room" },
    { value: "twin", label: "Twin Room" },
    { value: "triple", label: "Triple Room" },
    { value: "executive", label: "Executive Suite" }
  ];

  const roomStatuses = [
    { value: "available", label: "Available", variant: "default" },
    { value: "occupied", label: "Occupied", variant: "destructive" },
    { value: "maintenance", label: "Maintenance", variant: "secondary" },
    { value: "reserved", label: "Reserved", variant: "outline" }
  ];

  const facilityTypes = [
    { value: "swimming_pool", label: "Swimming Pool" },
    { value: "conference_room", label: "Conference Room" },
    { value: "gym", label: "Gym" },
    { value: "spa", label: "Spa" }
  ];

  const availableAmenities = [
    "wifi", "tv", "ac", "mini_fridge", "work_desk", "balcony", 
    "premium_bathroom", "sofa", "projector", "video_conference",
    "catering_service", "whiteboard", "cardio_equipment", "weights",
    "personal_trainer", "poolside_bar", "loungers", "lifeguard"
  ];

  useEffect(() => {
    Promise.all([fetchRooms(), fetchFacilities()]);
  }, []);

  const fetchRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('room_number', { ascending: true });

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch rooms",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchFacilities = async () => {
    try {
      const { data, error } = await supabase
        .from('facilities')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setFacilities(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch facilities",
        variant: "destructive",
      });
    }
  };

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const roomData = {
        room_number: roomForm.room_number,
        room_type: roomForm.room_type,
        floor_number: parseInt(roomForm.floor_number),
        price_per_night: parseFloat(roomForm.price_per_night),
        max_occupancy: parseInt(roomForm.max_occupancy),
        amenities: roomForm.amenities,
        status: roomForm.status,
        description: roomForm.description
      };

      if (editingRoom) {
        const { error } = await supabase
          .from('rooms')
          .update(roomData)
          .eq('id', editingRoom.id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Room updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('rooms')
          .insert([roomData]);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Room created successfully",
        });
      }

      setRoomDialogOpen(false);
      resetRoomForm();
      fetchRooms();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save room",
        variant: "destructive",
      });
    }
  };

  const handleFacilitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const facilityData = {
        name: facilityForm.name,
        facility_type: facilityForm.facility_type,
        capacity: parseInt(facilityForm.capacity),
        price_per_hour: parseFloat(facilityForm.price_per_hour),
        description: facilityForm.description,
        amenities: facilityForm.amenities,
        available: facilityForm.available
      };

      if (editingFacility) {
        const { error } = await supabase
          .from('facilities')
          .update(facilityData)
          .eq('id', editingFacility.id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Facility updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('facilities')
          .insert([facilityData]);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Facility created successfully",
        });
      }

      setFacilityDialogOpen(false);
      resetFacilityForm();
      fetchFacilities();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save facility",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFacility = async (id: string) => {
    try {
      const confirmDelete = window.confirm("Delete this facility? This action cannot be undone.");
      if (!confirmDelete) return;
      const { error } = await supabase
        .from('facilities')
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast({
        title: "Deleted",
        description: "Facility deleted successfully",
      });
      fetchFacilities();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete facility",
        variant: "destructive",
      });
    }
  };


  const resetRoomForm = () => {
    setRoomForm({
      room_number: "",
      room_type: "single",
      floor_number: "",
      price_per_night: "",
      max_occupancy: "",
      amenities: [],
      status: "available",
      description: ""
    });
    setEditingRoom(null);
  };

  const resetFacilityForm = () => {
    setFacilityForm({
      name: "",
      facility_type: "conference_room",
      capacity: "",
      price_per_hour: "",
      description: "",
      amenities: [],
      available: true
    });
    setEditingFacility(null);
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Room & Facility Management</h2>
        <p className="text-muted-foreground">Manage hotel rooms and facilities</p>
      </div>

      <Tabs defaultValue="rooms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rooms">Rooms</TabsTrigger>
          <TabsTrigger value="facilities">Facilities</TabsTrigger>
        </TabsList>

        <TabsContent value="rooms" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Hotel Rooms</h3>
            <Dialog open={roomDialogOpen} onOpenChange={setRoomDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetRoomForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Room
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingRoom ? "Edit Room" : "Add New Room"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleRoomSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="room_number">Room Number</Label>
                      <Input
                        id="room_number"
                        value={roomForm.room_number}
                        onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Room Type</Label>
                      <Select value={roomForm.room_type} onValueChange={(value: any) => setRoomForm({ ...roomForm, room_type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roomTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="floor_number">Floor</Label>
                      <Input
                        id="floor_number"
                        type="number"
                        value={roomForm.floor_number}
                        onChange={(e) => setRoomForm({ ...roomForm, floor_number: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max_occupancy">Max Occupancy</Label>
                      <Input
                        id="max_occupancy"
                        type="number"
                        value={roomForm.max_occupancy}
                        onChange={(e) => setRoomForm({ ...roomForm, max_occupancy: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price_per_night">Price per Night ($)</Label>
                    <Input
                      id="price_per_night"
                      type="number"
                      step="0.01"
                      value={roomForm.price_per_night}
                      onChange={(e) => setRoomForm({ ...roomForm, price_per_night: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={roomForm.status} onValueChange={(value: any) => setRoomForm({ ...roomForm, status: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roomStatuses.map((status) => (
                          <SelectItem key={status.value} value={status.value}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={roomForm.description}
                      onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setRoomDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingRoom ? "Update" : "Create"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <Card key={room.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center">
                        <Bed className="h-4 w-4 mr-2" />
                        Room {room.room_number}
                      </CardTitle>
                      <CardDescription>
                        {roomTypes.find(t => t.value === room.room_type)?.label} - Floor {room.floor_number}
                      </CardDescription>
                    </div>
                    <Badge variant={roomStatuses.find(s => s.value === room.status)?.variant as any}>
                      {roomStatuses.find(s => s.value === room.status)?.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Price per night:</span>
                      <span className="font-semibold">${room.price_per_night}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Max occupancy:</span>
                      <span className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {room.max_occupancy}
                      </span>
                    </div>
                    {room.description && (
                      <p className="text-sm text-muted-foreground">{room.description}</p>
                    )}
                    <div className="flex justify-end space-x-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingRoom(room);
                          setRoomForm({
                            room_number: room.room_number,
                            room_type: room.room_type,
                            floor_number: room.floor_number.toString(),
                            price_per_night: room.price_per_night.toString(),
                            max_occupancy: room.max_occupancy.toString(),
                            amenities: room.amenities || [],
                            status: room.status,
                            description: room.description || ""
                          });
                          setRoomDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="facilities" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Hotel Facilities</h3>
            <Dialog open={facilityDialogOpen} onOpenChange={setFacilityDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetFacilityForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Facility
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingFacility ? "Edit Facility" : "Add New Facility"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFacilitySubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="facility_name">Name</Label>
                    <Input
                      id="facility_name"
                      value={facilityForm.name}
                      onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Facility Type</Label>
                    <Select value={facilityForm.facility_type} onValueChange={(value: any) => setFacilityForm({ ...facilityForm, facility_type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {facilityTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Capacity</Label>
                      <Input
                        id="capacity"
                        type="number"
                        value={facilityForm.capacity}
                        onChange={(e) => setFacilityForm({ ...facilityForm, capacity: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price_per_hour">Price per Hour ($)</Label>
                      <Input
                        id="price_per_hour"
                        type="number"
                        step="0.01"
                        value={facilityForm.price_per_hour}
                        onChange={(e) => setFacilityForm({ ...facilityForm, price_per_hour: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="facility_description">Description</Label>
                    <Textarea
                      id="facility_description"
                      value={facilityForm.description}
                      onChange={(e) => setFacilityForm({ ...facilityForm, description: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setFacilityDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingFacility ? "Update" : "Create"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {facilities.map((facility) => (
              <Card key={facility.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{facility.name}</CardTitle>
                      <CardDescription>
                        {facilityTypes.find(t => t.value === facility.facility_type)?.label}
                      </CardDescription>
                    </div>
                    <Badge variant={facility.available ? "default" : "secondary"}>
                      {facility.available ? "Available" : "Unavailable"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Capacity:</span>
                      <span className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {facility.capacity}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Price per hour:</span>
                      <span className="font-semibold">${facility.price_per_hour}</span>
                    </div>
                    {facility.description && (
                      <p className="text-sm text-muted-foreground">{facility.description}</p>
                    )}
                    <div className="flex justify-end space-x-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingFacility(facility);
                          setFacilityForm({
                            name: facility.name,
                            facility_type: facility.facility_type,
                            capacity: facility.capacity.toString(),
                            price_per_hour: facility.price_per_hour.toString(),
                            description: facility.description || "",
                            amenities: facility.amenities || [],
                            available: facility.available
                          });
                          setFacilityDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteFacility(facility.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}