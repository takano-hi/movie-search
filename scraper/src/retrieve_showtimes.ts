import { chromium } from "playwright";
import { fetchTohoNowPlaying, fetchTohoTheaters } from "./toho_cinemas";

async function main(): Promise<void> {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    const movies = await fetchTohoNowPlaying(page);
    // console.log(`取得件数: ${movies.length} 件`);

    for (const movie of movies) {
      console.log(`\n[${movie.title}]`);
      await fetchTohoTheaters(page, movie);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
