import Logo from "@/componets/ui/Logo";

export default function Loading() {
  return (
    <div className="route-loading">
      <div className="route-loading-content">
        <div className="route-loading-mark" aria-hidden="true">
          <Logo variant="dark" height={52} />
        </div>
        <div className="route-loading-track" aria-hidden="true" />
        <p role="status">جاري تحميل الصفحة</p>
      </div>
    </div>
  );
}
