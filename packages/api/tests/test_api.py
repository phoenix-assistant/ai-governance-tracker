"""API endpoint tests."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
def anyio_backend():
    return 'asyncio'


@pytest.fixture
async def client():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as ac:
        yield ac


@pytest.mark.anyio
async def test_root(client: AsyncClient):
    """Test root endpoint."""
    response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "name" in data
    assert "version" in data


@pytest.mark.anyio
async def test_health(client: AsyncClient):
    """Test health endpoint."""
    response = await client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


@pytest.mark.anyio
async def test_list_organizations(client: AsyncClient):
    """Test organizations list endpoint."""
    response = await client.get("/api/v1/organizations")
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert "total" in data
    assert "page" in data


@pytest.mark.anyio
async def test_list_people(client: AsyncClient):
    """Test people list endpoint."""
    response = await client.get("/api/v1/people")
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert "total" in data


@pytest.mark.anyio
async def test_list_events(client: AsyncClient):
    """Test events list endpoint."""
    response = await client.get("/api/v1/events")
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert "total" in data


@pytest.mark.anyio
async def test_timeline(client: AsyncClient):
    """Test timeline endpoint."""
    response = await client.get("/api/v1/events/timeline")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


@pytest.mark.anyio
async def test_dashboard_metrics(client: AsyncClient):
    """Test dashboard metrics endpoint."""
    response = await client.get("/api/v1/dashboard/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "total_organizations" in data
    assert "total_people" in data
    assert "total_events" in data


@pytest.mark.anyio
async def test_organization_not_found(client: AsyncClient):
    """Test 404 for non-existent organization."""
    response = await client.get("/api/v1/organizations/nonexistent-org")
    assert response.status_code == 404


@pytest.mark.anyio
async def test_person_not_found(client: AsyncClient):
    """Test 404 for non-existent person."""
    response = await client.get("/api/v1/people/nonexistent-person")
    assert response.status_code == 404
