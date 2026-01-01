import AnimeCard from "./AnimeCard";

export default function AnimeList({ animes, title }) {
  if (!animes || animes.length === 0) {
    return (
      <div className="glass-card text-center">
        <p className="text-white/60">Аниме не найдено</p>
      </div>
    );
  }

  return (
    <section className="mb-12">
      {title && (
        <h2 className="text-2xl font-bold text-white mb-6 text-shadow">
          {title}
        </h2>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {animes.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>
    </section>
  );
}
