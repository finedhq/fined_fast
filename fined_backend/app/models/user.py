# Pydantic models for user profiles and dashboards
# pyrefly: ignore [missing-import]
from pydantic import BaseModel
from typing import Optional


class UserDashboard(BaseModel):
    """
    Main dashboard response — mirrors what fetchData returns.
    All fields optional because new users may not have scores yet.
    """
    email: str
    streak_count: int = 0
    fin_stars: int = 0
    article_score: int = 0
    course_score: int = 0
    consistency_score: int = 0
    fin_score: int = 0           
    rank: Optional[int] = None
    ongoing_course_id: Optional[str] = None
    show_feedback: bool = False


class LeaderboardEntry(BaseModel):
    """Single entry in the leaderboard"""
    user_sub: str
    email: str
    fin_score: int
    rank: int


class FinScoreLog(BaseModel):
    """Score change history entry"""
    email: str
    old_score: int
    new_score: int
    change: int
    description: str
    created_at: Optional[str] = None


class FeedbackCreate(BaseModel):
    """Feedback form submission"""
    email: str
    form: dict


class OngoingCourseProgress(BaseModel):
    id: Optional[str] = None
    title: str
    slug: Optional[str] = None
    current_lesson: Optional[int] = 0
    completed_modules: Optional[int] = 0
    total_lessons: Optional[int] = 0
    total_modules: Optional[int] = 0
    progress_pct: int = 0


class UserProfileUpdate(BaseModel):
    username: Optional[str] = None
    career_stage: Optional[str] = None
    financial_level: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    # The person's own name from their sign-in, saved once for the leaderboard
    full_name: Optional[str] = None
    # Onboarding answers and state, kept inside users.macro_profile
    learning_interests: Optional[list[str]] = None
    onboarding_completed: Optional[bool] = None
    onboarding_dismissed: Optional[bool] = None


class UserProfileResponse(BaseModel):
    id: Optional[str] = None
    user_sub: Optional[str] = None
    email: str
    display_name: str
    full_name: Optional[str] = None
    name_saved: bool = False
    username: str
    leaderboard_name: Optional[str] = None
    leaderboard_name_chosen: bool = True
    winterarc_member: bool = False
    career_stage: str
    financial_level: str
    bio: str
    location: Optional[str] = "Nagpur, IN"
    fin_score: int = 0
    finscore: Optional[int] = None
    fin_stars: int = 0
    finstars: Optional[int] = None
    streak_count: int = 0
    streak: Optional[int] = None
    rank: int = 1
    ongoing_course: Optional[OngoingCourseProgress] = None
    consistency_grid: list[int] = []
    activity_map: dict[str, int] = {}
    learning_interests: list[str] = []
    # required: new sign-up, sent to /onboarding. optional: existing user, offered a card
    onboarding_required: bool = False
    onboarding_completed: bool = False
    onboarding_dismissed: bool = False

