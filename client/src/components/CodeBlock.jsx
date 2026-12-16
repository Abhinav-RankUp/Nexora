import { Children, useState } from "react";

export default function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);

  const codeElement = Children.toArray(children)[0];
  const codeProps = codeElement?.props ?? {};
  const language = /language-(\w+)/.exec(codeProps.className || "")?.[1] || "code";
  const text = Children.toArray(codeProps.children).join("").replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available (for example on a non-secure origin)
    }
  };

  return (
    <div className="not-prose my-4 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950">
      <div className="flex items-center justify-between bg-neutral-900 px-4 py-2 text-xs text-neutral-400">
        <span>{language}</span>
        <button onClick={handleCopy} className="hover:text-white">
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm">
        <code>{text}</code>
      </pre>
    </div>
  );
}
