const Bar = ({ className }) => <div className={`rounded-full bg-lavender ${className}`} />;

const ProductCardSkeleton = () => (
  <div aria-hidden="true" className="flex h-full animate-pulse flex-col overflow-hidden rounded-[22px] border border-plum-800/7 bg-cream">
    <div className="aspect-square bg-brand-50" />
    <div className="space-y-2.5 p-3.5 sm:p-5">
      <Bar className="h-4 w-4/5" />
      <Bar className="h-3.5 w-1/2" />
      <Bar className="mt-4 h-5 w-20" />
      <Bar className="mt-5 h-11 w-full" />
    </div>
  </div>
);

export default ProductCardSkeleton;
