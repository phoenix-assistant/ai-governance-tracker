from uuid import UUID
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import Event, Organization, Person, event_organizations, event_people
from app.schemas import EventCreate, EventUpdate, EventResponse, TimelineEvent, PaginatedResponse

router = APIRouter(prefix="/events", tags=["events"])


@router.get("", response_model=PaginatedResponse[EventResponse])
async def list_events(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: str | None = None,
    org_id: UUID | None = None,
    person_id: UUID | None = None,
    min_significance: int = Query(1, ge=1, le=10),
    category: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List events with optional filters."""
    query = select(Event).options(
        selectinload(Event.organizations),
        selectinload(Event.people)
    )
    
    if type:
        query = query.where(Event.type == type)
    
    if min_significance > 1:
        query = query.where(Event.significance >= min_significance)
    
    if category:
        query = query.where(Event.categories.contains([category]))
    
    if start_date:
        query = query.where(Event.date >= start_date)
    
    if end_date:
        query = query.where(Event.date <= end_date)
    
    if org_id:
        query = query.join(event_organizations).where(event_organizations.c.org_id == org_id)
    
    if person_id:
        query = query.join(event_people).where(event_people.c.person_id == person_id)
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query) or 0
    
    # Order by date descending, then significance
    query = query.order_by(desc(Event.date), desc(Event.significance))
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    events = result.scalars().unique().all()
    
    return PaginatedResponse(
        data=events,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size
    )


@router.get("/timeline", response_model=list[TimelineEvent])
async def get_timeline(
    limit: int = Query(50, ge=1, le=200),
    min_significance: int = Query(3, ge=1, le=10),
    db: AsyncSession = Depends(get_db),
):
    """Get recent events for timeline view."""
    query = (
        select(Event)
        .options(selectinload(Event.organizations), selectinload(Event.people))
        .where(Event.significance >= min_significance)
        .order_by(desc(Event.date), desc(Event.significance))
        .limit(limit)
    )
    
    result = await db.execute(query)
    events = result.scalars().unique().all()
    
    timeline = []
    for event in events:
        timeline.append(TimelineEvent(
            id=event.id,
            type=event.type,
            title=event.title,
            date=event.date,
            significance=event.significance,
            orgs=[{"id": o.id, "name": o.name, "slug": o.slug} for o in event.organizations],
            people=[{"id": p.id, "name": p.name, "slug": p.slug} for p in event.people],
            categories=event.categories or []
        ))
    
    return timeline


@router.get("/{event_id}", response_model=EventResponse)
async def get_event(event_id: UUID, db: AsyncSession = Depends(get_db)):
    """Get event details by ID."""
    query = (
        select(Event)
        .options(selectinload(Event.organizations), selectinload(Event.people))
        .where(Event.id == event_id)
    )
    result = await db.execute(query)
    event = result.scalar_one_or_none()
    
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    return event


@router.post("", response_model=EventResponse, status_code=201)
async def create_event(
    event_data: EventCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new event."""
    # Extract relationship IDs
    org_ids = event_data.org_ids
    person_ids = event_data.person_ids
    
    # Create event without relationships first
    event_dict = event_data.model_dump(exclude={"org_ids", "person_ids"})
    event = Event(**event_dict)
    
    # Add organizations
    if org_ids:
        orgs_result = await db.execute(select(Organization).where(Organization.id.in_(org_ids)))
        event.organizations = list(orgs_result.scalars().all())
    
    # Add people
    if person_ids:
        people_result = await db.execute(select(Person).where(Person.id.in_(person_ids)))
        event.people = list(people_result.scalars().all())
    
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return event


@router.patch("/{event_id}", response_model=EventResponse)
async def update_event(
    event_id: UUID,
    event_data: EventUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update an event."""
    query = (
        select(Event)
        .options(selectinload(Event.organizations), selectinload(Event.people))
        .where(Event.id == event_id)
    )
    result = await db.execute(query)
    event = result.scalar_one_or_none()
    
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    update_data = event_data.model_dump(exclude_unset=True)
    
    # Handle relationship updates
    if "org_ids" in update_data:
        org_ids = update_data.pop("org_ids")
        if org_ids is not None:
            orgs_result = await db.execute(select(Organization).where(Organization.id.in_(org_ids)))
            event.organizations = list(orgs_result.scalars().all())
    
    if "person_ids" in update_data:
        person_ids = update_data.pop("person_ids")
        if person_ids is not None:
            people_result = await db.execute(select(Person).where(Person.id.in_(person_ids)))
            event.people = list(people_result.scalars().all())
    
    for field, value in update_data.items():
        setattr(event, field, value)
    
    await db.commit()
    await db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=204)
async def delete_event(event_id: UUID, db: AsyncSession = Depends(get_db)):
    """Delete an event."""
    query = select(Event).where(Event.id == event_id)
    result = await db.execute(query)
    event = result.scalar_one_or_none()
    
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    await db.delete(event)
    await db.commit()
