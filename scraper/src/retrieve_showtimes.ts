import { chromium } from "playwright";
// import { fetchTohoNowPlaying, fetchTohoTheaters } from "./toho_cinemas";
import {
  fetchCinemas109NowPlaying,
  fetchCinemas109MovieDetail,
} from "./cinemas_109";

async function main(): Promise<void> {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);

  try {
    // const movies = await fetchTohoNowPlaying(page);

    // for (const movie of movies) {
    //   console.log(`\n[${movie.title}]`);
    //   await fetchTohoTheaters(page, movie);
    // }

    const movies = await fetchCinemas109NowPlaying(page);

    for (const movie of movies) {
      const detail = await fetchCinemas109MovieDetail(page, movie.url);
      console.log(`\n[${detail.url}]`);
      for (const { theaterName, prefecture, showtimes } of detail.theaters) {
        console.log(`  [${prefecture} ${theaterName}]`);
        for (const { startAt, endAt } of showtimes) {
          console.log(
            `    ${startAt.toLocaleString("ja-JP")} ~ ${endAt.toLocaleString("ja-JP")}`,
          );
        }
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
