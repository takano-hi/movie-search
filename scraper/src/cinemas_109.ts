import { Page } from "playwright";

const NOW_PLAYING_URL = "https://109cinemas.net/nowshowing/";

const THEATER_PREFECTURE_MAP: Record<string, string> = {
  "109シネマズ富谷": "宮城県",
  "109シネマズプレミアム新宿": "東京都",
  "109シネマズ木場": "東京都",
  "109シネマズ二子玉川": "東京都",
  "109シネマズグランベリーパーク": "東京都",
  "109シネマズ港北": "神奈川県",
  "109シネマズ川崎": "神奈川県",
  "109シネマズ湘南": "神奈川県",
  "ムービル": "神奈川県",
  "109シネマズゆめが丘": "神奈川県",
  "109シネマズ佐野": "栃木県",
  "109シネマズ菖蒲": "埼玉県",
  "109シネマズ明和": "三重県",
  "109シネマズ四日市": "三重県",
  "109シネマズ名古屋": "愛知県",
  "109シネマズ箕面": "大阪府",
  "109シネマズ大阪エキスポシティ": "大阪府",
  "109シネマズHAT神戸": "兵庫県",
  "109シネマズ広島": "広島県",
  "109シネマズ佐賀": "佐賀県",
};

type Showtime = {
  startAt: Date;
  endAt: Date;
};

type TheaterSchedule = {
  theaterName: string;
  prefecture: string;
  showtimes: Showtime[];
};

type MovieDetail = {
  url: string;
  theaters: TheaterSchedule[];
};

function parseShowtime(
  date: Date,
  startText: string,
  endText: string,
): Showtime {
  const parseTime = (text: string): [number, number] => {
    const match = text.match(/(\d+):(\d+)/);
    if (!match) throw new Error(`時刻のパースに失敗しました: ${text}`);
    return [parseInt(match[1], 10), parseInt(match[2], 10)];
  };

  const [startHour, startMin] = parseTime(startText);
  const [endHour, endMin] = parseTime(endText);

  const startAt = new Date(date);
  startAt.setHours(startHour, startMin, 0, 0);

  const endAt = new Date(date);
  endAt.setHours(endHour, endMin, 0, 0);
  if (endAt <= startAt) endAt.setDate(endAt.getDate() + 1);

  return { startAt, endAt };
}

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

export async function fetchCinemas109NowPlaying(
  page: Page,
): Promise<{ url: string }[]> {
  await page.goto(NOW_PLAYING_URL);
  await page.waitForSelector(".movies-list-movie .main a");

  const movies = await page.$$eval(".movies-list-movie .main a", (anchors) =>
    anchors.map((a) => ({ url: (a as HTMLAnchorElement).href })),
  );

  return movies;
}

export async function fetchCinemas109MovieDetail(
  page: Page,
  url: string,
): Promise<MovieDetail> {
  await page.goto(url);
  await page.waitForSelector(".theater-acoddion-btn");

  const accordionBtns = page
    .locator(".theater-acoddion-btn")
    .filter({ visible: true });
  const theaterCount = await accordionBtns.count();
  const theaters: TheaterSchedule[] = [];

  for (let i = 0; i < theaterCount; i++) {
    const btn = accordionBtns.nth(i);
    await btn.click();

    const dd = btn.locator("..").locator("dd");
    await dd.waitFor();

    const theaterName =
      (await dd.locator(".schedule-theatre h3").textContent())?.trim() ?? "";

    if (i > 1) break; // とりあえず2劇場分だけ取得する

    // サイト側のタイポにより "calender"
    const dateTabs = dd.locator(".calender .flipsnap li.item");
    const dateCount = await dateTabs.count();
    const showtimes: Showtime[] = [];

    for (let j = 0; j < dateCount; j++) {
      const dateTab = dateTabs.nth(j);
      const dateText =
        (await dateTab.locator("time").textContent())?.trim() ?? "";
      const date = parseScheduleDate(dateText);

      // 最初の5件は a 要素あり、6件目以降は li.item 直下に data-target のみ
      // どちらも viewport 外の可能性があるため dispatchEvent で発火
      const anchor = dateTab.locator("a");
      if ((await anchor.count()) > 0) {
        await anchor.dispatchEvent("click");
      } else {
        await dateTab.dispatchEvent("click");
      }

      // .timetable-movie に ul.timetable が挿入されるまで待つ
      const timetableMovie = dd.locator(".timetable-movie");
      await timetableMovie.locator("ul.timetable").first().waitFor();

      // li.check_date のみ対象（li.theatre はスクリーン名で時刻なし）
      const checkDates = timetableMovie.locator("li.check_date");
      const checkDateCount = await checkDates.count();

      for (let k = 0; k < checkDateCount; k++) {
        const item = checkDates.nth(k);
        const startText =
          (await item.locator("time.start").textContent())?.trim() ?? "";
        const endText =
          (await item.locator("time.end").textContent())?.trim() ?? "";
        if (startText && endText) {
          showtimes.push(parseShowtime(date, startText, endText));
        }
      }
    }

    const prefecture = THEATER_PREFECTURE_MAP[theaterName] ?? "";
    theaters.push({ theaterName, prefecture, showtimes });
  }

  return { url, theaters };
}
