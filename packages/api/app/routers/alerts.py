from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Alert, AlertSubscription
from app.schemas import AlertResponse, AlertSubscriptionCreate, AlertSubscriptionResponse, PaginatedResponse

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("", response_model=PaginatedResponse[AlertResponse])
async def list_alerts(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List alerts."""
    query = select(Alert)
    
    if type:
        query = query.where(Alert.type == type)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query) or 0
    
    query = query.order_by(Alert.created_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    alerts = result.scalars().all()
    
    return PaginatedResponse(
        data=alerts,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size
    )


@router.get("/subscriptions", response_model=list[AlertSubscriptionResponse])
async def list_subscriptions(
    email: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List alert subscriptions."""
    query = select(AlertSubscription)
    
    if email:
        query = query.where(AlertSubscription.email == email)
    
    result = await db.execute(query)
    return result.scalars().all()


@router.post("/subscriptions", response_model=AlertSubscriptionResponse, status_code=201)
async def create_subscription(
    sub_data: AlertSubscriptionCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new alert subscription."""
    subscription = AlertSubscription(**sub_data.model_dump())
    db.add(subscription)
    await db.commit()
    await db.refresh(subscription)
    return subscription


@router.delete("/subscriptions/{sub_id}", status_code=204)
async def delete_subscription(sub_id: UUID, db: AsyncSession = Depends(get_db)):
    """Delete an alert subscription."""
    query = select(AlertSubscription).where(AlertSubscription.id == sub_id)
    result = await db.execute(query)
    subscription = result.scalar_one_or_none()
    
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    await db.delete(subscription)
    await db.commit()
