import { Suspense } from "react";
import { EntityPage } from "@/components/admin/entity";
export default function Page() { return <Suspense><EntityPage k="categories" /></Suspense>; }
