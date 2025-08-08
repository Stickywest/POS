
-- Modify order_items table to support rooms, facilities, and menu items
-- Remove the existing foreign key constraint
ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS order_items_menu_item_id_fkey;

-- Rename menu_item_id to item_id for clarity
ALTER TABLE public.order_items RENAME COLUMN menu_item_id TO item_id;

-- Add item_type column to distinguish between menu items, rooms, and facilities
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS item_type text NOT NULL DEFAULT 'menu_item';

-- Add check constraint to ensure valid item_type values
ALTER TABLE public.order_items ADD CONSTRAINT order_items_item_type_check 
CHECK (item_type IN ('menu_item', 'room', 'facility'));

-- Create conditional foreign key constraints using triggers instead of foreign keys
-- since we need different tables based on item_type

CREATE OR REPLACE FUNCTION validate_order_item_reference()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.item_type = 'menu_item' THEN
    IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE id = NEW.item_id) THEN
      RAISE EXCEPTION 'Invalid menu_item_id: %', NEW.item_id;
    END IF;
  ELSIF NEW.item_type = 'room' THEN
    IF NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = NEW.item_id) THEN
      RAISE EXCEPTION 'Invalid room_id: %', NEW.item_id;
    END IF;
  ELSIF NEW.item_type = 'facility' THEN
    IF NOT EXISTS (SELECT 1 FROM public.facilities WHERE id = NEW.item_id) THEN
      RAISE EXCEPTION 'Invalid facility_id: %', NEW.item_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to validate references
DROP TRIGGER IF EXISTS validate_order_item_reference_trigger ON public.order_items;
CREATE TRIGGER validate_order_item_reference_trigger
  BEFORE INSERT OR UPDATE ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION validate_order_item_reference();
