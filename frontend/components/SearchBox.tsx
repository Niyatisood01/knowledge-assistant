"use client";

import { useState } from "react";

export default function SearchBox() {
  const [search, setSearch] = useState("");

  const handleSearch = () => {
    if (!search.trim()) return;

    console.log("Searching for:", search);
  };

  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold mb-3">
        Search Notes
      </h2>

      <div className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
          className="flex-1 border rounded p-3"
          placeholder="Search your notes..."
        />

        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
        >
          Search
        </button>
      </div>
    </div>
  );
}