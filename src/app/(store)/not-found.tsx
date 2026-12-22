import Link from "next/link";
export default function NotFound() { return <section className="wrap narrow"><div className="empty"><h1>الصفحة غير متاحة</h1><p>ربما تغيّر رابطها أو لم تعد معروضة.</p><Link className="btn dark" href="/">العودة إلى الرئيسية</Link></div></section>; }
