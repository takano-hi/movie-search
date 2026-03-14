import { Page } from "playwright";

const LIST_PAGE_URL = "https://hlo.tohotheater.jp/net/movie/TNPI3090J01.do";

type Movie = {
  id: string;
  title: string;
  url: string;
};

type Showtime = {
  startAt: Date;
  endAt: Date;
};

type TheaterSchedule = {
  theaterName: string;
  showtimes: Showtime[];
};

// "8:45 ~ 11:05" のような文字列と日付を組み合わせて startAt / endAt を生成する
// 終了時刻が開始時刻より小さい場合は日をまたいでいると判断する
function parseShowtime(date: Date, timeText: string): Showtime {
  const match = timeText.match(/(\d+):(\d+)\s*~\s*(\d+):(\d+)/);
  if (!match) throw new Error(`上映時刻のパースに失敗しました: ${timeText}`);

  const [startHour, startMin, endHour, endMin] = match.slice(1).map(Number);

  const startAt = new Date(date);
  startAt.setHours(startHour, startMin, 0, 0);

  const endAt = new Date(date);
  endAt.setHours(endHour, endMin, 0, 0);
  if (endAt <= startAt) endAt.setDate(endAt.getDate() + 1);

  return { startAt, endAt };
}

// "3/14(土)" のような文字列を Date に変換する
// 月が現在の月以上なら今年、そうでなければ来年と判断する
function parseScheduleDate(dateText: string): Date {
  const match = dateText.match(/(\d+)\/(\d+)/);
  if (!match) throw new Error(`日付のパースに失敗しました: ${dateText}`);

  const month = parseInt(match[1], 10);
  const day = parseInt(match[2], 10);

  const now = new Date();
  const year =
    month >= now.getMonth() + 1 ? now.getFullYear() : now.getFullYear() + 1;

  return new Date(year, month - 1, day);
}

export async function fetchTohoNowPlaying(page: Page): Promise<Movie[]> {
  await page.goto(LIST_PAGE_URL);
  await page.waitForSelector(".movies-item");

  const movies = await page.$$eval(".movies-item", (items) =>
    items.map((item) => {
      const DETAIL_PAGE_URL =
        "https://hlo.tohotheater.jp/net/movie/TNPI3060J01.do";
      const movieCode = item.querySelector(".movies-image-inner")?.id ?? "";

      const url = new URL(DETAIL_PAGE_URL);
      url.searchParams.set("sakuhin_cd", movieCode);

      return {
        id: movieCode,
        title: item.querySelector(".movies-title")?.textContent?.trim() ?? "",
        url: url.toString(),
      };
    }),
  );

  return movies;
}

export async function fetchTohoTheaters(
  page: Page,
  movie: Movie,
): Promise<TheaterSchedule[]> {
  await page.goto(movie.url);

  const theaterTitles = page
    .locator(".theater-list-title")
    .filter({ visible: true });
  const theaterCount = await theaterTitles.count();
  const schedules: TheaterSchedule[] = [];

  for (let i = 0; i < theaterCount; i++) {
    const titleLocator = theaterTitles.nth(i);
    const theaterName = (await titleLocator.textContent())?.trim() ?? "";

    await titleLocator.click();

    const panel = titleLocator
      .locator("..")
      .locator(".theater-list-toggle-panel");
    const dateTabs = panel.locator(".schedule-tab-dates");
    await dateTabs.first().waitFor();

    const dateCount = await dateTabs.count();
    const showtimes: Showtime[] = [];

    for (let j = 0; j < dateCount; j++) {
      const dateTab = dateTabs.nth(j);
      const dateText = (await dateTab.textContent())?.trim() ?? "";
      const date = parseScheduleDate(dateText);

      await dateTab.click();

      const timeLocators = panel.locator(".schedule-body-section-item p.time");
      const timeCount = await timeLocators.count();

      for (let k = 0; k < timeCount; k++) {
        const timeText =
          (await timeLocators.nth(k).textContent())?.trim() ?? "";
        if (timeText) showtimes.push(parseShowtime(date, timeText));
      }
    }

    schedules.push({ theaterName, showtimes });
    console.log(`  [${theaterName}]`);
    showtimes.forEach(({ startAt, endAt }) =>
      console.log(
        `    ${startAt.toLocaleString("ja-JP")} ~ ${endAt.toLocaleString("ja-JP")}`,
      ),
    );
  }

  return schedules;
}
