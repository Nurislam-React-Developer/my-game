import AnimeList from "@/components/anime/AnimeList";
import { animeApi } from "@/lib/api/animeApi";

export default async function Home() {
  const animes = await animeApi.getAll();
  const popularAnimes = await animeApi.getPopular();

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-16 fade-in">
          <h1 className="text-6xl font-bold text-white mb-6 shine-effect text-shadow">
            🌟 AnimeGlass
          </h1>
          <p className="text-white/80 text-xl mb-8 max-w-2xl mx-auto">
            Откройте для себя мир аниме с современным glassmorphism дизайном
          </p>
        </section>

        {/* Anime Lists */}
        <div className="slide-up space-y-12">
          {popularAnimes && popularAnimes.length > 0 && (
            <AnimeList animes={popularAnimes} title="🔥 Популярное сейчас" />
          )}

          {animes && animes.length > 0 && (
            <AnimeList animes={animes} title="📺 Все аниме" />
          )}
        </div>
      </div>
    </div>
  );
}
