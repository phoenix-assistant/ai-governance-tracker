from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Organization, Event, event_organizations
from app.schemas import (
    OrganizationCreate, OrganizationUpdate, OrganizationResponse,
    OrgSummaryCard, PaginatedResponse
)

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.get("", response_model=PaginatedResponse[OrgSummaryCard])
async def list_organizations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List all tracked organizations with summary cards."""
    query = select(Organization)
    
    if type:
        query = query.where(Organization.type == type)
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query) or 0
    
    # Paginate
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    orgs = result.scalars().all()
    
    # Build summary cards with event counts
    cards = []
    for org in orgs:
        # Count recent events (last 30 days)
        event_count_query = (
            select(func.count())
            .select_from(Event)
            .join(event_organizations)
            .where(event_organizations.c.org_id == org.id)
        )
        recent_events = await db.scalar(event_count_query) or 0
        
        safety_pct = None
        if org.total_headcount and org.safety_headcount:
            safety_pct = round((org.safety_headcount / org.total_headcount) * 100, 1)
        
        cards.append(OrgSummaryCard(
            id=org.id,
            name=org.name,
            slug=org.slug,
            logo_url=org.logo_url,
            total_headcount=org.total_headcount,
            safety_headcount=org.safety_headcount,
            safety_percentage=safety_pct,
            latest_valuation_usd=org.latest_valuation_usd,
            recent_events_count=recent_events,
            headcount_trend="unknown"  # TODO: Calculate from history
        ))
    
    return PaginatedResponse(
        data=cards,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size
    )


@router.get("/{slug}", response_model=OrganizationResponse)
async def get_organization(slug: str, db: AsyncSession = Depends(get_db)):
    """Get detailed organization profile by slug."""
    query = select(Organization).where(Organization.slug == slug)
    result = await db.execute(query)
    org = result.scalar_one_or_none()
    
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    return org


@router.post("", response_model=OrganizationResponse, status_code=201)
async def create_organization(
    org_data: OrganizationCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new organization."""
    # Check for duplicate slug
    existing = await db.execute(
        select(Organization).where(Organization.slug == org_data.slug)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Organization with this slug already exists")
    
    org = Organization(**org_data.model_dump())
    db.add(org)
    await db.commit()
    await db.refresh(org)
    return org


@router.patch("/{slug}", response_model=OrganizationResponse)
async def update_organization(
    slug: str,
    org_data: OrganizationUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update an organization."""
    query = select(Organization).where(Organization.slug == slug)
    result = await db.execute(query)
    org = result.scalar_one_or_none()
    
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    update_data = org_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(org, field, value)
    
    await db.commit()
    await db.refresh(org)
    return org


@router.delete("/{slug}", status_code=204)
async def delete_organization(slug: str, db: AsyncSession = Depends(get_db)):
    """Delete an organization."""
    query = select(Organization).where(Organization.slug == slug)
    result = await db.execute(query)
    org = result.scalar_one_or_none()
    
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    await db.delete(org)
    await db.commit()
