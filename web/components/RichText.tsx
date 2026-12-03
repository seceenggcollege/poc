import { PortableText, type PortableTextBlock } from "@portabletext/react";

export default function RichText({ value }: { value: PortableTextBlock[] }) {
  if (!value?.length) return null;
  return (
    <div className="prose">
      <PortableText value={value} />
    </div>
  );
}
