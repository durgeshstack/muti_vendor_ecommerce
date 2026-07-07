import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    -- 1. BRANDS TABLE
    CREATE TABLE brands (
        id SERIAL PRIMARY KEY,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE,
        name VARCHAR(150) NOT NULL UNIQUE,
        slug VARCHAR(150) NOT NULL UNIQUE,
        logo VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        is_deleted BOOLEAN DEFAULT FALSE
    );

    CREATE INDEX idx_brands_shop ON brands(shop_id);
    CREATE INDEX idx_brands_slug ON brands(slug);

    -- 2. PRODUCTS TABLE
    CREATE TABLE products (
        id SERIAL PRIMARY KEY,
        shop_id INT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
        brand_id INT REFERENCES brands(id) ON DELETE SET NULL,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        is_deleted BOOLEAN DEFAULT FALSE
    );

    CREATE INDEX idx_products_shop ON products(shop_id);
    CREATE INDEX idx_products_brand ON products(brand_id);
    CREATE INDEX idx_products_slug ON products(slug);
    CREATE INDEX idx_products_active ON products(is_active) WHERE is_active = TRUE;

    -- 3. CATEGORIES TABLE
    CREATE TABLE categories (
        id SERIAL PRIMARY KEY,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE,
        parent_id INT REFERENCES categories(id) ON DELETE SET NULL,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) NOT NULL,
        description TEXT,
        is_deleted BOOLEAN DEFAULT FALSE
    );

    CREATE INDEX idx_categories_slug ON categories(slug);
    CREATE INDEX idx_categories_parent ON categories(parent_id);

    -- 4. PRODUCT_CATEGORIES
    CREATE TABLE product_categories (
        product_id INT REFERENCES products(id) ON DELETE CASCADE,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE,
        category_id INT REFERENCES categories(id) ON DELETE CASCADE,
        PRIMARY KEY (product_id, category_id)
    );

    CREATE INDEX idx_product_categories_category ON product_categories(category_id);

    -- 5. PRODUCT_VARIANTS TABLE
    CREATE TABLE product_variants (
        id SERIAL PRIMARY KEY,
        product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE,
        sku VARCHAR(100) NOT NULL,
        price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
        compare_at_price NUMERIC(12, 2) CHECK (compare_at_price >= price),
        stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
        weight_grams INT, 
        is_default BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        is_deleted BOOLEAN DEFAULT FALSE
    );

    CREATE INDEX idx_variants_product_id ON product_variants(product_id);
    CREATE INDEX idx_variants_sku ON product_variants(sku);
    CREATE INDEX idx_variants_price ON product_variants(price);

    -- 6. ATTRIBUTES MASTER TABLE
    CREATE TABLE attributes (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE,
        is_deleted BOOLEAN DEFAULT FALSE,
        UNIQUE ( name)
    );

    CREATE INDEX idx_attributes_shop ON attributes(shop_id);
    CREATE INDEX idx_attributes_global ON attributes(is_global);

    -- 7. ATTRIBUTE VALUES TABLE
    CREATE TABLE attribute_values (
        id SERIAL PRIMARY KEY,
        attribute_id INT NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE,
        value VARCHAR(100) NOT NULL,
        is_deleted BOOLEAN DEFAULT FALSE,
        UNIQUE (attribute_id, value)
    );

    CREATE INDEX idx_attribute_values_master ON attribute_values(attribute_id);
    CREATE INDEX idx_attribute_values_shop ON attribute_values(shop_id);
    CREATE INDEX idx_attribute_values_global ON attribute_values(is_global);

    -- 8. VARIANT_ATTRIBUTE_VALUES
    CREATE TABLE variant_attribute_values (
        variant_id INT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
        attribute_value_id INT NOT NULL REFERENCES attribute_values(id) ON DELETE CASCADE,
        PRIMARY KEY (variant_id, attribute_value_id),
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        is_global BOOLEAN DEFAULT FALSE
    );

    CREATE INDEX idx_variant_attr_value_id ON variant_attribute_values(attribute_value_id);

    -- 9. PRODUCT_IMAGES TABLE
    CREATE TABLE product_images (
        id SERIAL PRIMARY KEY,
        shop_id INT REFERENCES shops(id) ON DELETE CASCADE,
        
        product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        variant_id INT REFERENCES product_variants(id) ON DELETE SET NULL,
        image_url TEXT NOT NULL,
        alt_text VARCHAR(255),
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        is_deleted BOOLEAN DEFAULT FALSE
    );

    CREATE INDEX idx_images_product ON product_images(product_id, sort_order);
    CREATE INDEX idx_images_variant ON product_images(variant_id) WHERE variant_id IS NOT NULL;
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    DROP TABLE IF EXISTS product_images CASCADE;
    DROP TABLE IF EXISTS variant_attribute_values CASCADE;
    DROP TABLE IF EXISTS attribute_values CASCADE;
    DROP TABLE IF EXISTS attributes CASCADE;
    DROP TABLE IF EXISTS product_variants CASCADE;
    DROP TABLE IF EXISTS product_categories CASCADE;
    DROP TABLE IF EXISTS categories CASCADE;
    DROP TABLE IF EXISTS products CASCADE;
    DROP TABLE IF EXISTS brands CASCADE;
  `);
}

