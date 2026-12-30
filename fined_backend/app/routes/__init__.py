# Main API router grouping all routes
# pyrefly: ignore [missing-import]
from fastapi import APIRouter
from app.routes.home import router as home_router
from app.routes.articles import router as articles_router
from app.routes.courses import router as courses_router
from app.routes.admin import router as admin_router
from app.routes.admin_overview import router as admin_overview_router
from app.routes.admin_inbox import router as admin_inbox_router
from app.routes.admin_funnel import router as admin_funnel_router
from app.routes.contact import router as contact_router
from app.routes.modules import router as modules_router
from app.routes.cards import router as cards_router
from app.routes.auth import router as auth_router

from app.routes.authors import router as authors_router
from app.routes.personal_lens import router as personal_lens_router
from app.routes.users import router as users_router
from app.routes.sources import router as sources_router
from app.routes.certificates import router as certificates_router
from app.routes.winterarc import router as winterarc_router
from app.routes.winterarc_days import router as winterarc_days_router
from app.routes.winterarc_metrics import router as winterarc_metrics_router
from app.routes.winterarc_admin import router as winterarc_admin_router
from app.routes.winterarc_rewards import router as winterarc_rewards_router
from app.routes.winterarc_rush import router as winterarc_rush_router
from app.routes.winterarc_coins import router as winterarc_coins_router
from app.routes.winterarc_certificate_requests import router as winterarc_certificate_requests_router

api_router = APIRouter()

api_router.include_router(home_router)
api_router.include_router(articles_router)
api_router.include_router(personal_lens_router)
api_router.include_router(courses_router)
api_router.include_router(authors_router)
api_router.include_router(admin_inbox_router)
api_router.include_router(admin_router)
api_router.include_router(admin_overview_router)
api_router.include_router(admin_funnel_router)
api_router.include_router(contact_router)
api_router.include_router(auth_router)
api_router.include_router(modules_router)
api_router.include_router(cards_router)
api_router.include_router(users_router)
api_router.include_router(sources_router)
api_router.include_router(certificates_router)
api_router.include_router(winterarc_router)
api_router.include_router(winterarc_days_router)
api_router.include_router(winterarc_metrics_router)
api_router.include_router(winterarc_admin_router)
api_router.include_router(winterarc_rewards_router)
api_router.include_router(winterarc_rush_router)
api_router.include_router(winterarc_coins_router)
api_router.include_router(winterarc_certificate_requests_router)



