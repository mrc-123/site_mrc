-- ============================================================
-- Migration 003
-- Unit Templates + Project Units + Project Assets Integration
-- ============================================================
--
-- الهيكل:
-- projects
--   ├── unit_templates
--   │      └── project_units
--   │
--   └── project_assets
--          ├── project
--          ├── unit_template
--          └── project_unit
--
-- ملاحظات:
-- 1. مواصفات الوحدة المشتركة تحفظ فـي unit_templates.
-- 2. كل وحدة حقـيقـية تحفظ فـي project_units.
-- 3. السعر الفعلي يمكن تخصيصه لكل وحدة.
-- 4. سعر المتر يحسب فـي الـ View وليس Generated Column.
-- 5. الميديا تستمر فـي نفس جدول project_assets.
-- ============================================================


-- ============================================================
-- ★ 1. جدول نماذج الوحدات
-- ============================================================

CREATE TABLE IF NOT EXISTS unit_templates (
    id                      BIGSERIAL PRIMARY KEY,

    -- المشروع
    project_id              BIGINT NOT NULL
        REFERENCES projects(id)
        ON DELETE CASCADE,

    -- البيانات الأساسية
    title                   VARCHAR(255) NOT NULL,
    code                    VARCHAR(50) NOT NULL,

    unit_type               VARCHAR(40) NOT NULL DEFAULT 'apartment',

    status                  VARCHAR(20) NOT NULL DEFAULT 'active',

    -- ========================================================
    -- المواصفات
    -- ========================================================

    bedrooms_count          SMALLINT NOT NULL DEFAULT 0,
    bathrooms_count         SMALLINT NOT NULL DEFAULT 0,

    built_up_area_sqm       DECIMAL(12,2),
    net_area_sqm            DECIMAL(12,2),

    -- عدد مستويات النموذج
    -- 1 = وحدة عادية
    -- 2 = دوبلكس
    -- 3 = تريبلكس
    floor_count_template    SMALLINT NOT NULL DEFAULT 1,

    -- ========================================================
    -- المميزات
    -- ========================================================

    has_parking             BOOLEAN NOT NULL DEFAULT FALSE,
    has_balcony             BOOLEAN NOT NULL DEFAULT FALSE,
    has_garden              BOOLEAN NOT NULL DEFAULT FALSE,
    has_maid_room           BOOLEAN NOT NULL DEFAULT FALSE,
    has_storage             BOOLEAN NOT NULL DEFAULT FALSE,
    has_swimming_pool       BOOLEAN NOT NULL DEFAULT FALSE,
    has_roof_terrace        BOOLEAN NOT NULL DEFAULT FALSE,
    has_elevator_access     BOOLEAN NOT NULL DEFAULT FALSE,
    has_furniture           BOOLEAN NOT NULL DEFAULT FALSE,

    -- ========================================================
    -- الاتجاه
    -- ========================================================

    orientation             VARCHAR(30),

    -- ========================================================
    -- السعر الأساسي
    -- ========================================================

    base_price              BIGINT NOT NULL DEFAULT 0,
    currency                VARCHAR(10) NOT NULL DEFAULT 'SAR',

    -- ========================================================
    -- الوصف
    -- ========================================================

    short_description       VARCHAR(500),
    description             TEXT,

    -- ========================================================
    -- العرض والترتيب
    -- ========================================================

    sort_order              INTEGER NOT NULL DEFAULT 0,

    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- ========================================================
    -- Constraints
    -- ========================================================

    -- لا يتكرر نفس الكود داخل المشروع
    CONSTRAINT uq_unit_template_project_code
        UNIQUE (project_id, code),

    -- هذا القـيد نحتاجه لاحقاً لضمان أن الوحدة والقالب
    -- ينتميان لنفس المشروع
    CONSTRAINT uq_unit_template_project_id_id
        UNIQUE (project_id, id),

    -- نوع الوحدة
    CONSTRAINT chk_unit_template_type
        CHECK (
            unit_type IN (
                'apartment',
                'duplex',
                'triplex',
                'villa',
                'townhouse',
                'penthouse',
                'studio',
                'office',
                'shop',
                'warehouse',
                'chalet',
                'land'
            )
        ),

    -- حالة النموذج
    CONSTRAINT chk_unit_template_status
        CHECK (
            status IN (
                'active',
                'inactive',
                'archived'
            )
        ),

    -- الاتجاه
    CONSTRAINT chk_unit_template_orientation
        CHECK (
            orientation IS NULL
            OR orientation IN (
                'north',
                'south',
                'east',
                'west',
                'north_east',
                'north_west',
                'south_east',
                'south_west',
                '360'
            )
        ),

    -- الأعداد لا تكون سالبة
    CONSTRAINT chk_unit_template_bedrooms
        CHECK (bedrooms_count >= 0),

    CONSTRAINT chk_unit_template_bathrooms
        CHECK (bathrooms_count >= 0),

    CONSTRAINT chk_unit_template_floor_count
        CHECK (floor_count_template >= 1),

    -- المساحات
    CONSTRAINT chk_unit_template_built_area
        CHECK (
            built_up_area_sqm IS NULL
            OR built_up_area_sqm > 0
        ),

    CONSTRAINT chk_unit_template_net_area
        CHECK (
            net_area_sqm IS NULL
            OR net_area_sqm > 0
        ),

    -- السعر
    CONSTRAINT chk_unit_template_base_price
        CHECK (base_price >= 0)
);


