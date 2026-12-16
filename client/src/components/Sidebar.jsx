export default function Sidebar({
  chats,
  activeChatId,
  user,
  open,
  disabled,
  onClose,
  onNewChat,
  onSelect,
  onDelete,
  onLogout,
}) {
  return (
    <>
      {open && <div className="fixed inset-0 z-20 bg-black/60 md:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-neutral-800 bg-neutral-950 transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-3">
          <button
            onClick={onNewChat}
            disabled={disabled}
            className="w-full rounded-lg border border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-800 disabled:opacity-50"
          >
            + New chat
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {chats.length === 0 && (
            <p className="px-2 py-4 text-sm text-neutral-500">No chats yet</p>
          )}
          {chats.map((chat) => (
            <div
              key={chat._id}
              className={`flex items-center rounded-lg ${
                chat._id === activeChatId ? "bg-neutral-800" : "hover:bg-neutral-900"
              }`}
            >
              <button
                onClick={() => onSelect(chat._id)}
                disabled={disabled}
                className="flex-1 truncate px-3 py-2 text-left text-sm"
              >
                {chat.title}
              </button>
              <button
                onClick={() => onDelete(chat._id)}
                disabled={disabled}
                aria-label="Delete chat"
                className="px-3 text-neutral-500 hover:text-red-400"
              >
                ✕
              </button>
            </div>
          ))}
        </nav>

        <div className="flex items-center justify-between border-t border-neutral-800 p-3 text-sm">
          <span className="truncate">{user.name}</span>
          <button onClick={onLogout} className="text-neutral-400 hover:text-white">
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
