"""Seed database with initial data."""

import asyncio
import json
from pathlib import Path
from uuid import uuid4, UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.config import get_settings
from app.models import Organization, Person, Event

settings = get_settings()
DATA_DIR = Path(__file__).parent.parent.parent.parent / "data" / "seed"


async def seed_organizations(session: AsyncSession) -> dict[str, UUID]:
    """Seed organizations and return slug -> id mapping."""
    with open(DATA_DIR / "organizations.json") as f:
        orgs_data = json.load(f)
    
    slug_to_id = {}
    
    for org_data in orgs_data:
        # Check if exists
        existing = await session.execute(
            select(Organization).where(Organization.slug == org_data["slug"])
        )
        existing_org = existing.scalar_one_or_none()
        if existing_org:
            print(f"Organization {org_data['slug']} already exists, skipping")
            slug_to_id[org_data["slug"]] = existing_org.id
            continue
        
        org_id = uuid4()
        org = Organization(id=org_id, **org_data)
        session.add(org)
        slug_to_id[org_data["slug"]] = org_id
        print(f"Created organization: {org_data['name']}")
    
    await session.commit()
    return slug_to_id


async def seed_people(session: AsyncSession, org_slugs: dict[str, UUID]) -> dict[str, UUID]:
    """Seed people and return slug -> id mapping."""
    with open(DATA_DIR / "people.json") as f:
        people_data = json.load(f)
    
    slug_to_id = {}
    
    for person_data in people_data:
        # Check if exists
        existing = await session.execute(
            select(Person).where(Person.slug == person_data["slug"])
        )
        existing_person = existing.scalar_one_or_none()
        if existing_person:
            print(f"Person {person_data['slug']} already exists, skipping")
            slug_to_id[person_data["slug"]] = existing_person.id
            continue
        
        person_id = uuid4()
        
        # Map org slug to ID
        current_org = person_data.pop("current_org", None)
        current_org_id = None
        if current_org and current_org in org_slugs:
            current_org_id = org_slugs[current_org]
        
        person = Person(
            id=person_id,
            current_org_id=current_org_id,
            **person_data
        )
        session.add(person)
        slug_to_id[person_data["slug"]] = person_id
        print(f"Created person: {person_data['name']}")
    
    await session.commit()
    return slug_to_id


async def seed_events(
    session: AsyncSession, 
    org_slugs: dict[str, UUID], 
    person_slugs: dict[str, UUID]
):
    """Seed events."""
    with open(DATA_DIR / "events.json") as f:
        events_data = json.load(f)
    
    for event_data in events_data:
        # Check if event with same title and date exists
        existing = await session.execute(
            select(Event)
            .where(Event.title == event_data["title"])
            .where(Event.date == event_data["date"])
        )
        if existing.scalar_one_or_none():
            print(f"Event '{event_data['title'][:50]}...' already exists, skipping")
            continue
        
        # Map org slugs to IDs
        org_slugs_list = event_data.pop("orgs", [])
        org_ids = [org_slugs[s] for s in org_slugs_list if s in org_slugs]
        
        # Map person slugs to IDs
        person_slugs_list = event_data.pop("people", [])
        person_ids = [person_slugs[s] for s in person_slugs_list if s in person_slugs]
        
        # Get org and person objects
        orgs = []
        if org_ids:
            result = await session.execute(
                select(Organization).where(Organization.id.in_(org_ids))
            )
            orgs = list(result.scalars().all())
        
        people = []
        if person_ids:
            result = await session.execute(
                select(Person).where(Person.id.in_(person_ids))
            )
            people = list(result.scalars().all())
        
        event = Event(
            id=uuid4(),
            **event_data,
            organizations=orgs,
            people=people
        )
        session.add(event)
        print(f"Created event: {event_data['title'][:60]}...")
    
    await session.commit()


async def run_seed():
    """Run all seed operations."""
    engine = create_async_engine(settings.database_url, echo=False)
    async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        print("\n=== Seeding Organizations ===")
        org_slugs = await seed_organizations(session)
        
        print("\n=== Seeding People ===")
        person_slugs = await seed_people(session, org_slugs)
        
        print("\n=== Seeding Events ===")
        await seed_events(session, org_slugs, person_slugs)
        
        print("\n=== Seed Complete ===")
    
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(run_seed())