-- ============================================================
-- ★ 2. فهارس unit_templates
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_unit_templates_project
    ON unit_templates(project_id);

CREATE INDEX IF NOT EXISTS idx_unit_templates_project_type
    ON unit_templates(project_id, unit_type);

CREATE INDEX IF NOT EXISTS idx_unit_templates_project_status
    ON unit_templates(project_id, status);

CREATE INDEX IF NOT EXISTS idx_unit_templates_sort
    ON unit_templates(project_id, sort_order);


-- ============================================================
-- ★ 3. Trigger updated_at لنماذج الوحدات
-- ============================================================

DROP TRIGGER IF EXISTS set_timestamp_unit_templates
    ON unit_templates;

CREATE TRIGGER set_timestamp_unit_templates
    BEFORE UPDATE ON unit_templates
    FOR EACH ROW
    EXECUTE FUNCTION set_timestamp();


-- ============================================================
-- ★ 4. جدول الوحدات الفعلية
-- ============================================================

CREATE TABLE IF NOT EXISTS project_units (
    id                      BIGSERIAL PRIMARY KEY,

    -- ========================================================
    -- العلاقات
    -- ========================================================

    project_id              BIGINT NOT NULL
        REFERENCES projects(id)
        ON DELETE CASCADE,

    template_id             BIGINT NOT NULL,

    -- ========================================================
    -- تعريف الوحدة
    -- ========================================================

    unit_number             VARCHAR(50) NOT NULL,

    -- مثال:
    -- Building A
    -- Block B
    -- Tower 1
    building_name           VARCHAR(100),

    -- 0 = أرضي
    -- 1 = الأول
    -- 2 = الثاني...
    -- يمكن استخدام -1 للقبو إذا احتجنا
    floor_number            SMALLINT NOT NULL DEFAULT 0,

    -- ترتيب الوحدة داخل الدور
    unit_sequence_in_floor  SMALLINT,

    -- ========================================================
    -- حالة الوحدة
    -- ========================================================

    status                  VARCHAR(30)
                            NOT NULL
                            DEFAULT 'available',

    -- available
    -- reserved
    -- sold
    -- under_construction
    -- delivered
    -- rented
    -- off_market
    -- cancelled

    -- ========================================================
    -- السعر
    -- ========================================================

    -- إذا NULL يستخدم base_price من النموذج
    listing_price           BIGINT,

    currency                VARCHAR(10)
                            NOT NULL
                            DEFAULT 'SAR',

    -- ملاحظة:
    -- price_per_sqm لا نخزنه هنا.
    -- يتم حسابه داخل الـ View.

    -- ========================================================
    -- بيانات العميل الحالية
    -- ========================================================
    --
    -- هذه الحقول مناسبة حالياً للعرض السريع.
    -- لاحقاً يمكن نقل عمليات الحجز/البيع إلى جداول مستقلة.
    -- ========================================================

    customer_name           VARCHAR(255),
    customer_phone          VARCHAR(50),
    customer_email          VARCHAR(255),

    reservation_date        DATE,
    sale_date               DATE,

    expected_delivery_date  DATE,
    actual_delivery_date    DATE,

    -- ========================================================
    -- معلومات إضافـية
    -- ========================================================

    notes                   TEXT,

    is_featured             BOOLEAN NOT NULL DEFAULT FALSE,

    sort_order              INTEGER NOT NULL DEFAULT 0,

    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- ========================================================
    -- Constraints
    -- ========================================================

    -- رقم الوحدة لا يتكرر داخل المشروع
    CONSTRAINT uq_project_unit_number
        UNIQUE (project_id, unit_number),

    -- مهم جداً:
    -- يمنع ربط وحدة فـي مشروع بقالب تابع لمشروع آخر
    CONSTRAINT fk_project_unit_template_same_project
        FOREIGN KEY (project_id, template_id)
        REFERENCES unit_templates(project_id, id)
        ON DELETE RESTRICT,

    -- حالة الوحدة
    CONSTRAINT chk_project_unit_status
        CHECK (
            status IN (
                'available',
                'reserved',
                'sold',
                'under_construction',
                'delivered',
                'rented',
                'off_market',
                'cancelled'
            )
        ),

    -- السعر
    CONSTRAINT chk_project_unit_price
        CHECK (
            listing_price IS NULL
            OR listing_price >= 0
        ),

    -- ترتيب الوحدة داخل الدور
    CONSTRAINT chk_project_unit_sequence
        CHECK (
            unit_sequence_in_floor IS NULL
            OR unit_sequence_in_floor > 0
        ),

    -- التواريخ
    CONSTRAINT chk_project_unit_delivery_dates
        CHECK (
            actual_delivery_date IS NULL
            OR expected_delivery_date IS NULL
            OR actual_delivery_date >= expected_delivery_date
        )
);


