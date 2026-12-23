export const renderHighlightedText = (text: string, keyword: string) => {
  if (!keyword.trim()) return text;
  const index = text.toLowerCase().indexOf(keyword.toLowerCase());
  if (index < 0) return text;

  return (
    <>
      {text.slice(0, index)}
      <mark
        style={{
          background: "var(--hl)",
          color: "inherit",
          borderRadius: "3px",
          padding: "0 1px",
        }}
      >
        {text.slice(index, index + keyword.length)}
      </mark>
      {text.slice(index + keyword.length)}
    </>
  );
};
