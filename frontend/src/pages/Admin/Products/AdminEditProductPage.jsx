import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, Eye, EyeOff, Loader2, Plus } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import { PageHeader, StatusPill } from "../../../components/Admin/adminUi";
import { ADMIN_CARD, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";
import AddCombinationForm from "../../../components/Admin/Products/AddCombinationForm";
import ShippingFeeToggle from "../../../components/Admin/Products/ShippingFeeToggle";
import VariantEditor from "../../../components/Admin/Products/VariantEditor";
import { FRONTEND_ROUTES, productDetailPath } from "../../../constants/frontendRoutes";
import { useGetAdminProduct, useUpdateProductStatus } from "../../../hooks/Admin/AdminHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";

const BACK = { to: FRONTEND_ROUTES.ADMIN_PRODUCTS, label: "Products" };

const AdminEditProductPage = () => {
  const { id } = useParams();
  const { data, isLoading, isError, refetch } = useGetAdminProduct(id);
  const { mutate: updateStatus, isPending } = useUpdateProductStatus();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const product = data?.data;
  usePageTitle(`Admin · ${product?.name || "Product"}`);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 size={32} aria-label="Loading" className="animate-spin text-indigo-600" />
      </div>
    );
  }
  if (isError || !product) {
    return (
      <div className="mx-auto max-w-6xl p-4 sm:p-6">
        <PageHeader title="Product not available" description="It may have been removed, or the connection failed." back={BACK} />
        <button type="button" onClick={() => refetch()} className={ADMIN_SECONDARY_BUTTON}>
          Try again
        </button>
      </div>
    );
  }

  const isOption = product.options.length > 0;
  const toggleStatus = () =>
    updateStatus(
      { id: product._id, isActive: !product.isActive },
      {
        onSuccess: () => toast.success(product.isActive ? "Product hidden from the shop" : "Product is live in the shop"),
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't change the status")),
        onSettled: () => setIsConfirming(false),
      }
    );

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <PageHeader
        title={product.name}
        back={BACK}
        meta={
          <div className="mt-2.5 flex flex-wrap items-center gap-4">
            <StatusPill tone={product.isActive ? "green" : "red"}>{product.isActive ? "Live in shop" : "Hidden"}</StatusPill>
            <span className="flex items-center gap-2 text-[13px] text-slate-500">
              Shipping fee <ShippingFeeToggle product={product} />
            </span>
          </div>
        }
      >
        {product.isActive && (
          <Link to={productDetailPath(product._id)} target="_blank" rel="noreferrer" className={ADMIN_SECONDARY_BUTTON}>
            <ExternalLink size={16} aria-hidden="true" /> View in shop
          </Link>
        )}
        <button type="button" onClick={() => setIsConfirming(true)} disabled={isPending} className={ADMIN_SECONDARY_BUTTON}>
          {product.isActive ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          {product.isActive ? "Hide product" : "Show product"}
        </button>
      </PageHeader>

      <section className={`${ADMIN_CARD} mb-5 p-5 sm:p-6`}>
        <h2 className="text-[16px] font-bold text-slate-900">Description</h2>
        <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-slate-600">{product.description}</p>
        {isOption && (
          <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            {product.options.map((group) => (
              <div key={group.name}>
                <dt className="text-[13px] font-semibold text-slate-500">{group.name}</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {group.values.map((value) => (
                    <span key={value} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[13px] font-medium text-slate-700">
                      {value}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className={`${ADMIN_CARD} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <h2 className="text-[16px] font-bold text-slate-900">
            {isOption ? "Combinations" : "Variants"} <span className="font-medium text-slate-400">{product.variants.length}</span>
          </h2>
          {isOption && !isAdding && (
            <button type="button" onClick={() => setIsAdding(true)} className={ADMIN_PRIMARY_BUTTON}>
              <Plus size={16} aria-hidden="true" /> Add combination
            </button>
          )}
        </div>
        {isAdding && <AddCombinationForm product={product} onClose={() => setIsAdding(false)} />}
        <div className="divide-y divide-slate-100">
          {product.variants.map((variant) => (
            <VariantEditor key={variant._id} product={product} variant={variant} />
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={isConfirming}
        tone={product.isActive ? "danger" : "primary"}
        icon={product.isActive ? EyeOff : Eye}
        title={product.isActive ? "Hide this product?" : "Show this product?"}
        description={
          product.isActive
            ? `Customers won't see ${product.name} until you show it again. Existing orders aren't affected.`
            : `${product.name} will be visible in the shop again.`
        }
        confirmLabel={product.isActive ? "Hide product" : "Show product"}
        isPending={isPending}
        onConfirm={toggleStatus}
        onCancel={() => setIsConfirming(false)}
      />
    </div>
  );
};

export default AdminEditProductPage;
