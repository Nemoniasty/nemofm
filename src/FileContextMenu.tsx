import { useState, useEffect, ReactNode } from "react";

interface Props {
  path: string;
  children: ReactNode; // Your file item goes inside here
}

function FileContextMenu({ path, children }: Props) {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation(); // Prevents triggering a parent container's context menu
    setMenu({ x: e.clientX, y: e.clientY });
  };

    useEffect(() => {
        if (!menu) return;
        const handleClose = () => setMenu(null);
        const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMenu(null);
        };

        window.addEventListener("click", handleClose);
        window.addEventListener("contextmenu", handleClose, { capture: true });
        window.addEventListener("keydown", handleKeyDown);

        return () => {
        window.removeEventListener("click", handleClose);
        window.removeEventListener("contextmenu", handleClose, { capture: true });
        window.removeEventListener("keydown", handleKeyDown);
        };
    }, [menu]);


  return (
    <div onContextMenu={handleContextMenu}>
      {children}

      {menu && (
        <ul
          onClick={(e) => e.stopPropagation()}
          onContextMenu={e=>e.preventDefault}
          style={{
            position: "fixed",
            top: menu.y,
            left: menu.x,
            background: "#222",
            color: "#fff",
            listStyle: "none",
            padding: "8px 0",
            margin: 0,
            borderRadius: "6px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            zIndex: 1000,
          }}
        >
          <li
            style={{ padding: "6px 16px", cursor: "pointer" }}
            onClick={async () => {
                await navigator.clipboard.writeText(path);
              console.log("Copy:", path);
              setMenu(null);
            }}
            onContextMenu={e=>e.preventDefault}
          >
            Copy Path
          </li>
          <li
            style={{ padding: "6px 16px", cursor: "pointer" }}
            onClick={() => {
              console.log("Delete:", path);
              setMenu(null);
            }}
            onContextMenu={e=>e.preventDefault}
          >
            Delete
          </li>
        </ul>
      )}
    </div>
  );
}

export default FileContextMenu;
