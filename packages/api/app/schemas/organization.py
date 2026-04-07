from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field
from typing import Literal


class OrganizationBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255)
    type: Literal["frontier_lab", "safety_org", "research_lab", "government", "investor", "other"] = "frontier_lab"
    
    founded: str | None = None
    hq_location: str | None = None
    website: str | None = None
    description: str | None = None
    logo_url: str | None = None


class OrganizationCreate(OrganizationBase):
    total_funding_usd: int | None = None
    latest_valuation_usd: int | None = None
    funding_stage: str | None = None
    total_headcount: int | None = None
    safety_headcount: int | None = None
    capabilities_headcount: int | None = None
    estimated_compute_flops: str | None = None
    compute_source: str | None = None


class OrganizationUpdate(BaseModel):
    name: str | None = None
    type: str | None = None
    founded: str | None = None
    hq_location: str | None = None
    website: str | None = None
    description: str | None = None
    logo_url: str | None = None
    total_funding_usd: int | None = None
    latest_valuation_usd: int | None = None
    funding_stage: str | None = None
    total_headcount: int | None = None
    safety_headcount: int | None = None
    capabilities_headcount: int | None = None
    estimated_compute_flops: str | None = None
    compute_source: str | None = None


class FundingRoundResponse(BaseModel):
    id: UUID
    org_id: UUID
    round_type: str
    amount_usd: int | None
    valuation_usd: int | None
    date: str
    lead_investors: list[str] | None
    all_investors: list[str] | None
    source_url: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class HeadcountSnapshotResponse(BaseModel):
    id: UUID
    org_id: UUID
    date: str
    total: int | None
    safety: int | None
    alignment: int | None
    capabilities: int | None
    policy: int | None
    source: str
    notes: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class OrganizationResponse(OrganizationBase):
    id: UUID
    total_funding_usd: int | None
    latest_valuation_usd: int | None
    funding_stage: str | None
    total_headcount: int | None
    safety_headcount: int | None
    capabilities_headcount: int | None
    headcount_updated_at: datetime | None
    estimated_compute_flops: str | None
    compute_source: str | None
    created_at: datetime
    updated_at: datetime
    
    funding_rounds: list[FundingRoundResponse] = []
    headcount_history: list[HeadcountSnapshotResponse] = []

    class Config:
        from_attributes = True


class OrgSummaryCard(BaseModel):
    id: UUID
    name: str
    slug: str
    logo_url: str | None
    total_headcount: int | None
    safety_headcount: int | None
    safety_percentage: float | None
    latest_valuation_usd: int | None
    recent_events_count: int
    headcount_trend: Literal["up", "down", "stable", "unknown"]

    class Config:
        from_attributes = True
