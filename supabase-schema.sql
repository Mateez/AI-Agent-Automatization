-- =========================================================================
-- Supabase SQL schema for the stroller shop order backend
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- =========================================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- -------------------------------------------
-- Orders table
-- -------------------------------------------
create table if not exists orders (
  id              uuid primary key default uuid_generate_v4(),
  order_number    text not null unique,
  status          text not null default 'new',

  -- Customer info
  customer_first_name text not null,
  customer_last_name  text not null,
  customer_email      text not null,
  customer_phone      text not null,

  -- Shipping address
  shipping_street   text not null,
  shipping_city     text not null,
  shipping_zip      text not null,
  shipping_country  text not null,

  -- Totals
  subtotal  numeric(10,2) not null default 0,
  shipping  numeric(10,2) not null default 0,
  total     numeric(10,2) not null default 0,

  -- Optional
  note       text,
  created_at timestamptz not null default now()
);

-- -------------------------------------------
-- Order items table
-- -------------------------------------------
create table if not exists order_items (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid not null references orders(id) on delete cascade,
  product_id  text not null,
  product_name text not null,
  quantity    integer not null default 1,
  unit_price  numeric(10,2) not null default 0,
  line_total  numeric(10,2) not null default 0,
  created_at  timestamptz not null default now()
);

-- Index for fast lookup by order
create index if not exists idx_order_items_order_id on order_items(order_id);

-- Index for order status queries
create index if not exists idx_orders_status on orders(status);

-- -------------------------------------------
-- Row Level Security (RLS)
-- The API uses the service-role key which bypasses RLS,
-- but we enable it so direct client access is blocked.
-- -------------------------------------------
alter table orders enable row level security;
alter table order_items enable row level security;

-- No policies = no public access (service-role key bypasses RLS)
