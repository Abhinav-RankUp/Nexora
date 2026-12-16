import { useEffect, useRef, useState } from "react";

export default function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  const submit = async () => {
    const text = value.trim();
    if (!text || disabled) return;

    setValue("");
    const ok = await onSend(text);
    if (!ok) setValue(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4">
      <div className="flex items-end gap-2 rounded-2xl border border-neutral-700 bg-neutral-900 p-2">
        <textarea
          ref={textareaRef}
          rows={1}
          maxLength={4000}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything…"
          className="flex-1 resize-none bg-transparent px-2 py-1.5 outline-none placeholder:text-neutral-500"
        />
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-40"
        >
          Send
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-neutral-500">
        Nexora can make mistakes. Check important information.
      </p>
    </div>
  );
}
