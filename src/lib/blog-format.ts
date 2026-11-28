export type BlogBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] };

export function parseBlogBody(body: string): BlogBlock[] {
  return body
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .flatMap<BlogBlock>((chunk) => {
      const lines = chunk.split("\n").map((line) => line.trim());
      const blocks: BlogBlock[] = [];
      let list: string[] = [];
      let paragraph: string[] = [];
      const flushList = () => {
        if (list.length) blocks.push({ type: "ul", items: list });
        list = [];
      };
      const flushParagraph = () => {
        if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
        paragraph = [];
      };
      for (const line of lines) {
        if (line.startsWith("## ")) {
          flushList();
          flushParagraph();
          blocks.push({ type: "h2", text: line.slice(3) });
        } else if (line.startsWith("- ")) {
          flushParagraph();
          list.push(line.slice(2));
        } else {
          flushList();
          paragraph.push(line);
        }
      }
      flushList();
      flushParagraph();
      return blocks;
    });
}

export function formatBlogDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
