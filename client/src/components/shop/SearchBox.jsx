import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { trackSearch } from "@/lib/pixel";

export default function SearchBox({ showButton = false, onSearch }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const current = pathname === "/search" ? searchParams.get("keyword") || "" : "";
  const [keyword, setKeyword] = useState(current);

  useEffect(() => setKeyword(current), [current]);

  const submit = (event) => {
    event.preventDefault();
    const query = keyword.trim();
    if (!query) return;
    trackSearch(query);
    navigate(`/search?keyword=${encodeURIComponent(query)}`);
    onSearch?.();
  };

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <input
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label="Search for products"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="Search for products..."
        className={`w-full border-2 border-gray-200 rounded-full pl-12 py-2.5 bg-white transition-shadow focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-400/20 ${showButton ? "pr-16" : "pr-4 hover:shadow-md"}`}
      />
      <button type="submit" aria-label="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600">
        <Search className="w-5 h-5" />
      </button>
      {showButton && (
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold">
          Go
        </button>
      )}
    </form>
  );
}
