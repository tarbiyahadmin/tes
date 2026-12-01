import { PortableText, type PortableTextComponents, type PortableTextBlockComponent } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import { safeHref } from "@/lib/school";

const heading = (Tag: "h2" | "h3" | "h4"): PortableTextBlockComponent =>
  function Heading({ children, value }) {
    return <Tag id={value._key ? "block-" + value._key : undefined}>{children}</Tag>;
  };

const components: PortableTextComponents = {
  block: {
    h1: heading("h2"), h2: heading("h2"), h3: heading("h3"),
    h4: heading("h4"), h5: heading("h4"), h6: heading("h4"),
    normal: ({ children, value }) => {
      const links = new Set((value.markDefs || []).filter(mark => mark._type === "link").map(mark => mark._key));
      const standalone = value.children?.length && value.children.every(span =>
        span._type === "span" && (!span.text.trim() || span.marks?.some(mark => links.has(mark))));
      return <p className={standalone ? "copy-action" : undefined}>{children}</p>;
    },
  },
  marks: {
    link: ({ children, value }) => safeHref(value?.href) ? <a href={value.href}>{children}</a> : <>{children}</>,
    "strike-through": ({ children }) => <s>{children}</s>,
  },
  types: {
    "horizontal-rule": () => <hr />,
    table: ({ value }) => (
      <div className="table-scroll" role="region" aria-label="Schedule table" tabIndex={0}><table><tbody>
        {value.rows?.map((row: { _key: string; cells: { _key: string; value: PortableTextBlock[] }[] }, i: number) =>
          <tr key={row._key}>{row.cells.map(cell => i < (value.headerRows || 0)
            ? <th key={cell._key} scope="col"><PortableText value={cell.value} components={components} /></th>
            : <td key={cell._key}><PortableText value={cell.value} components={components} /></td>)}</tr>)}
      </tbody></table></div>
    ),
  },
};

export function SchoolRichText({ value, className = "" }: { value?: PortableTextBlock[]; className?: string }) {
  return value?.length ? <div className={"school-copy " + className}><PortableText value={value} components={components} /></div> : null;
}