-- ============================================================
-- ★ 5. فهارس project_units
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_project_units_project
    ON project_units(project_id);

CREATE INDEX IF NOT EXISTS idx_project_units_template
    ON project_units(template_id);

CREATE INDEX IF NOT EXISTS idx_project_units_project_status
    ON project_units(project_id, status);

CREATE INDEX IF NOT EXISTS idx_project_units_project_floor
    ON project_units(project_id, floor_number);

CREATE INDEX IF NOT EXISTS idx_project_units_project_building
    ON project_units(project_id, building_name);

CREATE INDEX IF NOT EXISTS idx_project_units_featured
    ON project_units(project_id, is_featured)
    WHERE is_featured = TRUE;

CREATE INDEX IF NOT EXISTS idx_project_units_sort
    ON project_units(project_id, sort_order);


-- ============================================================
-- ★ 6. Trigger updated_at للوحدات
-- ============================================================

DROP TRIGGER IF EXISTS set_timestamp_project_units
    ON project_units;

CREATE TRIGGER set_timestamp_project_units
    BEFORE UPDATE ON project_units
    FOR EACH ROW
    EXECUTE FUNCTION set_timestamp();


-- ============================================================
-- ★ 7. ربط project_assets بالنماذج والوحدات
-- ============================================================
--
-- مهم:
-- يتم هذا الآن بعد إنشاء unit_templates و project_units.
-- ============================================================

ALTER TABLE project_assets
    ADD COLUMN IF NOT EXISTS unit_template_id BIGINT
        REFERENCES unit_templates(id)
        ON DELETE CASCADE;

