"""RSS feed collector."""

import asyncio
from dataclasses import dataclass
from datetime import datetime
from typing import Optional

import feedparser
import httpx


@dataclass
class FeedItem:
    """Parsed RSS feed item."""
    title: str
    url: str
    published: datetime
    summary: str
    org_slug: Optional[str]
    source_url: str


class RSSCollector:
    """Collect and parse RSS feeds."""

    def __init__(self):
        self.client = httpx.AsyncClient(
            timeout=30.0,
            follow_redirects=True,
            headers={"User-Agent": "AIGovernanceTracker/1.0"}
        )

    async def fetch_feed(self, feed_url: str, org_slug: Optional[str] = None) -> list[FeedItem]:
        """Fetch and parse an RSS feed."""
        try:
            response = await self.client.get(feed_url)
            response.raise_for_status()
        except httpx.HTTPError as e:
            raise RuntimeError(f"Failed to fetch {feed_url}: {e}")

        feed = feedparser.parse(response.text)
        items = []

        for entry in feed.entries:
            published = None
            if hasattr(entry, 'published_parsed') and entry.published_parsed:
                published = datetime(*entry.published_parsed[:6])
            elif hasattr(entry, 'updated_parsed') and entry.updated_parsed:
                published = datetime(*entry.updated_parsed[:6])
            else:
                published = datetime.utcnow()

            items.append(FeedItem(
                title=entry.get('title', ''),
                url=entry.get('link', ''),
                published=published,
                summary=entry.get('summary', ''),
                org_slug=org_slug,
                source_url=feed_url,
            ))

        return items

    async def close(self):
        await self.client.aclose()
