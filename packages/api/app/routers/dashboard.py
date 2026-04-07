from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Organization, Person, Event
from app.schemas import DashboardMetrics

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/metrics", response_model=DashboardMetrics)
async def get_dashboard_metrics(db: AsyncSession = Depends(get_db)):
    """Get key dashboard metrics."""
    
    # Total counts
    total_orgs = await db.scalar(select(func.count()).select_from(Organization)) or 0
    total_people = await db.scalar(select(func.count()).select_from(Person)) or 0
    total_events = await db.scalar(select(func.count()).select_from(Event)) or 0
    
    # Events in last 30 days
    thirty_days_ago = (datetime.utcnow() - timedelta(days=30)).strftime("%Y-%m-%d")
    events_30d = await db.scalar(
        select(func.count())
        .select_from(Event)
        .where(Event.date >= thirty_days_ago)
    ) or 0
    
    # Notable departures in last 90 days
    ninety_days_ago = (datetime.utcnow() - timedelta(days=90)).strftime("%Y-%m-%d")
    departures_90d = await db.scalar(
        select(func.count())
        .select_from(Event)
        .where(Event.type == "departure")
        .where(Event.date >= ninety_days_ago)
        .where(Event.significance >= 6)
    ) or 0
    
    # Total safety headcount across all orgs
    total_safety = await db.scalar(
        select(func.sum(Organization.safety_headcount))
    ) or 0
    
    # Average safety percentage
    orgs_result = await db.execute(
        select(Organization)
        .where(Organization.total_headcount.isnot(None))
        .where(Organization.safety_headcount.isnot(None))
        .where(Organization.total_headcount > 0)
    )
    orgs_with_headcount = orgs_result.scalars().all()
    
    avg_safety_pct = 0.0
    if orgs_with_headcount:
        percentages = [
            (o.safety_headcount / o.total_headcount * 100)
            for o in orgs_with_headcount
            if o.total_headcount and o.safety_headcount
        ]
        if percentages:
            avg_safety_pct = sum(percentages) / len(percentages)
    
    return DashboardMetrics(
        total_organizations=total_orgs,
        total_people=total_people,
        total_events=total_events,
        events_last_30_days=events_30d,
        notable_departures_last_90_days=departures_90d,
        total_safety_headcount=total_safety,
        avg_safety_percentage=round(avg_safety_pct, 1)
    )
