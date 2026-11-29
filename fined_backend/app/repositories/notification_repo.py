# Database queries for user notification alerts
from app.integrations.supabase_client import supabase


class NotificationRepository:

    def send(self, email: str, content: str, link: str | None = None):
        """Insert a new notification. `link` (an in-site path shown as a
        button) needs migration 018."""
        row = {"email": email, "content": content, "seen": False}
        if link:
            row["link"] = link
        supabase.from_("notifications").insert([row]).execute()
        
    def get_all(self, email: str) -> list:
        res = supabase.from_("notifications").select("*").eq("email", email)\
            .order("created_at", desc=True).execute()
        return res.data or []

    def has_unseen(self, email: str) -> bool:
        res = supabase.from_("notifications").select("id").eq("email", email)\
            .eq("seen", False).limit(1).execute()
        return len(res.data or []) > 0

    def mark_all_seen(self, email: str):
        supabase.from_("notifications").update({"seen": True})\
            .eq("email", email).eq("seen", False).execute()

notification_repo = NotificationRepository()
