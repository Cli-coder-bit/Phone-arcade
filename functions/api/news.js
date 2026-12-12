const FEEDS = [
  { name: "Everyeye", url: "https://www.everyeye.it/feed/feed_news_rss.asp" },
  { name: "Multiplayer.it", url: "https://multiplayer.it/feed/rss/homepage/" }
];

function decodeEntities(value = "") {
  return value
    .replace(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]*>/g, " ")
    .replace(/\\s+/g, " ")
    .trim();
}

function readTag(xml, tagNames) {
  for (const tag of tagNames) {
    const match = xml.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + "\\s*>", "i"));
    if (match) return decodeEntities(match[1]);
  }
  return "";
}

function parseFeed(xml, source) {
  const items = xml.match(/<item(?:\\s[^>]*)?>[\\s\\S]*?<\\/item\\s*>/gi) || [];
  return items.map(item => ({
    title: readTag(item, ["title"]),
    description: readTag(item, ["description", "content:encoded", "summary"]),
    link: readTag(item, ["link", "guid"]),
    date: readTag(item, ["pubDate", "published", "updated"]),
    source
  })).filter(item => item.title && /^https?:\\/\\//i.test(item.link));
}

export async function onRequestGet() {
  const results = await Promise.all(FEEDS.map(async feed => {
    try {
      const response = await fetch(feed.url, {
        headers: { "User-Agent": "PhoneArcade-News/1.0", "Accept": "application/rss+xml, application/xml, text/xml" },
        signal: AbortSignal.timeout(9000)
      });
      if (!response.ok) throw new Error("RSS HTTP " + response.status);
      return parseFeed(await response.text(), feed.name);
    } catch {
      return [];
    }
  }));

  const articles = results.flat()
    .map(item => ({ ...item, timestamp: Date.parse(item.date) || 0 }))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 30)
    .map(({ timestamp, ...item }) => item);

  return new Response(JSON.stringify({
    articles,
    updatedAt: new Date().toISOString(),
    sources: FEEDS.map(feed => feed.name)
  }), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=900, s-maxage=900"
    }
  });
}
