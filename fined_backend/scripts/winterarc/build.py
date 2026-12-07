"""Validate the WinterArc day card files and write them as admin import JSON.

    python3 fined_backend/scripts/winterarc/build.py [out_dir]

Every card is checked against fined_backend/app/models/card_data.py (the same
check the admin runs on save), so a file that builds here imports cleanly.
Paste a day's JSON into the module's "Import module JSON" box.
"""
import importlib
import importlib.util
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
spec = importlib.util.spec_from_file_location("card_data", HERE.parents[1] / "app" / "models" / "card_data.py")
card_data = importlib.util.module_from_spec(spec)
spec.loader.exec_module(card_data)

# Days 8 to 15 are no longer built here: since 7 Dec each day's source is
# its JSON file, tests/course_safety/fixtures/winterarc_dayNN_v2_cards.json
# (the platform's format, like Modules 1-12 and Days 1-7), turned into SQL by
# launch/make_winterarc_day_v2_sql.py. day08.py to day15.py are the old text,
# kept only for reference; leaving them out stops a re-run from putting the
# old days back. Write any new day as a JSON file, not a dayNN.py.
DAYS: list[str] = []


def main(out_dir: pathlib.Path) -> int:
    out_dir.mkdir(parents=True, exist_ok=True)
    bad = 0
    for name in DAYS:
        try:
            mod = importlib.import_module(name)
        except ModuleNotFoundError:
            continue
        slugs = set()
        for c in mod.CARDS["cards"]:
            if c["slug"] in slugs:
                print(f"{name}: duplicate slug {c['slug']}")
                bad += 1
            slugs.add(c["slug"])
            try:
                card_data.validate_card_data(c["card_type"], {**c["card_data"], "card_type": c["card_type"]})
            except Exception as err:  # pydantic.ValidationError or ValueError
                print(f"{name} · {c['slug']}: {err}")
                bad += 1
        (out_dir / f"{name}.json").write_text(json.dumps(mod.CARDS, ensure_ascii=False, indent=2) + "\n")
        print(f"{name}: {len(mod.CARDS['cards'])} cards")
    return bad


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "out"
    sys.exit(1 if main(out) else 0)
