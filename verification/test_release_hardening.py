from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_compare_permission_branch_has_no_unconditional_allow():
    source = (ROOT / "backend/api/permissions.py").read_text()
    branch = source.split('if getattr(view, "action", None) == "compare":', 1)[1]
    branch = branch.split("\n        workspace_id =", 1)[0]
    assert "TechnicalProfile.objects.filter" in branch
    assert 'role__in=("OWNER", "ENGINEER")' in branch
    assert branch.rfind("return True") > branch.find("TechnicalProfile.objects.filter")


def test_registration_is_scoped_and_throttled():
    source = (ROOT / "backend/api/views.py").read_text()
    block = source.split("class RegisterView", 1)[1].split("class MeView", 1)[0]
    assert "ScopedRateThrottle" in block
    assert 'throttle_scope = "register"' in block


def test_production_rejects_development_secret():
    source = (ROOT / "backend/motointerop/settings.py").read_text()
    assert 'if not DEBUG:' in source
    assert 'raise RuntimeError("Set a strong DJANGO_SECRET_KEY before production.")' in source


def test_admin_settings_icon_is_imported():
    source = (ROOT / "frontend/src/App.jsx").read_text()
    assert "  Settings,\n} from \"lucide-react\";" in source
