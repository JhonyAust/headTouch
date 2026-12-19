import { Link, useNavigate } from "react-router-dom";
import { SheetTitle } from "@/components/ui/sheet";
import { menuItems } from "@/config";

const linkClass = "block py-2 pl-3 rounded-lg hover:bg-purple-50 hover:text-purple-600 transition-colors";

/** Contents of the slide-out menu, shared by the phone header and the desktop category button. */
export default function NavMenu({ title, onNavigate, children }) {
  const navigate = useNavigate();
  const go = (path) => {
    navigate(path);
    onNavigate();
  };

  return (
    <nav className="p-4 space-y-6">
      <div className="pb-4 border-b border-purple-200">
        <SheetTitle className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-lg font-bold text-transparent">{title}</SheetTitle>
      </div>

      <ul className="space-y-3">
        {menuItems.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => go(item.path)}
              className="w-full text-left pl-3 py-2 rounded-lg border border-transparent hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-200 hover:text-purple-600 transition-all"
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <ul className="space-y-3 text-sm border-t border-purple-200 pt-4">
        <li><Link to="/about" onClick={onNavigate} className={linkClass}>About Us</Link></li>
        <li><Link to="/contact" onClick={onNavigate} className={linkClass}>Contact Us</Link></li>
      </ul>

      {children}
    </nav>
  );
}
