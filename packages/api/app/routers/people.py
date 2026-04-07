from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Person
from app.schemas import PersonCreate, PersonUpdate, PersonResponse, PaginatedResponse

router = APIRouter(prefix="/people", tags=["people"])


@router.get("", response_model=PaginatedResponse[PersonResponse])
async def list_people(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    notable_only: bool = False,
    tag: str | None = None,
    org_id: UUID | None = None,
    search: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List people with optional filters."""
    query = select(Person)
    
    if notable_only:
        query = query.where(Person.is_notable == True)
    
    if tag:
        query = query.where(Person.tags.contains([tag]))
    
    if org_id:
        query = query.where(Person.current_org_id == org_id)
    
    if search:
        query = query.where(
            or_(
                Person.name.ilike(f"%{search}%"),
                Person.bio.ilike(f"%{search}%")
            )
        )
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query) or 0
    
    # Paginate
    query = query.order_by(Person.is_notable.desc(), Person.name)
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    people = result.scalars().all()
    
    return PaginatedResponse(
        data=people,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size
    )


@router.get("/{slug}", response_model=PersonResponse)
async def get_person(slug: str, db: AsyncSession = Depends(get_db)):
    """Get person details by slug."""
    query = select(Person).where(Person.slug == slug)
    result = await db.execute(query)
    person = result.scalar_one_or_none()
    
    if not person:
        raise HTTPException(status_code=404, detail="Person not found")
    
    return person


@router.post("", response_model=PersonResponse, status_code=201)
async def create_person(
    person_data: PersonCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new person."""
    existing = await db.execute(
        select(Person).where(Person.slug == person_data.slug)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Person with this slug already exists")
    
    person = Person(**person_data.model_dump())
    db.add(person)
    await db.commit()
    await db.refresh(person)
    return person


@router.patch("/{slug}", response_model=PersonResponse)
async def update_person(
    slug: str,
    person_data: PersonUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update a person."""
    query = select(Person).where(Person.slug == slug)
    result = await db.execute(query)
    person = result.scalar_one_or_none()
    
    if not person:
        raise HTTPException(status_code=404, detail="Person not found")
    
    update_data = person_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(person, field, value)
    
    await db.commit()
    await db.refresh(person)
    return person


@router.delete("/{slug}", status_code=204)
async def delete_person(slug: str, db: AsyncSession = Depends(get_db)):
    """Delete a person."""
    query = select(Person).where(Person.slug == slug)
    result = await db.execute(query)
    person = result.scalar_one_or_none()
    
    if not person:
        raise HTTPException(status_code=404, detail="Person not found")
    
    await db.delete(person)
    await db.commit()
