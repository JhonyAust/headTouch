import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Menu, Search, UserCog, X } from "lucide-react";
import { FaUserCircle } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.webp";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useAuth, useSignOut } from "@/hooks/useAuth";
import { openAuthDialog } from "@/store/authDialogSlice";
import NavMenu from "./NavMenu";
import SearchBox from "./SearchBox";

function UserAvatar({ user }) {
  return (
    <Avatar className="border-2 border-white shadow-lg">
      <AvatarFallback className="bg-gradient-to-br from-purple-600 to-pink-600 text-white font-bold">{user.userName?.[0]?.toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

function AccountMenu({ user, trigger, onSelect, ...position }) {
  const navigate = useNavigate();
  const [signOut] = useSignOut();
  const leave = async () => {
    onSelect?.();
    await signOut();
    navigate("/");
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" {...position}>
        <DropdownMenuLabel className="truncate">Logged in as {user.userName}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user.role === "admin" && (
          <DropdownMenuItem onClick={() => { onSelect?.(); navigate("/admin/dashboard"); }}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Admin Panel
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => { onSelect?.(); navigate("/account"); }}>
          <UserCog className="mr-2 h-4 w-4" />
          My Account
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={leave}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Header() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => setSearchOpen(false), [pathname]);

  return (
    <header className="fixed top-0 z-40 w-full bg-white pt-safe">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Phone */}
        <div className="md:hidden flex items-center">
          <Button variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="rounded-full">
            <Menu className="h-6 w-6 text-ht_primary" />
          </Button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetContent side="left" className="w-[280px] overflow-y-auto bg-gradient-to-br from-white to-purple-50">
              <NavMenu title="Browse" onNavigate={closeMenu}>
                <div className="border-t border-purple-200 pt-4">
                  {user ? (
                    <AccountMenu
                      user={user}
                      onSelect={closeMenu}
                      trigger={
                        <button className="flex w-full items-center gap-3 p-2 rounded-lg hover:bg-purple-50 transition-colors">
                          <UserAvatar user={user} />
                          <span className="font-semibold text-gray-700 truncate">{user.userName}</span>
                        </button>
                      }
                    />
                  ) : (
                    <button
                      onClick={() => { closeMenu(); dispatch(openAuthDialog()); }}
                      className="flex w-full items-center gap-3 p-2 rounded-lg hover:bg-purple-50 transition-colors"
                    >
                      <FaUserCircle className="text-purple-600 text-2xl" />
                      <span className="font-semibold text-gray-700">Login</span>
                    </button>
                  )}
                </div>
              </NavMenu>
            </SheetContent>
          </Sheet>
        </div>

        <Link to="/" className="flex md:hidden justify-center flex-1">
          <img src={logo} width="160" height="48" className="h-10 w-32 sm:h-12 sm:w-40" alt="HeadTouch" />
        </Link>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSearchOpen((open) => !open)}
          aria-label={searchOpen ? "Close search" : "Open search"}
          aria-expanded={searchOpen}
          className="md:hidden rounded-full text-ht_primary hover:text-ht_primary"
        >
          {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
        </Button>

        {/* Tablet and desktop */}
        <div className="hidden md:flex items-center justify-between w-full">
          <Link to="/" className="flex items-center transition-transform duration-300 hover:scale-105">
            <img src={logo} width="160" height="48" className="h-12 w-40" alt="HeadTouch" />
          </Link>
          <div className="flex-1 flex justify-center px-8">
            <div className="w-full max-w-2xl"><SearchBox /></div>
          </div>
          {user ? (
            <AccountMenu
              user={user}
              align="end"
              trigger={<button aria-label="Account menu" className="rounded-full"><UserAvatar user={user} /></button>}
            />
          ) : (
            <button onClick={() => dispatch(openAuthDialog())} aria-label="Login" className="p-2 rounded-full hover:bg-purple-50 hover:scale-110 transition-all duration-300">
              <FaUserCircle className="text-purple-600 text-3xl" />
            </button>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="md:hidden px-4 animate-in slide-in-from-top-2 fade-in border-y border-purple-100 bg-gradient-to-br from-white via-purple-50 to-pink-50 py-4 duration-300">
          <SearchBox showButton onSearch={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}
