"""Money Ladder (migration 028): a /play code becomes Rush points once."""
import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc_days as wd
from app.routes import winterarc_rush as wr
from test_winterarc_engine import ist
from test_winterarc_rush_story import MEMBER, db, run  # noqa: F401  (db is a fixture)

OTHER = AuthUser(email="other@x.com", sub="s2")


def claim(code, user=MEMBER):
    return run(wr.claim_game(wr.GameRequest(code=code), user))


def test_claim_adds_the_score_once(db):  # noqa: F811
    out = claim("es60-byyt")
    assert out["claimed"] == 60 and out["new"] is True
    assert out["points"] == 60 and out["game"] == {"code": "ES60-BYYT", "score": 60}
    # Sending the same code again is fine (no double points)
    again = claim("ES60-BYYT")
    assert again["new"] is False and again["points"] == 60
    # A second game doesn't count
    with pytest.raises(HTTPException) as e:
        claim("ES100-4BB3")
    assert e.value.status_code == 409
    assert len(db.tables["winterarc_game_claims"]) == 1


def test_code_once_and_members_only(db):  # noqa: F811
    db.tables["winterarc_waitlist"].append({"id": "w2", "email": "other@x.com", "email_canonical": "other@x.com",
                                            "name": "Oth", "college": "", "referral_code": "OTH1"})
    claim("ES40-RTGV")
    with pytest.raises(HTTPException) as e:
        claim("ES40-RTGV", OTHER)
    assert e.value.status_code == 409
    wd.clear_cache()
    with pytest.raises(HTTPException) as e:
        claim("ES20-AE2U", AuthUser(email="stranger@x.com", sub="s9"))
    assert e.value.status_code == 403


def test_bad_codes_and_after_the_rush(db, monkeypatch):  # noqa: F811
    for bad in ["ES60-BYYA", "ES50-BYYT", "MEM1", ""]:
        with pytest.raises(HTTPException) as e:
            claim(bad)
        assert e.value.status_code == 400
    monkeypatch.setattr(wd, "_now", lambda: ist(14, 0, 1))
    with pytest.raises(HTTPException) as e:
        claim("ES60-BYYT")
    assert e.value.status_code == 409
