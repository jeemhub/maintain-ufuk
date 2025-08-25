/*
  # Ufuk Al Basra Maintenance System Database Schema

  1. New Tables
    - `items`
      - `id` (uuid, primary key, auto-generated)
      - `name` (text, required)
      - `image` (text, image URL)
      - `status` (text, nullable, values: 'faulty', 'working', 'repaired')
      - `number` (integer, editable)
      - `owner` (text, editable)
      - `type` (enum, values: 'tool', 'term', 'inv', 'ups', 'button', 'other')
      - `available` (boolean, true = available)
      - `phone` (text, nullable, editable)
      - `note` (text, nullable, editable)
      - `created_at` (timestamp, auto-generated)
    - `logs`
      - `id` (uuid, primary key, auto-generated)
      - `action` (text, values: 'Add', 'Edit', 'Delete')
      - `item_id` (uuid, foreign key to items)
      - `changes` (json, changed fields and values)
      - `timestamp` (timestamp, auto-generated)

  2. Security
    - Enable RLS on both tables
    - Add policies for public access (single-user system initially)

  3. Storage
    - Create storage bucket for item images
    - Set up public access policy for images
*/

-- Create custom type for item types
CREATE TYPE item_type AS ENUM ('tool', 'term', 'inv', 'ups', 'button', 'other');

-- Create items table
CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  image text DEFAULT '',
  status text CHECK (status IS NULL OR status IN ('faulty', 'working', 'repaired')),
  number integer DEFAULT 0,
  owner text DEFAULT '',
  type item_type NOT NULL DEFAULT 'other',
  available boolean DEFAULT true,
  phone text,
  note text,
  created_at timestamptz DEFAULT now()
);

-- Create logs table for audit trail
CREATE TABLE IF NOT EXISTS logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL CHECK (action IN ('Add', 'Edit', 'Delete')),
  item_id uuid,
  changes json DEFAULT '{}',
  timestamp timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (single-user system)
CREATE POLICY "Allow public access to items"
  ON items
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public access to logs"
  ON logs
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
CREATE INDEX IF NOT EXISTS idx_items_available ON items(available);
CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at);
CREATE INDEX IF NOT EXISTS idx_logs_item_id ON logs(item_id);
CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON logs(timestamp);

-- Create storage bucket for images
INSERT INTO storage.buckets (id, name, public)
VALUES ('item-images', 'item-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for public access to images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'item-images');

CREATE POLICY "Anyone can upload an item image"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'item-images');

CREATE POLICY "Anyone can update item images"
ON storage.objects FOR UPDATE
TO public
USING (bucket_id = 'item-images');

CREATE POLICY "Anyone can delete item images"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'item-images');