import CategoryDocsView from "../../components/CategoryDocsView";
import { getAnnualAccounts } from "@/lib/wordpress";

// Content is managed in WordPress: admin.tjsec.ac.in → About → Annual Accounts
// (categories in the left menu, one PDF per year tab — like Approval & Affiliation).
export default async function AnnualAccounts() {
  const { pageTitle, categories } = await getAnnualAccounts();
  return <CategoryDocsView bannerTitle="About" crumb="Annual Accounts" pageTitle={pageTitle || "Annual Accounts"} categories={categories} />;
}
