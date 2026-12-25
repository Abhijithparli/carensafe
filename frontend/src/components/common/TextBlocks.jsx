import { textBlocks } from "../../utils/content";

// Body text of guides and policies: paragraphs and "- " lists (see textBlocks)
const TextBlocks = ({ body, className, listClass, renderItem }) =>
  textBlocks(body).map((block, index) =>
    Array.isArray(block) ? (
      <ul key={index} className={listClass}>
        {block.map((item, i) => (
          <li key={i}>{renderItem(item)}</li>
        ))}
      </ul>
    ) : (
      <p key={index} className={className}>
        {block}
      </p>
    )
  );

export default TextBlocks;
