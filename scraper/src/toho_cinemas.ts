import { Page } from "playwright";

const LIST_PAGE_URL = "https://hlo.tohotheater.jp/net/movie/TNPI3090J01.do";

const THEATER_PREFECTURE_MAP: Record<string, string> = {
  // 北海道
  "TOHOシネマズ すすきの": "北海道",
  // 青森県
  "TOHOシネマズ おいらせ下田": "青森県",
  // 秋田県
  "TOHOシネマズ 秋田": "秋田県",
  // 宮城県
  "TOHOシネマズ 仙台": "宮城県",
  // 茨城県
  "TOHOシネマズ ひたちなか": "茨城県",
  "TOHOシネマズ 水戸内原": "茨城県",
  // 栃木県
  "TOHOシネマズ 宇都宮": "栃木県",
  // 埼玉県
  "TOHOシネマズ ララポート富士見": "埼玉県",
  // 千葉県
  "TOHOシネマズ ララポート船橋": "千葉県",
  "TOHOシネマズ 市川コルトンプラザ": "千葉県",
  "TOHOシネマズ 柏": "千葉県",
  "TOHOシネマズ 八千代緑が丘": "千葉県",
  "TOHOシネマズ 流山おおたかの森": "千葉県",
  "TOHOシネマズ 市原": "千葉県",
  // 東京都
  "TOHOシネマズ 日比谷": "東京都",
  "TOHOシネマズ シャンテ": "東京都",
  "TOHOシネマズ 新宿": "東京都",
  "TOHOシネマズ 池袋": "東京都",
  "TOHOシネマズ 日本橋": "東京都",
  "TOHOシネマズ 上野": "東京都",
  "TOHOシネマズ 六本木ヒルズ": "東京都",
  "TOHOシネマズ 渋谷": "東京都",
  "TOHOシネマズ 大井町": "東京都",
  "TOHOシネマズ 西新井": "東京都",
  "TOHOシネマズ 南大沢": "東京都",
  "TOHOシネマズ 府中": "東京都",
  "TOHOシネマズ 立川立飛": "東京都",
  "TOHOシネマズ 錦糸町": "東京都",
  // 神奈川県
  "TOHOシネマズ 海老名": "神奈川県",
  "TOHOシネマズ 小田原": "神奈川県",
  "TOHOシネマズ 川崎": "神奈川県",
  "TOHOシネマズ ララポート横浜": "神奈川県",
  "TOHOシネマズ 上大岡": "神奈川県",
  // 山梨県
  "TOHOシネマズ 甲府": "山梨県",
  // 長野県
  "TOHOシネマズ 上田": "長野県",
  // 富山県
  "TOHOシネマズ ファボーレ富山": "富山県",
  "TOHOシネマズ 高岡": "富山県",
  // 静岡県
  "TOHOシネマズ 浜松": "静岡県",
  "TOHOシネマズ サンストリート浜北": "静岡県",
  "TOHOシネマズ ララポート磐田": "静岡県",
  // 愛知県
  "TOHOシネマズ 赤池": "愛知県",
  "TOHOシネマズ 津島": "愛知県",
  "TOHOシネマズ 東浦": "愛知県",
  "TOHOシネマズ 木曽川": "愛知県",
  // 岐阜県
  "TOHOシネマズ 岐阜": "岐阜県",
  "TOHOシネマズ マーレア岐阜": "岐阜県",
  // 京都府
  "TOHOシネマズ 二条": "京都府",
  // 大阪府
  "TOHOシネマズ 梅田": "大阪府",
  "TOHOシネマズ なんば": "大阪府",
  "TOHOシネマズ 泉北": "大阪府",
  "TOHOシネマズ くずはモール": "大阪府",
  "TOHOシネマズ セブンパークアリオ柏": "大阪府",
  "TOHOシネマズ ララポート門真": "大阪府",
  // 兵庫県
  "TOHOシネマズ 西宮OS": "兵庫県",
  "TOHOシネマズ 伊丹": "兵庫県",
  // 奈良県
  "TOHOシネマズ 橿原": "奈良県",
  // 岡山県
  "TOHOシネマズ 岡山": "岡山県",
  // 広島県
  "TOHOシネマズ 緑井": "広島県",
  // 愛媛県
  "TOHOシネマズ 新居浜": "愛媛県",
  // 高知県
  "TOHOシネマズ 高知": "高知県",
  // 福岡県
  "TOHOシネマズ ララポート福岡": "福岡県",
  "TOHOシネマズ 天神ソラリアプラザ": "福岡県",
  "TOHOシネマズ 福津": "福岡県",
  "TOHOシネマズ 野多目": "福岡県",
  // 長崎県
  "TOHOシネマズ 長崎": "長崎県",
  // 熊本県
  "TOHOシネマズ 熊本サクラマチ": "熊本県",
  "TOHOシネマズ 光の森": "熊本県",
  "TOHOシネマズ 浜線バイパス": "熊本県",
  "TOHOシネマズ 宇城": "熊本県",
  // 大分県
  "TOHOシネマズ 大分": "大分県",
  "TOHOシネマズ アミュプラザおおいた": "大分県",
  // 鹿児島県
  "TOHOシネマズ 与次郎": "鹿児島県",
};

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
  prefecture: string;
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

    const prefecture = THEATER_PREFECTURE_MAP[theaterName] ?? "";
    schedules.push({ theaterName, prefecture, showtimes });
  }

  return schedules;
}
