-- =============================================================
-- مساكن الرفاهية | قاعدة بيانات المشاريع
-- ملاحظة: هذا السكربت جاهز للتشغيل على PostgreSQL / Supabase
-- أو أي قاعدة بيانات متوافقة مع SQL. قم بتشغيله عند جاهزيتك.
-- =============================================================

-- -------------------------------------------------------------
-- الجدول الرئيسي: projects (المشاريع)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
    id              BIGSERIAL       PRIMARY KEY,
    project_number  VARCHAR(50)     NOT NULL UNIQUE,  -- رقم المشروع
    title           VARCHAR(255)    NOT NULL,         -- اسم المشروع
    location_text   VARCHAR(255)    NOT NULL,         -- موقع المشروع (نصي للعرض)
    location_url    TEXT,                              -- رابط الموقع (Google Maps)
    latitude        DECIMAL(10, 7),                    -- خط العرض (إذا اخترت إحداثيات)
    longitude       DECIMAL(10, 7),                    -- خط الطول (إذا اخترت إحداثيات)
    orientation     VARCHAR(30),                       -- اتجاه المشروع
    floors_count    INTEGER         NOT NULL DEFAULT 0, -- عدد الأدوار
    units_per_floor INTEGER         NOT NULL DEFAULT 0, -- عدد الوحدات فـي الدور
    has_roof_floor  BOOLEAN         NOT NULL DEFAULT FALSE, -- هل يوجد دور روف
    roof_units      INTEGER         NOT NULL DEFAULT 0,    -- عدد وحدات الروف
    total_units     INTEGER         NOT NULL DEFAULT 0,    -- العدد الكلي للوحدات (محسوب تلقائياً)
    status          VARCHAR(30)     NOT NULL DEFAULT 'قريباً',  -- متاح الآن / تحت الإنشاء / قريباً
    image_url       TEXT,                              -- صورة الغلاف للمشروع (Public URL من Supabase Storage)
    cover_path      TEXT,                              -- مسار الملف داخل الـ bucket لاحذفه عند تعديل/حذف المشروع
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================
-- Storage: إعدادات Bucket للصور والملفات (قم بتنفـيذها فـي Supabase)
-- =============================================================
-- 1) من Dashboard → Storage → Bucket → أنشئ Bucket باسم: masakendata
-- 2) اجعله Public (تفعيل Make public)
-- 3) أضف Policies (سياسات الوصول) التالية:
--
--   SELECT للملفات:
--   CREATE POLICY "Public read access to masakendata"
--     ON storage.objects FOR SELECT
--     USING (bucket_id = 'masakendata');
--
--   INSERT للملفات:
--   CREATE POLICY "Authenticated can upload to masakendata"
--     ON storage.objects FOR INSERT
--     WITH CHECK (bucket_id = 'masakendata');
--
--   DELETE للملفات:
--   CREATE POLICY "Authenticated can delete from masakendata"
--     ON storage.objects FOR DELETE
--     USING (bucket_id = 'masakendata');
--
-- 4) هيكل التخزين المتوقع:
--    masakendata/projects/<project-id>/cover.<ext>
-- =============================================================

-- -------------------------------------------------------------
-- دالة لحساب total_units تلقائياً عند الإدخال أو التعديل
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION projects_calc_total_units()
RETURNS TRIGGER AS $$
BEGIN
    NEW.total_units :=
        (COALESCE(NEW.floors_count, 0) * COALESCE(NEW.units_per_floor, 0))
        + (CASE WHEN NEW.has_roof_floor THEN COALESCE(NEW.roof_units, 0) ELSE 0 END);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -------------------------------------------------------------
-- Trigger لتحديث updated_at تلقائياً
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_projects_calc_total ON projects;
CREATE TRIGGER trg_projects_calc_total
BEFORE INSERT OR UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION projects_calc_total_units();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON projects;
CREATE TRIGGER trg_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION set_timestamp();

-- -------------------------------------------------------------
-- بيانات تجريبية (اختياري) — شيلها قبل النشر
-- -------------------------------------------------------------
INSERT INTO projects
    (project_number, title, location_text, location_url, orientation,
     floors_count, units_per_floor, has_roof_floor, roof_units, status, image_url)
VALUES
    ('MSK-001', 'مشروع مساكن الألياف',   'جدة، حي النزهة',
     'https://maps.google.com/?q=جدة+النزهة', 'شمالي', 6, 4, TRUE, 2, 'متاح الآن', '/image/5.jpeg'),
    ('MSK-002', 'مشروع الروضة السكني',   'الرياض، حي الملقا',
     'https://maps.google.com/?q=الرياض+الملقا', 'جنوبي', 8, 6, TRUE, 3, 'تحت الإنشاء', '/image/5.jpeg'),
    ('MSK-003', 'مشروع مرايا بارك',      'الدمام، حي الحمرا',
     'https://maps.google.com/?q=الدمام+الحمرا', 'شرقـي', 5, 3, FALSE, 0, 'قريباً', '/image/5.jpeg');

-- =============================================================
-- نهاية السكربت
-- =============================================================