ALTER TABLE project_assets
    ADD COLUMN IF NOT EXISTS project_unit_id BIGINT
        REFERENCES project_units(id)
        ON DELETE CASCADE;


-- ============================================================
-- ★ 8. فهارس الميديا
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_project_assets_template
    ON project_assets(unit_template_id)
    WHERE unit_template_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_project_assets_unit
    ON project_assets(project_unit_id)
    WHERE project_unit_id IS NOT NULL;


-- ============================================================
-- ★ 9. منع ربط Asset بقالب ووحدة فـي نفس الوقت
-- ============================================================
--
-- Asset يمكن أن يكون:
--
-- project only
-- OR
-- unit template
-- OR
-- project unit
--
-- لكن لا يكون template + unit معاً.
-- ============================================================

DO $$
BEGIN

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chk_project_assets_unit_target'
    ) THEN

        ALTER TABLE project_assets
        ADD CONSTRAINT chk_project_assets_unit_target
        CHECK (
            NOT (
                unit_template_id IS NOT NULL
                AND project_unit_id IS NOT NULL
            )
        );

    END IF;

END $$;


-- ============================================================
-- ★ 10. View رئيسي
-- وحدات المشروع + بيانات النموذج
-- ============================================================

CREATE OR REPLACE VIEW v_project_units_with_template AS

SELECT

    -- ========================================================
    -- الوحدة
    -- ========================================================

    u.id,
    u.project_id,
    u.template_id,

    u.unit_number,
    u.building_name,
    u.floor_number,
    u.unit_sequence_in_floor,

    u.status,

    -- ========================================================
    -- السعر النهائي
    -- ========================================================

    COALESCE(
        u.listing_price,
        t.base_price
    ) AS final_price,

    COALESCE(
        u.currency,
        t.currency
    ) AS currency,

    -- ========================================================
    -- سعر المتر
    -- ========================================================

    CASE

        WHEN t.net_area_sqm IS NOT NULL
             AND t.net_area_sqm > 0

        THEN ROUND(
            COALESCE(
                u.listing_price,
                t.base_price
            )::NUMERIC
            /
            t.net_area_sqm,
            2
        )

        ELSE NULL

    END AS price_per_sqm,

    -- ========================================================
    -- العميل
    -- ========================================================

    u.customer_name,
    u.customer_phone,
    u.customer_email,

    u.reservation_date,
    u.sale_date,

    u.expected_delivery_date,
    u.actual_delivery_date,

    -- ========================================================
    -- الوحدة
    -- ========================================================

    u.notes,
    u.is_featured,

    u.sort_order AS unit_sort_order,

    -- ========================================================
    -- النموذج
    -- ========================================================

    t.title AS template_title,
    t.code AS template_code,

    t.unit_type,

    t.bedrooms_count,
    t.bathrooms_count,

    t.built_up_area_sqm,
    t.net_area_sqm,

    t.floor_count_template,

    -- ========================================================
    -- المميزات
    -- ========================================================

    t.has_parking,
    t.has_balcony,
    t.has_garden,
    t.has_maid_room,
    t.has_storage,
    t.has_swimming_pool,
    t.has_roof_terrace,
    t.has_elevator_access,
    t.has_furniture,

    -- ========================================================
    -- الاتجاه
    -- ========================================================

    t.orientation,

    -- ========================================================
    -- وصف النموذج
    -- ========================================================

    t.short_description AS template_short_description,
    t.description AS template_description,

    t.status AS template_status,

    t.sort_order AS template_sort_order,

    -- ========================================================
    -- timestamps
    -- ========================================================

    u.created_at,
    u.updated_at

FROM project_units u

JOIN unit_templates t
    ON t.id = u.template_id
    AND t.project_id = u.project_id;


-- ============================================================
-- ★ 11. View إحصائيات الوحدات لكل مشروع
-- ============================================================
--
-- مفـيد جداً للـ Dashboard وصفحة المشروع.
-- ============================================================

CREATE OR REPLACE VIEW v_project_unit_stats AS

