// Body text of guides and policies: a block is a paragraph (string) or a list (array of strings)
const TextBlocks = ({ blocks, className, listClass, renderItem }) =>
  blocks.map((block, index) =>
    Array.isArray(block) ? (
      <ul key={index} className={listClass}>
        {block.map((item) => (
          <li key={item}>{renderItem(item)}</li>
        ))}
      </ul>
    ) : (
      <p key={index} className={className}>
        {block}
      </p>
    )
  );

export default TextBlocks;
