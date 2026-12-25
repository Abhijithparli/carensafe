import PillTabs from "../common/PillTabs";
import { SHELL } from "../../constants/customerTheme";

// Tabs from GET /filters: All + every category on sale + Combo Packs when there are any, with their counts
const CategoryTabs = ({ options, category, combo, onChange }) => {
  const categories = options?.categories || [];
  const tabs = [
    { key: "all", label: "All", count: categories.reduce((sum, { count }) => sum + (count || 0), 0) },
    ...categories.map(({ value, label, count }) => ({ key: value, label, count })),
    ...(options?.comboCount > 0 ? [{ key: "combo", label: "Combo Packs", count: options.comboCount }] : []),
  ];

  const handleSelect = (key) => {
    if (key === "all") onChange({ category: "", combo: false });
    else if (key === "combo") onChange({ category: "", combo: true });
    else onChange({ category: key, combo: false });
  };

  return (
    <div className={`${SHELL} flex pt-8`}>
      <PillTabs label="Product categories" tabs={tabs} activeKey={combo ? "combo" : category || "all"} onSelect={handleSelect} />
    </div>
  );
};

export default CategoryTabs;