SELECT

    project_id,

    COUNT(*) AS total_units,

    COUNT(*) FILTER (
        WHERE status = 'available'
    ) AS available_units,

    COUNT(*) FILTER (
        WHERE status = 'reserved'
    ) AS reserved_units,

    COUNT(*) FILTER (
        WHERE status = 'sold'
    ) AS sold_units,

    COUNT(*) FILTER (
        WHERE status = 'under_construction'
    ) AS under_construction_units,

    COUNT(*) FILTER (
        WHERE status = 'delivered'
    ) AS delivered_units,

    COUNT(*) FILTER (
        WHERE status = 'rented'
    ) AS rented_units,

    COUNT(*) FILTER (
        WHERE status = 'off_market'
    ) AS off_market_units,

    COUNT(*) FILTER (
        WHERE status = 'cancelled'
    ) AS cancelled_units,

    -- مجموع قـيمة الوحدات
    SUM(final_price) AS total_inventory_value,

    -- متوسط السعر
    ROUND(
        AVG(final_price)::NUMERIC,
        2
    ) AS average_unit_price,

    -- أقل سعر
    MIN(final_price) AS minimum_unit_price,

    -- أعلى سعر
    MAX(final_price) AS maximum_unit_price

FROM v_project_units_with_template

GROUP BY project_id;


-- ============================================================
-- ★ 12. View إحصائيات نماذج الوحدات
-- ============================================================
--
-- مثال:
-- نموذج A
-- 8 وحدات
-- 4 متاحة
-- 1 محجوزة
-- 3 مباعة
-- ============================================================

CREATE OR REPLACE VIEW v_unit_template_stats AS

SELECT

    t.id AS template_id,
    t.project_id,

    t.title,
    t.code,
    t.unit_type,

    COUNT(u.id) AS total_units,

    COUNT(u.id) FILTER (
        WHERE u.status = 'available'
    ) AS available_units,

    COUNT(u.id) FILTER (
        WHERE u.status = 'reserved'
    ) AS reserved_units,

    COUNT(u.id) FILTER (
        WHERE u.status = 'sold'
    ) AS sold_units,

    COUNT(u.id) FILTER (
        WHERE u.status = 'delivered'
    ) AS delivered_units,

    COUNT(u.id) FILTER (
        WHERE u.status = 'rented'
    ) AS rented_units

FROM unit_templates t

LEFT JOIN project_units u
    ON u.template_id = t.id
    AND u.project_id = t.project_id

GROUP BY
    t.id,
    t.project_id,
    t.title,
    t.code,
    t.unit_type;


-- ============================================================
-- ★ 13. Comments للتوثيق داخل PostgreSQL
-- ============================================================

COMMENT ON TABLE unit_templates IS
'نماذج الوحدات المشتركة داخل المشروع، مثل نموذج A أو فـيلا 3 غرف.';

COMMENT ON TABLE project_units IS
'الوحدات العقارية الفعلية الموجودة داخل المشاريع.';

COMMENT ON COLUMN project_units.template_id IS
'النموذج الذي تستمد منه الوحدة مواصفاتها الأساسية.';

COMMENT ON COLUMN project_units.listing_price IS
'سعر الوحدة الخاص. إذا كان NULL يستخدم base_price الخاص بالنموذج.';

COMMENT ON COLUMN project_units.status IS
'الحالة الحالية للوحدة: available/reserved/sold/under_construction/delivered/rented/off_market/cancelled.';

COMMENT ON COLUMN project_assets.unit_template_id IS
'ربط الملف أو الصورة بنموذج وحدة.';

COMMENT ON COLUMN project_assets.project_unit_id IS
'ربط الملف أو الصورة بوحدة عقارية فعلية.';


-- ============================================================
-- ★ 14. تحديث PostgREST / Supabase Schema Cache
-- ============================================================

NOTIFY pgrst, 'reload schema';


-- ============================================================
-- Migration 003 Completed
-- ============================================================