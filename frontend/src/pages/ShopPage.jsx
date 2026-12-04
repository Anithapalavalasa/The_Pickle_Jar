import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch, FiSliders } from 'react-icons/fi';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import './ShopPage.css';

export default function ShopPage({ defaultCategory = '', defaultBestSeller = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(defaultCategory);
  const [bestSellerOnly, setBestSellerOnly] = useState(defaultBestSeller);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [spiceLevel, setSpiceLevel] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('in_stock');
  const [priceRange, setPriceRange] = useState('');
  const [sort, setSort] = useState('');

  useEffect(() => {
    setCategory(defaultCategory);
    setBestSellerOnly(defaultBestSeller);
  }, [defaultCategory, defaultBestSeller]);

  useEffect(() => {
    const q = searchParams.get('search') || '';
    setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      let minPrice = '';
      let maxPrice = '';
      if (priceRange === 'under-400') {
        maxPrice = '400';
      } else if (priceRange === '400-800') {
        minPrice = '400';
        maxPrice = '800';
      } else if (priceRange === 'above-800') {
        minPrice = '800';
      }

      try {
        const res = await api.getProducts({
          category,
          bestSeller: bestSellerOnly ? 'true' : '',
          search,
          spiceLevel,
          availability: availabilityFilter,
          minPrice,
          maxPrice,
          sort,
        });
        if (active) setProducts(res.products || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [category, bestSellerOnly, search, spiceLevel, availabilityFilter, priceRange, sort]);

  const pageTitle = bestSellerOnly
    ? 'Royal Best Sellers'
    : category === 'non-veg-pickles'
    ? 'Homemade Non-Veg Pickles'
    : category === 'non-veg-curries'
    ? 'Freshly Prepared Non-Veg Curries'
    : category === 'spices-and-powders'
    ? 'Traditional Spices & Powders'
    : 'All The Pickle Jar Specialties';

  const pageDesc = bestSellerOnly
    ? 'Our highest-rated, most ordered Andhra pickles, spice powders, and homestyle non-veg curries.'
    : category === 'non-veg-pickles'
    ? 'Traditional Andhra chicken, natukodi, mutton, mutton keema, prawns, fish, and crab pickles in 250g, 500g, and 1kg packs.'
    : category === 'non-veg-curries'
    ? 'Homestyle Andhra curries & frys cooked fresh to order in Half and Full portions.'
    : category === 'spices-and-powders'
    ? 'Stone-ground Andhra podis, redgram & curry leaf powders, shrimp powder, and Guntur chilli powders in 250g, 500g, and 1kg packs.'
    : 'Browse our complete collection of authentic homemade Andhra non-vegetarian pickles, stone-ground spices & powders, and freshly prepared curries.';

  return (
    <div className="shop-page">
      <div className="shop-hero-banner">
        <div className="container">
          <span className="section-eyebrow">The Pickle Jar Menu</span>
          <h1>{pageTitle}</h1>
          <p>{pageDesc}</p>
        </div>
      </div>

      <div className="container shop-container">
        <div className="shop-toolbar card">
          <div className="category-tabs">
            <Link
              to="/shop"
              className={`cat-tab ${category === '' && !bestSellerOnly ? 'active' : ''}`}
            >
              All Products
            </Link>
            <Link
              to="/shop/pickles"
              className={`cat-tab ${category === 'non-veg-pickles' ? 'active' : ''}`}
            >
              Pickles
            </Link>
            <Link
              to="/shop/curries"
              className={`cat-tab ${category === 'non-veg-curries' ? 'active' : ''}`}
            >
              Curries & Fry
            </Link>
            <Link
              to="/shop/spices"
              className={`cat-tab ${category === 'spices-and-powders' ? 'active' : ''}`}
            >
              Spices & Powders
            </Link>
            <Link
              to="/shop/best-sellers"
              className={`cat-tab ${bestSellerOnly ? 'active' : ''}`}
            >
              Best Sellers
            </Link>
          </div>

          <div className="shop-filters">
            <div className="search-input-wrap">
              <FiSearch />
              <input
                type="text"
                placeholder="Search dish or ingredient..."
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  if (val) {
                    setSearchParams({ search: val });
                  } else {
                    setSearchParams({});
                  }
                }}
              />
            </div>

            <div className="filter-select-wrap">
              <FiSliders />
              <select
                value={spiceLevel}
                onChange={(e) => setSpiceLevel(e.target.value)}
                aria-label="Filter by spice level"
              >
                <option value="">All Spice Levels</option>
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Spicy">Spicy</option>
                <option value="Extra Spicy">Extra Spicy</option>
              </select>
            </div>

            <select
              className="sort-select"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label="Filter by availability"
            >
              <option value="in_stock">In Stock Only</option>
              <option value="">All Active</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>

            <select
              className="sort-select"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              aria-label="Filter by price"
            >
              <option value="">All Prices</option>
              <option value="under-400">Under ₹400</option>
              <option value="400-800">₹400 – ₹800</option>
              <option value="above-800">Above ₹800</option>
            </select>

            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="">Sort: Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="spinner-center">Loading menu items...</div>
        ) : products.length === 0 ? (
          <div className="empty-state card">
            <h3>No dishes matched your filter</h3>
            <p>Try clearing your search, price range, or switching categories.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSearch('');
                setSpiceLevel('');
                setPriceRange('');
                setSort('');
                setSearchParams({});
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
