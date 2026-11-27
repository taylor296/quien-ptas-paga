import Ruleta from "@/components/Ruleta";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-6 px-4 py-8 sm:gap-10 sm:py-12">
      <header className="text-center">
        <h1 className="text-3xl font-black sm:text-5xl">¿Quién paga? 🎰</h1>
        <p className="mt-2 text-sm text-gray-400 sm:text-base">Añade los nombres, gira la ruleta y que decida la suerte.</p>
      </header>
      <Ruleta />
    </main>
  );
}
