import React from 'react';
import algoliasearch from 'algoliasearch/lite';
import { InstantSearch, SearchBox, Hits, Configure } from 'react-instantsearch';

// Replace with your PUBLIC Search API Key (safe to use in frontend)
// You can find this in your Algolia Dashboard
const searchClient = algoliasearch('YOUR_APP_ID', 'YOUR_SEARCH_API_KEY');

const Hit = ({ hit }) => (
  <div className="bg-white p-4 rounded-2xl shadow-sm mb-2 flex gap-4 items-center">
    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-xl">
      {/* Display emoji if available, or generic icon */}
      {hit.category === 'GROCERIES' ? '🛒' : '📦'}
    </div>
    <div className="flex-1">
      <h3 className="font-bold text-gray-800">{hit.name}</h3>
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span>🏪 {hit.shop}</span>
        {hit._geoloc && <span>• 📍 Proche</span>}
      </div>
    </div>
    <div className="font-bold text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
      {hit.price} MAD
    </div>
  </div>
);

export default function ProductSearch() {
  return (
    <InstantSearch searchClient={searchClient} indexName="products">
      <Configure hitsPerPage={10} />
      
      <div className="p-4">
        <div className="relative mb-6">
          <SearchBox 
            classNames={{
              root: 'w-full',
              form: 'relative',
              input: 'w-full pl-12 pr-4 py-4 bg-gray-100 rounded-full border-none outline-none focus:ring-2 focus:ring-yellow-400 transition',
              submit: 'hidden',
              reset: 'hidden'
            }}
            placeholder="Rechercher lait, huile, café..."
          />
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
        </div>

        <Hits hitComponent={Hit} />
      </div>
    </InstantSearch>
  );
}