-- ============================================================
-- Migration 004: promotional_offers table (العروض الترويجية)
-- ============================================================

-- -------------------------------------------------------------
-- (احتياطي) تعريف دالة تحديث updated_at إن لم تكن موجودة
-- من migration 001. CREATE OR REPLACE آمنة للتشغيل المتكرر.
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS promotional_offers (
    id                      BIGSERIAL PRIMARY KEY,

    -- العلاقات: العرض قد يكون مرتبط بوحدة معينة، أو مشروع، أو عام
    project_id              BIGINT REFERENCES projects(id) ON DELETE CASCADE,
    unit_template_id        BIGINT REFERENCES unit_templates(id) ON DELETE CASCADE,
    project_unit_id         BIGINT REFERENCES project_units(id) ON DELETE CASCADE,

    -- محتوى العرض
    title                   VARCHAR(255) NOT NULL,
    slug                    VARCHAR(255) UNIQUE,
    subtitle                VARCHAR(500),
    short_description       TEXT,
    description             TEXT,

    -- الأسعار
    original_price          BIGINT NOT NULL DEFAULT 0,
    offer_price             BIGINT NOT NULL DEFAULT 0,
    discount_percent        NUMERIC(5,2),
    cashback_amount         BIGINT DEFAULT 0,

    -- خطة التمويل (شهرية)
    monthly_installment     BIGINT,
    installment_months      INTEGER,
    down_payment_percent    NUMERIC(5,2),
    financing_bank          VARCHAR(255),

    -- الصورة + ملفات
    cover_image_url         VARCHAR(500),
    cover_storage_path      VARCHAR(500),
    brochure_url            VARCHAR(500),

    -- التصنيفات والوسوم
    offer_type              VARCHAR(50) DEFAULT 'price_discount', -- price_discount / financing / cashback / bundle / free_service
    tags                    TEXT[],
    is_featured             BOOLEAN NOT NULL DEFAULT FALSE,

    -- الفترة الزمنية
    valid_from              TIMESTAMPTZ,
    valid_until             TIMESTAMPTZ,

    -- الحالة والروابط
    status                  VARCHAR(20) NOT NULL DEFAULT 'draft', -- draft / active / expired / claimed
    redirect_unit_id        BIGINT REFERENCES project_units(id) ON DELETE SET NULL,
    redirect_project_id     BIGINT REFERENCES projects(id) ON DELETE SET NULL,
    external_url            VARCHAR(500),

    -- الإحصائيات
    views_count             INTEGER NOT NULL DEFAULT 0,
    claims_count            INTEGER NOT NULL DEFAULT 0,
    max_claims              INTEGER,

    sort_order              INTEGER NOT NULL DEFAULT 0,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_prices CHECK (offer_price >= 0 AND original_price >= 0 AND offer_price <= original_price),
    CONSTRAINT chk_dates CHECK (valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from)
);

CREATE INDEX IF NOT EXISTS idx_offers_status         ON promotional_offers(status);
CREATE INDEX IF NOT EXISTS idx_offers_featured       ON promotional_offers(is_featured DESC, sort_order);
CREATE INDEX IF NOT EXISTS idx_offers_project        ON promotional_offers(project_id);
CREATE INDEX IF NOT EXISTS idx_offers_unit           ON promotional_offers(project_unit_id);
CREATE INDEX IF NOT EXISTS idx_offers_validity       ON promotional_offers(valid_from, valid_until);
CREATE INDEX IF NOT EXISTS idx_offers_type           ON promotional_offers(offer_type, sort_order);

CREATE TRIGGER set_timestamp_promotional_offers
    BEFORE UPDATE ON promotional_offers
    FOR EACH ROW
    EXECUTE FUNCTION set_timestamp();

COMMENT ON TABLE promotional_offers                    IS 'العروض الترويجية - صفحة العروض';
COMMENT ON COLUMN promotional_offers.original_price    IS 'السعر الأصلي قبل الخصم (يُعرض مشطوب فوق السعر الحالي)';
COMMENT ON COLUMN promotional_offers.offer_price       IS 'سعر العرض الحالي (المباع به)';
COMMENT ON COLUMN promotional_offers.discount_percent  IS 'نسبة الخصم المئوية - اختيارية، تحسب تلقائياً إن لم تُدخل';
COMMENT ON COLUMN promotional_offers.monthly_installment IS 'القسط الشهري (ريال) فـي خطة التمويل';
COMMENT ON COLUMN promotional_offers.offer_type        IS 'نوع العرض: خصم سعر / تمويل / كاش باك / باقة / خدمة مجانية';
