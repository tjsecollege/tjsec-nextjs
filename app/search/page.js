import SearchView from "./SearchView";

export const metadata = {
  title: "Search – T.J.S Engineering College",
  robots: { index: false, follow: true },
};

// Site search results (/search?q=…). The header search box opens this page for "See all
// results" or Enter; the search itself runs in the browser (app/search/SearchView.js).
export default async function SearchPage({ searchParams }) {
  const { q } = await searchParams;
  return <SearchView initialQuery={typeof q === "string" ? q.slice(0, 100) : ""} />;
}
