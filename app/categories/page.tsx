import { redirect } from "next/navigation";

// The catalogue now lives in the shop; keep old links working.
export default function CategoriesPage() {
  redirect("/shop");
}
