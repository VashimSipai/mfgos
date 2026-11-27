-- ============================================================================
-- MFGOS: Phase 2 Manufacturing Core Migration
-- Migration: 20261014000003_phase2_manufacturing_core.sql
-- Description: BOM hierarchy, routings, production orders, WIP & defect tracking
-- ============================================================================

-- 1. Custom Types for Phase 2
DO $$ BEGIN
    CREATE TYPE production_order_status_enum AS ENUM (
        'DRAFT',
        'PLANNED',
        'RELEASED',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_priority_enum AS ENUM (
        'NORMAL',
        'HIGH',
        'URGENT'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE defect_category_enum AS ENUM (
        'DIMENSION_OUT_OF_SPEC',
        'TOOL_WEAR',
        'SURFACE_DEFECT',
        'MATERIAL_POROSITY',
        'OPERATOR_ERROR',
        'SETUP_PART'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Bill of Materials (BOM)
CREATE TABLE IF NOT EXISTS bill_of_materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    product_item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    bom_code VARCHAR(64) NOT NULL,
    version VARCHAR(16) NOT NULL DEFAULT '1.0',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_bom_code_org UNIQUE (organization_id, bom_code, version)
);

CREATE TABLE IF NOT EXISTS bom_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bom_id UUID NOT NULL REFERENCES bill_of_materials(id) ON DELETE CASCADE,
    component_item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    quantity_per_unit NUMERIC(14, 4) NOT NULL CHECK (quantity_per_unit > 0),
    scrap_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (scrap_percentage >= 0),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Manufacturing Routings
CREATE TABLE IF NOT EXISTS routings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    product_item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(16) NOT NULL DEFAULT '1.0',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_routing_code_org UNIQUE (organization_id, code, version)
);

CREATE TABLE IF NOT EXISTS routing_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    routing_id UUID NOT NULL REFERENCES routings(id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL CHECK (sequence_order > 0),
    operation_id UUID NOT NULL REFERENCES operations(id) ON DELETE RESTRICT,
    work_center_id UUID NOT NULL REFERENCES work_centers(id) ON DELETE RESTRICT,
    setup_time_mins INTEGER NOT NULL DEFAULT 0 CHECK (setup_time_mins >= 0),
    cycle_time_mins INTEGER NOT NULL CHECK (cycle_time_mins > 0),
    required_role user_role_type NOT NULL DEFAULT 'PROD_OPERATOR',
    instructions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_routing_seq UNIQUE (routing_id, sequence_order)
);

-- 4. Production Orders
CREATE TABLE IF NOT EXISTS production_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    plant_id UUID NOT NULL REFERENCES plants(id) ON DELETE RESTRICT,
    order_number VARCHAR(64) NOT NULL,
    product_item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    bom_id UUID NOT NULL REFERENCES bill_of_materials(id) ON DELETE RESTRICT,
    routing_id UUID NOT NULL REFERENCES routings(id) ON DELETE RESTRICT,
    target_quantity INTEGER NOT NULL CHECK (target_quantity > 0),
    completed_quantity INTEGER NOT NULL DEFAULT 0 CHECK (completed_quantity >= 0),
    scrap_quantity INTEGER NOT NULL DEFAULT 0 CHECK (scrap_quantity >= 0),
    status production_order_status_enum NOT NULL DEFAULT 'PLANNED',
    priority order_priority_enum NOT NULL DEFAULT 'NORMAL',
    batch_lot_number VARCHAR(128) NOT NULL,
    start_date DATE NOT NULL,
    due_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_prod_order_num UNIQUE (organization_id, order_number)
);

-- 5. Production Order Operations (Shop Floor WIP)
CREATE TABLE IF NOT EXISTS production_order_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    production_order_id UUID NOT NULL REFERENCES production_orders(id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL,
    operation_id UUID NOT NULL REFERENCES operations(id) ON DELETE RESTRICT,
    work_center_id UUID NOT NULL REFERENCES work_centers(id) ON DELETE RESTRICT,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RUNNING', 'COMPLETED')),
    completed_qty INTEGER NOT NULL DEFAULT 0 CHECK (completed_qty >= 0),
    scrap_qty INTEGER NOT NULL DEFAULT 0 CHECK (scrap_qty >= 0),
    defect_reason defect_category_enum,
    operator_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- 6. Defect Scrap Logs
CREATE TABLE IF NOT EXISTS defect_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    production_order_id UUID NOT NULL REFERENCES production_orders(id) ON DELETE CASCADE,
    operation_id UUID NOT NULL REFERENCES operations(id) ON DELETE RESTRICT,
    defect_reason defect_category_enum NOT NULL,
    scrap_qty INTEGER NOT NULL CHECK (scrap_qty > 0),
    reported_by UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

ALTER TABLE bill_of_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE bom_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE routings ENABLE ROW LEVEL SECURITY;
ALTER TABLE routing_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_order_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE defect_logs ENABLE ROW LEVEL SECURITY;

-- Tenant Isolation RLS Policies
CREATE POLICY "bom_tenant_isolation" ON bill_of_materials
    FOR ALL USING (organization_id = (SELECT organization_id FROM user_profiles WHERE id = auth.uid()));

CREATE POLICY "routings_tenant_isolation" ON routings
    FOR ALL USING (organization_id = (SELECT organization_id FROM user_profiles WHERE id = auth.uid()));

CREATE POLICY "prod_orders_tenant_isolation" ON production_orders
    FOR ALL USING (organization_id = (SELECT organization_id FROM user_profiles WHERE id = auth.uid()));

-- ============================================================================
-- Phase 2 Demonstration Seed Data
-- ============================================================================

-- Seed BOM for Industrial Helical Gear
INSERT INTO bill_of_materials (id, organization_id, product_item_id, bom_code, version, is_active)
VALUES (
    'f0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'e0000000-0000-0000-0000-000000000001', -- FG-GEAR-01
    'BOM-GEAR-REV-B',
    '2.1',
    true
) ON CONFLICT DO NOTHING;

-- Seed Routing for Industrial Helical Gear
INSERT INTO routings (id, organization_id, product_item_id, code, name, version, is_active)
VALUES (
    'f1000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'e0000000-0000-0000-0000-000000000001',
    'RT-GEAR-MOD4',
    'Precision Helical Gear Machining Route',
    '1.4',
    true
) ON CONFLICT DO NOTHING;
