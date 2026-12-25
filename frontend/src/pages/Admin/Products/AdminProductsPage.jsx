import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Package, Pencil, Plus, Search } from "lucide-react";
import { useGetAllProducts } from "../../../hooks/Admin/AdminHooks";
import Pagination from "../../../components/common/Pagination";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { PageHeader, StatusPill } from "../../../components/Admin/adminUi";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";
import ShippingFeeToggle from "../../../components/Admin/Products/ShippingFeeToggle";
import { FRONTEND_ROUTES, adminProductPath } from "../../../constants/frontendRoutes";
import { formatPrice } from "../../../utils/product";

const PAGE_SIZE = 10;

const priceRange = (variants) => {
  if (variants.length === 0) return "No price";
  const prices = variants.map((variant) => variant.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`;
};

const ProductRow = ({ product }) => {
  const cover = product.variants[0]?.images?.[0]?.url;
  const stock = product.variants.reduce((total, variant) => total + (variant.stock || 0), 0);
  const soldOut = product.variants.filter((variant) => variant.isActive && variant.stock === 0).length;
  const count = product.variants.length;
  const kind = product.options?.length > 0 ? "combination" : "variant";
  const path = adminProductPath(product._id);

  return (
    <tr className="hover:bg-slate-50/60">
      <td className="py-3.5 pl-5 pr-4 sm:pl-6">
        <Link to={path} className="group flex min-w-[220px] items-center gap-3.5 rounded-lg no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400">
            {cover ? <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Package size={20} aria-hidden="true" />}
          </span>
          <span className="min-w-0">
            <span className="block text-[14.5px] font-semibold text-slate-900 group-hover:text-indigo-600">{product.name}</span>
            <span className="mt-0.5 block text-[13px] text-slate-500">
              {count} {kind}
              {count === 1 ? "" : "s"}
            </span>
          </span>
        </Link>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[14px] font-semibold text-slate-800">{priceRange(product.variants)}</td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[14px]">
        <span className={stock === 0 ? "font-semibold text-rose-600" : "text-slate-700"}>{stock.toLocaleString("en-IN")}</span>
        {soldOut > 0 && stock > 0 && <span className="block text-[12.5px] text-rose-600">{soldOut} sold out</span>}
      </td>
      <td className="px-4 py-3.5">
        <StatusPill tone={product.isActive ? "green" : "red"}>{product.isActive ? "Live" : "Hidden"}</StatusPill>
      </td>
      <td className="px-4 py-3.5">
        <ShippingFeeToggle product={product} />
      </td>
      <td className="py-3.5 pl-4 pr-5 text-right sm:pr-6">
        <Link to={path} aria-label={`Edit ${product.name}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-semibold text-indigo-600 no-underline hover:bg-indigo-50">
          <Pencil size={15} aria-hidden="true" /> Edit
        </Link>
      </td>
    </tr>
  );
};

const AdminProductsPage = () => {
  usePageTitle("Admin · Products");
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: response, isLoading, isError, refetch } = useGetAllProducts(page, PAGE_SIZE, search);
  const products = response?.data || [];
  const pagination = response?.pagination || { total: 0, totalPages: 1 };

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <PageHeader title="Products" description="Prices, stock and what's live in the shop.">
        <Link to={FRONTEND_ROUTES.ADMIN_ADD_PRODUCTS} className={ADMIN_PRIMARY_BUTTON}>
          <Plus size={17} aria-hidden="true" /> Add product
        </Link>
      </PageHeader>

      <div className={`${ADMIN_CARD} overflow-hidden`}>
        <div className="border-b border-slate-200 p-4">
          <label className="relative block max-w-md">
            <span className="sr-only">Search products</span>
            <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search by product, variant or SKU" className={`${ADMIN_INPUT} pl-10`} />
          </label>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={30} aria-label="Loading products" className="animate-spin text-indigo-600" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-4 py-14 text-center">
            <p className="text-[14px] font-semibold text-rose-600">The products couldn't be loaded.</p>
            <button type="button" onClick={() => refetch()} className={ADMIN_SECONDARY_BUTTON}>
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Package size={32} aria-hidden="true" className="mb-3 text-slate-300" />
            <p className="text-[15px] font-bold text-slate-900">{search ? "No products match your search" : "No products yet"}</p>
            <p className="mt-1 text-[14px] text-slate-500">{search ? "Try a shorter name or another SKU." : "Add your first product to start selling."}</p>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[13px] font-semibold text-slate-500">
                  <th scope="col" className="py-3 pl-5 pr-4 sm:pl-6">Product</th>
                  <th scope="col" className="px-4 py-3">Price</th>
                  <th scope="col" className="px-4 py-3">Stock</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3">Shipping fee</th>
                  <th scope="col" className="py-3 pl-4 pr-5 sm:pr-6"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <ProductRow key={product._id} product={product} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!isLoading && products.length > 0 && (
        <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={PAGE_SIZE} />
      )}
    </div>
  );
};

export default AdminProductsPage;
