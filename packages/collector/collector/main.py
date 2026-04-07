"""Main collector orchestration."""

import asyncio
import logging
from datetime import datetime

from collector.sources.rss import RSSCollector
from collector.sources.linkedin import LinkedInScraper

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# RSS feeds to monitor
RSS_FEEDS = [
    # Company blogs
    ("https://openai.com/blog/rss.xml", "openai"),
    ("https://www.anthropic.com/rss.xml", "anthropic"),
    ("https://blog.google/technology/ai/rss/", "google-deepmind"),
    ("https://ai.meta.com/blog/rss/", "meta-ai"),
    
    # News sources
    ("https://www.theverge.com/ai-artificial-intelligence/rss/index.xml", None),
    ("https://www.wired.com/feed/tag/ai/latest/rss", None),
    ("https://techcrunch.com/tag/artificial-intelligence/feed/", None),
]


async def run_rss_collection():
    """Collect from RSS feeds."""
    collector = RSSCollector()
    
    all_items = []
    for feed_url, org_slug in RSS_FEEDS:
        try:
            items = await collector.fetch_feed(feed_url, org_slug)
            all_items.extend(items)
            logger.info(f"Collected {len(items)} items from {feed_url}")
        except Exception as e:
            logger.error(f"Error collecting from {feed_url}: {e}")
    
    return all_items


async def main():
    """Run all collectors."""
    logger.info(f"Starting collection at {datetime.utcnow().isoformat()}")
    
    # Run RSS collection
    rss_items = await run_rss_collection()
    logger.info(f"Total RSS items: {len(rss_items)}")
    
    # TODO: Process items into events
    # TODO: Store in database
    
    logger.info("Collection complete")


if __name__ == "__main__":
    asyncio.run(main())
