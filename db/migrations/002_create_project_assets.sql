-- =============================================================
-- مساكن الرفاهية | جدول الملفات والصور والمرفقات للمشاريع
-- الهدف: فصل جميع أنواع الملفات (غلاف / معرض / إنشاءات / بروشور / مخططات)
--        عن جدول projects عبر جدول وسيط واحد معربط بـ FK.
-- =============================================================

-- -------------------------------------------------------------
-- الخطوة 1: أنواع الملفات (Asset Type) - تثبيت كـ ENUM اختياري
-- هنا نستخدم VARCHAR مع CHECK عشان نضيف أنواع جديدة لاحقاً بسهولة
-- -------------------------------------------------------------

-- -------------------------------------------------------------
-- الجدول: project_assets (جميع ملفات ومرفقات المشاريع)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_assets (
    id              BIGSERIAL       PRIMARY KEY,
    project_id      BIGINT          NOT NULL
                    REFERENCES projects(id) ON DELETE CASCADE,

    asset_type      VARCHAR(40)     NOT NULL DEFAULT 'gallery',
    -- القـيم المتوقعة:
    --  'cover'         = صورة الغلاف الرئيسية للمشروع
    --  'gallery'       = صورة داخل معرض الصور
    --  'construction'  = صور مراحل الإنشاء
    --  'brochure'      = ملف بروشور (PDF عادةً)
    --  'floor_plan'    = مخططات الطوابق / الوحدات
    --  'unit'          = صور خاصة بوحدة سكنية
    --  'misc'          = أخرى (عقود / شهادات / إلخ)

    title           VARCHAR(255),        -- اسم اختياري للملف (للعرض فـي الأدارة)
    description     TEXT,                -- وصف اختياري

    storage_path    TEXT            NOT NULL,  -- المسار الكامل داخل حاوية masakendata
    public_url      TEXT            NOT NULL,  -- الرابط العام النهائي للعرض فـي الموقع
    mime_type       VARCHAR(100),             -- نوع الملف: image/jpeg, application/pdf ...
    file_size_bytes BIGINT,                   -- حجم الملف بالبايت (معلوماتي)
    sort_order      INTEGER         NOT NULL DEFAULT 0,  -- ترتيب الظهور فـي المعرض (1..2..3)
    is_primary      BOOLEAN         NOT NULL DEFAULT FALSE, -- هل هو الملف الأساسي فـي نوعه؟
                                                        -- (مثلاً صورة الغلاف = is_primary=true, asset_type='cover')

    uploaded_by     VARCHAR(100),             -- اختياري: من رفع الملف (admin id / email)
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    -- مُحسّنات: لا يسمح بوجود أكثر من "غلاف رئيسي واحد" لكل مشروع
    CONSTRAINT uq_one_primary_cover_per_project
    EXCLUDE USING btree (project_id WITH =) WHERE (asset_type = 'cover' AND is_primary = TRUE)
);

-- -------------------------------------------------------------
-- Indexes (فهارس سريعة لعمليات البحث الشائعة)
-- -------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_project_assets_project_id   ON project_assets(project_id);
CREATE INDEX IF NOT EXISTS idx_project_assets_type         ON project_assets(asset_type);
CREATE INDEX IF NOT EXISTS idx_project_assets_primary_cover
    ON project_assets(project_id, is_primary) WHERE (asset_type = 'cover');

-- -------------------------------------------------------------
-- Trigger لتحديث updated_at تلقائياً
-- -------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_project_assets_updated_at ON project_assets;
CREATE TRIGGER trg_project_assets_updated_at
BEFORE UPDATE ON project_assets
FOR EACH ROW EXECUTE FUNCTION set_timestamp();

-- =============================================================
-- الخطوة 2: نقل البيانات القديمة من projects cover_path/image_url
--           إلى جدول project_assets كـ asset_type='cover' أساسي
-- =============================================================
DO $$
DECLARE
    r RECORD;
BEGIN
    -- إذا لم يكن هناك عمود cover_path بعد (جداول جديدة)، تخطى النقل
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'projects' AND column_name = 'cover_path'
    ) THEN
        RAISE NOTICE 'لا يوجد عمود cover_path قديم — تخطي نقل البيانات';
        RETURN;
    END IF;

    FOR r IN
        SELECT id, cover_path, image_url, title AS project_title
        FROM projects
        WHERE cover_path IS NOT NULL OR image_url IS NOT NULL
    LOOP
        -- نحدد public_url: نستخدم الموجود أو نبنائه من المسار إذا ممكن
        -- ملاحظة: بناء الـ URL من cover_path يتم عادةً من الكود (Service Layer)
        -- هنا نكتفـي بملء ما لدينا فقط
        INSERT INTO project_assets
            (project_id, asset_type, title, storage_path, public_url, is_primary, sort_order)
        VALUES
            (
                r.id,
                'cover',
                COALESCE(r.project_title, '') || ' — صورة الغلاف',
                COALESCE(r.cover_path, ''),
                COALESCE(r.image_url, ''),
                TRUE,
                0
            )
        ON CONFLICT DO NOTHING;
    END LOOP;
END $$;

-- =============================================================
-- الخطوة 3 (مهم جداً): إزالة الأعمدة القديمة من جدول projects
--           بعد التأكد من نقل كل البيانات بنجاح
-- =============================================================
DO $$
BEGIN
    -- cover_path
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'projects' AND column_name = 'cover_path'
    ) THEN
        ALTER TABLE projects DROP COLUMN cover_path;
        RAISE NOTICE 'تم إزالة عمود cover_path من جدول projects';
    END IF;

    -- image_url
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'projects' AND column_name = 'image_url'
    ) THEN
        ALTER TABLE projects DROP COLUMN image_url;
        RAISE NOTICE 'تم إزالة عمود image_url من جدول projects';
    END IF;
END $$;

-- =============================================================
-- تحديث كاش الـ Schema بعد التغييرات الجذرية
-- =============================================================
NOTIFY pgrst, 'reload schema';

-- =============================================================
-- نهاية سكربت project_assets
-- =============================================================
