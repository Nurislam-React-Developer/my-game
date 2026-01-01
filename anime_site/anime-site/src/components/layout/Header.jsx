"use client";
import { useState } from "react";
import Link from "next/link";
import { Search, User, Menu, X, Heart, Bookmark } from "lucide-react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  return (
    <header className="navbar-glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl">🌟</div>
            <span className="text-white font-bold text-xl">AnimeGlass</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/anime"
              className="text-white/80 hover:text-white transition-colors"
            >
              Каталог
            </Link>
            <Link
              href="/trending"
              className="text-white/80 hover:text-white transition-colors"
            >
              Популярное
            </Link>
            <Link
              href="/watchlist"
              className="text-white/80 hover:text-white transition-colors"
            >
              Мой список
            </Link>
          </nav>

          {/* Search and User Actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 text-white/80 hover:text-white transition-colors"
              >
                <Search size={20} />
              </button>
              {isSearchOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-card">
                  <input
                    type="text"
                    placeholder="Поиск аниме..."
                    className="w-full bg-transparent text-white placeholder-white/60 border-none outline-none"
                    autoFocus
                  />
                </div>
              )}
            </div>

            {/* User Actions */}
            <button className="p-2 text-white/80 hover:text-white transition-colors">
              <Heart size={20} />
            </button>
            <button className="p-2 text-white/80 hover:text-white transition-colors">
              <Bookmark size={20} />
            </button>

            {/* User Profile */}
            <div className="relative">
              <button className="glass-button flex items-center space-x-2 py-2 px-3">
                <User size={16} />
                <span className="hidden sm:inline text-white">Профиль</span>
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-white"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4">
            <nav className="flex flex-col space-y-3">
              <Link
                href="/anime"
                className="text-white/80 hover:text-white transition-colors"
              >
                Каталог
              </Link>
              <Link
                href="/trending"
                className="text-white/80 hover:text-white transition-colors"
              >
                Популярное
              </Link>
              <Link
                href="/watchlist"
                className="text-white/80 hover:text-white transition-colors"
              >
                Мой список
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
