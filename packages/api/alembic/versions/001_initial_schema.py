"""Initial schema

Revision ID: 001
Revises: 
Create Date: 2024-01-01 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Organizations table
    op.create_table('organizations',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('name', sa.String(255), nullable=False, index=True),
        sa.Column('slug', sa.String(255), nullable=False, unique=True, index=True),
        sa.Column('type', sa.String(50), nullable=False, default='frontier_lab'),
        sa.Column('founded', sa.String(10)),
        sa.Column('hq_location', sa.String(255)),
        sa.Column('website', sa.String(500)),
        sa.Column('description', sa.Text),
        sa.Column('logo_url', sa.String(500)),
        sa.Column('total_funding_usd', sa.BigInteger),
        sa.Column('latest_valuation_usd', sa.BigInteger),
        sa.Column('funding_stage', sa.String(50)),
        sa.Column('total_headcount', sa.Integer),
        sa.Column('safety_headcount', sa.Integer),
        sa.Column('capabilities_headcount', sa.Integer),
        sa.Column('headcount_updated_at', sa.DateTime),
        sa.Column('estimated_compute_flops', sa.String(50)),
        sa.Column('compute_source', sa.String(255)),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # Funding rounds table
    op.create_table('funding_rounds',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('org_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('organizations.id'), nullable=False),
        sa.Column('round_type', sa.String(50), nullable=False),
        sa.Column('amount_usd', sa.BigInteger),
        sa.Column('valuation_usd', sa.BigInteger),
        sa.Column('date', sa.String(10), nullable=False),
        sa.Column('lead_investors', postgresql.ARRAY(sa.String)),
        sa.Column('all_investors', postgresql.ARRAY(sa.String)),
        sa.Column('source_url', sa.String(500)),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # Headcount snapshots table
    op.create_table('headcount_snapshots',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('org_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('organizations.id'), nullable=False),
        sa.Column('date', sa.String(10), nullable=False),
        sa.Column('total', sa.Integer),
        sa.Column('safety', sa.Integer),
        sa.Column('alignment', sa.Integer),
        sa.Column('capabilities', sa.Integer),
        sa.Column('policy', sa.Integer),
        sa.Column('source', sa.String(255), nullable=False),
        sa.Column('notes', sa.Text),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # People table
    op.create_table('people',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('name', sa.String(255), nullable=False, index=True),
        sa.Column('slug', sa.String(255), nullable=False, unique=True, index=True),
        sa.Column('linkedin_url', sa.String(500)),
        sa.Column('twitter_handle', sa.String(100)),
        sa.Column('website_url', sa.String(500)),
        sa.Column('photo_url', sa.String(500)),
        sa.Column('bio', sa.Text),
        sa.Column('current_org_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('organizations.id')),
        sa.Column('current_title', sa.String(255)),
        sa.Column('current_start_date', sa.String(10)),
        sa.Column('is_notable', sa.Boolean, nullable=False, default=False),
        sa.Column('tags', postgresql.ARRAY(sa.String), default=[]),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # Employments table
    op.create_table('employments',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('person_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('people.id'), nullable=False),
        sa.Column('org_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('organizations.id'), nullable=False),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('department', sa.String(50)),
        sa.Column('start_date', sa.String(10), nullable=False),
        sa.Column('end_date', sa.String(10)),
        sa.Column('is_current', sa.Boolean, nullable=False, default=True),
        sa.Column('source_url', sa.String(500)),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # Events table
    op.create_table('events',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('type', sa.String(50), nullable=False, index=True),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('description', sa.Text),
        sa.Column('date', sa.String(10), nullable=False, index=True),
        sa.Column('source_url', sa.String(500)),
        sa.Column('source_type', sa.String(50), nullable=False, default='manual'),
        sa.Column('significance', sa.Integer, nullable=False, default=5),
        sa.Column('categories', postgresql.ARRAY(sa.String), default=[]),
        sa.Column('verified', sa.Boolean, nullable=False, default=False),
        sa.Column('verified_by', sa.String(255)),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # Event-Organization junction table
    op.create_table('event_organizations',
        sa.Column('event_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('events.id'), primary_key=True),
        sa.Column('org_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('organizations.id'), primary_key=True),
    )

    # Event-People junction table
    op.create_table('event_people',
        sa.Column('event_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('events.id'), primary_key=True),
        sa.Column('person_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('people.id'), primary_key=True),
    )

    # Alerts table
    op.create_table('alerts',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('event_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('events.id'), nullable=False),
        sa.Column('type', sa.String(50), nullable=False),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('body', sa.Text, nullable=False),
        sa.Column('sent_at', sa.DateTime),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )

    # Alert subscriptions table
    op.create_table('alert_subscriptions',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('email', sa.String(255), nullable=False, index=True),
        sa.Column('webhook_url', sa.String(500)),
        sa.Column('org_ids', postgresql.ARRAY(postgresql.UUID(as_uuid=True))),
        sa.Column('event_types', postgresql.ARRAY(sa.String)),
        sa.Column('min_significance', sa.Integer, nullable=False, default=5),
        sa.Column('created_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime, nullable=False, server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table('alert_subscriptions')
    op.drop_table('alerts')
    op.drop_table('event_people')
    op.drop_table('event_organizations')
    op.drop_table('events')
    op.drop_table('employments')
    op.drop_table('people')
    op.drop_table('headcount_snapshots')
    op.drop_table('funding_rounds')
    op.drop_table('organizations')
