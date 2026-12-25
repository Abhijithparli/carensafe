import { CONTENT_ICONS, DEFAULT_ICON } from "../../content/icons";

// Icon chosen by name in editable content
const ContentIcon = ({ name, className }) => {
  const Icon = CONTENT_ICONS[name] || CONTENT_ICONS[DEFAULT_ICON];
  return <Icon aria-hidden="true" className={className} />;
};

export default ContentIcon;
