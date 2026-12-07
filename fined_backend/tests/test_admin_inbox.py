"""Admin inbox (routes/admin_inbox.py): merging, marking state and counts."""
from app.routes.admin_inbox import build_inbox, to_item


def test_contact_and_feedback_in_one_list_newest_first():
    contacts = [
        {"id": 7, "created_at": "2026-12-05T10:00:00+00:00", "name": " Asha ", "email": "Asha@X.com", "message": " Hi "},
        {"id": 8, "created_at": "2026-12-07T10:00:00+00:00", "name": "Ravi", "email": "ravi@x.com", "message": "Help",
         "inbox_status": "replied", "inbox_note": "Sent the link", "inbox_updated_by": "a@fined.in"},
    ]
    feedbacks = [{"id": "f1", "created_at": "2026-12-06T10:00:00+00:00", "name": "Asha", "email": "asha@x.com",
                  "q1_helpfulness": 4, "q5_confusing": "Yes", "q5_details": "The quiz", "additionalFeedback": "Nice"}]
    out = build_inbox(contacts, feedbacks)
    assert [(i["kind"], i["id"]) for i in out["items"]] == [("contact", "8"), ("feedback", "f1"), ("contact", "7")]
    asha = out["items"][2]
    assert asha["name"] == "Asha" and asha["email"] == "asha@x.com" and asha["text"] == "Hi" and asha["status"] == "new"
    assert asha["from_same_email"] == 2  # wrote in twice, counted across both kinds
    assert out["items"][0]["status"] == "replied" and out["items"][0]["note"] == "Sent the link"
    assert out["counts"] == {"new": 2, "replied": 1, "done": 0, "spam": 0, "all": 3, "contact": 2, "feedback": 1}


def test_feedback_text_rating_and_answers():
    item = to_item("feedback", {"id": 1, "q1_helpfulness": 5, "q2_difficulty": "Just right", "q5_confusing": "No",
                                "q5_details": "", "additionalFeedback": None, "q7_returnLikelihood": 3})
    assert item["text"] == "" and item["rating"] == 5
    assert [a["a"] for a in item["answers"]] == ["5", "Just right", "No", "3"]


def test_unknown_status_and_missing_columns_read_as_new():
    assert to_item("contact", {"id": 1, "inbox_status": "weird"})["status"] == "new"
    assert to_item("contact", {"id": 1})["status"] == "new"


def test_unreadable_tables_give_an_empty_list():
    out = build_inbox(None, None)
    assert out["items"] == [] and out["counts"]["all"] == 0
