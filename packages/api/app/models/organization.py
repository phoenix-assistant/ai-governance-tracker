import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, BigInteger, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.database import Base


class Organization(Base):
    __tablename__ = "organizations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), nullable=False, unique=True, index=True)
    type = Column(String(50), nullable=False, default="frontier_lab")
    
    founded = Column(String(10))  # YYYY or YYYY-MM
    hq_location = Column(String(255))
    website = Column(String(500))
    description = Column(Text)
    logo_url = Column(String(500))
    
    # Funding
    total_funding_usd = Column(BigInteger)
    latest_valuation_usd = Column(BigInteger)
    funding_stage = Column(String(50))
    
    # Current headcount
    total_headcount = Column(Integer)
    safety_headcount = Column(Integer)
    capabilities_headcount = Column(Integer)
    headcount_updated_at = Column(DateTime)
    
    # Compute estimates
    estimated_compute_flops = Column(String(50))  # e.g., "1e25"
    compute_source = Column(String(255))
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    funding_rounds = relationship("FundingRound", back_populates="organization", lazy="selectin")
    headcount_history = relationship("HeadcountSnapshot", back_populates="organization", lazy="selectin")
    employees = relationship("Employment", back_populates="organization", lazy="selectin")


class FundingRound(Base):
    __tablename__ = "funding_rounds"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    org_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False)
    
    round_type = Column(String(50), nullable=False)  # seed, series_a, etc.
    amount_usd = Column(BigInteger)
    valuation_usd = Column(BigInteger)
    date = Column(String(10), nullable=False)  # YYYY-MM-DD
    
    lead_investors = Column(ARRAY(String))
    all_investors = Column(ARRAY(String))
    source_url = Column(String(500))
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="funding_rounds")


class HeadcountSnapshot(Base):
    __tablename__ = "headcount_snapshots"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    org_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False)
    
    date = Column(String(10), nullable=False)  # YYYY-MM-DD
    total = Column(Integer)
    safety = Column(Integer)
    alignment = Column(Integer)
    capabilities = Column(Integer)
    policy = Column(Integer)
    
    source = Column(String(255), nullable=False)
    notes = Column(Text)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="headcount_history")
