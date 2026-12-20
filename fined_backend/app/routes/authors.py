from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.services.article_service import article_service
import asyncio
from typing import Optional

from pydantic import BaseModel, Field

from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase

router = APIRouter(prefix="/authors", tags=["Authors"])

@router.get("/")
def get_all_authors():
    """Fetch all authors (admin dropdowns, the landing page's experts). Public,
    so authors' private email addresses are left out."""
    try:
        return [{k: v for k, v in a.items() if k != "email"} for a in article_service.get_all_authors()]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch authors: {str(e)}"
        )

@router.get("/{slug}")
def get_author_profile(
    slug: str,
    limit: int = Query(default=12, ge=1, le=100),
    offset: int = Query(default=0, ge=0)
):
    """Fetch author details and paginated articles by author slug"""
    try:
        profile = article_service.get_author_profile(slug, limit=limit, offset=offset)
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Author not found"
            )
        return profile
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch author profile: {str(e)}"
        )



class AuthorEdit(BaseModel):
    """What the admin can change on an author. An empty title clears it, and
    the site then shows the default ("Writer at FinEd")."""
    title: Optional[str] = Field(default=None, max_length=200)


@router.put("/{author_id}")
async def edit_author(author_id: str, body: AuthorEdit, user: AuthUser = Depends(require_admin)):
    """Admin only: change an author's job title (migration 035)."""
    title = (body.title or "").strip() or None
    res = await asyncio.to_thread(
        lambda: supabase.from_("authors").update({"title": title}).eq("id", author_id).execute()
    )
    if not res.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Author not found")
    return {k: v for k, v in res.data[0].items() if k != "email"}
