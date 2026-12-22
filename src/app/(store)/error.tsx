"use client";
export default function Err({ reset }: { reset: () => void }) { return <section className="wrap narrow"><div className="empty"><h1>تعذّر تحميل الصفحة</h1><p>حدثت مشكلة مؤقتة في الاتصال. أعد المحاولة.</p><button className="btn dark" onClick={reset}>إعادة المحاولة</button></div></section>; }
